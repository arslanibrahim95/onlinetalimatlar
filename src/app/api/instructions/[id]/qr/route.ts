import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const instruction = await prisma.instruction.findUnique({
      where: { id: id },
      include: {
        tenant: true,
        departments: {
          include: {
            department: true
          }
        }
      }
    });

    if (!instruction) {
      return NextResponse.json(
        { error: 'Talimat bulunamadı' },
        { status: 404 }
      );
    }

    // Public URL for reading the instruction
    const publicUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/read/${id}`;
    
    // Generate QR code with the public URL
    const qrCodeDataUrl = await QRCode.toDataURL(publicUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    return NextResponse.json({
      qrCode: qrCodeDataUrl,
      url: publicUrl,
      instruction: {
        id: instruction.id,
        code: instruction.code,
        title: instruction.title,
        tenantName: instruction.tenant.name
      }
    });

  } catch (error) {
    console.error('QR kod üretme hatası:', error);
    return NextResponse.json(
      { error: 'QR kod üretilemedi' },
      { status: 500 }
    );
  }
}