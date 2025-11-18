import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateTCKimlikNo, unformatPhoneNumber } from '@/lib/validation';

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

    const employees = await prisma.employee.findMany({
      where: { tenantId },
      include: {
        department: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Format the response to match the expected interface
    const formattedEmployees = employees.map(employee => ({
      id: employee.id,
      fullName: employee.fullName,
      tcKimlikNo: employee.tcKimlikNo,
      phone: employee.phone,
      position: employee.position,
      department: employee.department ? {
        name: employee.department.name
      } : undefined,
      createdAt: employee.createdAt.toISOString()
    }));

    return NextResponse.json(formattedEmployees);

  } catch (error) {
    console.error('Employees fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const fullName = String(formData.get("fullName") || "").trim();
    const phoneRaw = String(formData.get("phone") || "").trim();
    const tcKimlikNo = String(formData.get("tcKimlikNo") || "").trim();
    const position = String(formData.get("position") || "").trim();
    const departmentId = String(formData.get("departmentId") || "").trim() || null;
    const tenantId = String(formData.get("tenantId") || "").trim();
    
    if (!fullName) throw new Error("Ad soyad zorunludur.");
    if (!phoneRaw) throw new Error("Telefon zorunludur.");
    if (!tcKimlikNo) throw new Error("TC Kimlik No zorunludur.");
    if (!position) throw new Error("Görev/Ünvan zorunludur.");
    if (!tenantId) throw new Error("Firma ID zorunludur.");

    // Validate TC Kimlik No
    if (!validateTCKimlikNo(tcKimlikNo)) {
      throw new Error("Geçerli bir TC Kimlik No giriniz.");
    }

    // Clean and validate phone number
    const phoneClean = unformatPhoneNumber(phoneRaw);
    const phoneRegex = /^0?5\d{9}$/;

    if (!phoneRegex.test(phoneClean)) {
      throw new Error("Geçerli bir Türk GSM numarası giriniz (05XXXXXXXXX).");
    }

    const normalizedPhone = phoneClean.startsWith("0")
      ? phoneClean
      : `0${phoneClean}`;

    // Check if TC Kimlik No already exists for this tenant
    const existingEmployee = await prisma.employee.findFirst({
      where: { 
        tcKimlikNo: tcKimlikNo.replace(/\s/g, ''),
        tenantId 
      }
    });

    if (existingEmployee) {
      throw new Error("Bu TC Kimlik No ile kayıtlı çalışan zaten var.");
    }

    await prisma.employee.create({
      data: {
        fullName,
        phone: normalizedPhone,
        tcKimlikNo: tcKimlikNo.replace(/\s/g, ''),
        position,
        tenantId,
        departmentId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Employee creation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Bir hata oluştu.' },
      { status: 400 }
    );
  }
}