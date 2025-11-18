import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const instructions = await prisma.instruction.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        departments: {
          include: {
            department: true,
          },
        },
      },
    });

    // Format the response to match the expected interface
    const formattedInstructions = instructions.map(instruction => ({
      id: instruction.id,
      code: instruction.code,
      title: instruction.title,
      createdAt: instruction.createdAt.toISOString(),
      departments: instruction.departments.map(dept => ({
        department: {
          name: dept.department.name
        }
      }))
    }));

    return NextResponse.json(formattedInstructions);

  } catch (error) {
    console.error('Instructions fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}