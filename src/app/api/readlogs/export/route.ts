import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import ExcelJS from 'exceljs';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenantId");
    if (!tenantId) {
      return NextResponse.json({ error: "tenantId zorunludur" }, { status: 400 });
    }

    const instructionId = searchParams.get("instructionId") || undefined;
    const departmentId = searchParams.get("departmentId") || undefined;
    const userId = searchParams.get("userId") || undefined;
    const status = searchParams.get("status") || undefined;
    const search = searchParams.get("search")?.trim() || "";

    const where: Parameters<typeof prisma.readLog.findMany>[0]["where"] = {
      instruction: {
        tenantId,
      },
    };

    if (instructionId && instructionId !== "all") {
      where.instructionId = instructionId;
    }

    if (departmentId && departmentId !== "all") {
      where.employee = {
        departmentId: departmentId,
      };
    }

    if (userId && userId !== "all") {
      where.userId = userId;
    }

    if (status === "verified") {
      where.otpVerified = true;
    } else if (status === "pending") {
      where.otpVerified = false;
    }

    if (search) {
      where.OR = [
        { readerName: { contains: search, mode: "insensitive" } },
        { readerPhone: { contains: search, mode: "insensitive" } },
        { readerDepartment: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const logs = await prisma.readLog.findMany({
      where,
      include: {
        instruction: {
          select: { id: true, code: true, title: true },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
        employee: {
          select: { id: true, fullName: true, department: { select: { name: true } } },
        },
      },
      orderBy: { readAt: "desc" },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Okuma Kayıtları');

    worksheet.columns = [
      { header: 'Talimat Kodu', key: 'instructionCode', width: 15 },
      { header: 'Talimat Adı', key: 'instructionTitle', width: 40 },
      { header: 'Okuyan Adı', key: 'readerName', width: 30 },
      { header: 'Okuyan Telefon', key: 'readerPhone', width: 20 },
      { header: 'Departman', key: 'department', width: 25 },
      { header: 'Okuma Tarihi', key: 'readAt', width: 20 },
      { header: 'Onay Tarihi', key: 'verifiedAt', width: 20 },
      { header: 'Durum', key: 'status', width: 15 },
      { header: 'IP Adresi', key: 'ipAddress', width: 20 },
    ];

    logs.forEach(log => {
      worksheet.addRow({
        instructionCode: log.instruction.code,
        instructionTitle: log.instruction.title,
        readerName: log.employee?.fullName || log.user?.name || log.readerName,
        readerPhone: log.readerPhone,
        department: log.readerDepartment || log.employee?.department?.name || '-',
        readAt: new Date(log.readAt).toLocaleString('tr-TR'),
        verifiedAt: log.verifiedAt ? new Date(log.verifiedAt).toLocaleString('tr-TR') : '-',
        status: log.otpVerified ? 'Onaylandı' : 'Bekliyor',
        ipAddress: log.ipAddress || '-',
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="okuma_kayitlari.xlsx"',
      },
    });

  } catch (error) {
    console.error('XLS export error:', error);
    return NextResponse.json(
      { error: 'Okuma kayıtları dışa aktarılamadı', details: error instanceof Error ? error.message : 'Bilinmeyen hata' },
      { status: 500 }
    );
  }
}
