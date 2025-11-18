import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface BulkInstructionRequest {
  instructions: Array<{
    code: string;
    title: string;
    content?: string;
    department?: string;
    employee?: string;
    validUntil?: string;
    priority?: string;
  }>;
  tenantId: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: BulkInstructionRequest = await request.json();
    const { instructions, tenantId } = body;

    if (!instructions || !Array.isArray(instructions)) {
      return NextResponse.json(
        { error: 'Geçersiz talimat verisi' },
        { status: 400 }
      );
    }

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Firma ID gerekli' },
        { status: 400 }
      );
    }

    if (instructions.length === 0) {
      return NextResponse.json(
        { error: 'En az bir talimat gerekli' },
        { status: 400 }
      );
    }

    if (instructions.length > 100) {
      return NextResponse.json(
        { error: 'Maksimum 100 talimat yükleyebilirsiniz' },
        { status: 400 }
      );
    }

    // Validate tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId }
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Firma bulunamadı' },
        { status: 404 }
      );
    }

    // Validate instruction codes are unique within the batch
    const codes = instructions.map(inst => inst.code);
    const uniqueCodes = new Set(codes);
    if (codes.length !== uniqueCodes.size) {
      return NextResponse.json(
        { error: 'Talimat kodları tekrar edemez' },
        { status: 400 }
      );
    }

    // Check if any codes already exist
    const existingInstructions = await prisma.instruction.findMany({
      where: {
        code: { in: codes },
        tenantId
      },
      select: { code: true }
    });

    if (existingInstructions.length > 0) {
      const existingCodes = existingInstructions.map(inst => inst.code);
      return NextResponse.json(
        { error: `Aşağıdaki kodlar zaten var: ${existingCodes.join(', ')}` },
        { status: 400 }
      );
    }

    // Get department mappings
    const departmentNames = instructions.map(inst => inst.department).filter(Boolean) as string[];

    const departments = departmentNames.length > 0 ? await prisma.department.findMany({
      where: {
        name: { in: departmentNames },
        tenantId
      }
    }) : [];

    // Create instructions with proper relationships
    const createdInstructions = await Promise.all(
      instructions.map(async (instruction) => {
        const department = departments.find(d => d.name === instruction.department);

        return prisma.instruction.create({
          data: {
            code: instruction.code,
            title: instruction.title,
            htmlBody: instruction.content || instruction.title,
            summary: instruction.content ? instruction.content.substring(0, 200) : instruction.title.substring(0, 200),
            tenantId
          }
        });
      })
    );

    // Create department relationships if departments are specified
    if (departments.length > 0) {
      const instructionDepartments = createdInstructions.flatMap((instruction, index) => {
        const instructionData = instructions[index];
        const department = departments.find(d => d.name === instructionData.department);
        
        if (department) {
          return {
            instructionId: instruction.id,
            departmentId: department.id
          };
        }
        return [];
      });

      if (instructionDepartments.length > 0) {
        await prisma.instructionDepartment.createMany({
          data: instructionDepartments
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `${createdInstructions.length} talimat başarıyla oluşturuldu`,
      count: createdInstructions.length
    });

  } catch (error) {
    console.error('Bulk instruction creation error:', error);
    return NextResponse.json(
      { error: 'Talimatlar oluşturulurken bir hata oluştu' },
      { status: 500 }
    );
  }
}