import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as XLSX from 'xlsx';

export async function GET(request: NextRequest) {
  try {
    const tenant = await prisma.tenant.findFirst();
    if (!tenant) {
      return NextResponse.json(
        { error: 'Firma bulunamadı' },
        { status: 404 }
      );
    }

    // Get all reading logs with instruction details
    const readLogs = await prisma.readLog.findMany({
      where: {
        instruction: {
          tenantId: tenant.id
        }
      },
      include: {
        instruction: {
          select: { code: true, title: true }
        }
      },
      orderBy: { readAt: 'desc' }
    });

    // Prepare data for Excel
    const excelData = readLogs.map(log => ({
      'Talimat Kodu': log.instruction.code,
      'Talimat Başlığı': log.instruction.title,
      'Okuyan Kişi': log.readerName,
      'Telefon Numarası': log.readerPhone,
      'Departman': log.readerDepartment || 'Genel',
      'Okuma Tarihi': new Date(log.readAt).toLocaleString('tr-TR'),
      'Doğrulama Tarihi': log.verifiedAt ? new Date(log.verifiedAt).toLocaleString('tr-TR') : 'Bekliyor',
      'Doğrulama Durumu': log.otpVerified ? 'Doğrulanmış' : 'Bekliyor',
      'IP Adresi': log.ipAddress,
      'Cihaz Bilgisi': log.userAgent
    }));

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const columnWidths = [
      { wch: 15 }, // Talimat Kodu
      { wch: 40 }, // Talimat Başlığı
      { wch: 25 }, // Okuyan Kişi
      { wch: 15 }, // Telefon Numarası
      { wch: 20 }, // Departman
      { wch: 20 }, // Okuma Tarihi
      { wch: 20 }, // Doğrulama Tarihi
      { wch: 15 }, // Doğrulama Durumu
      { wch: 15 }, // IP Adresi
      { wch: 30 }  // Cihaz Bilgisi
    ];
    worksheet['!cols'] = columnWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Okuma Kayıtları');

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    
    // Convert to Buffer
    const buffer = Buffer.from(excelBuffer);

    // Create response with proper headers
    const response = new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="talimat-okuma-kayitlari-${new Date().toISOString().split('T')[0]}.xlsx"`,
        'Content-Length': buffer.length.toString(),
      },
    });

    return response;

  } catch (error) {
    console.error('Excel export error:', error);
    return NextResponse.json(
      { error: 'Excel dosyası oluşturulamadı' },
      { status: 500 }
    );
  }
}