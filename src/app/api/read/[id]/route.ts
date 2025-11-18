import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createLogger } from '@/lib/logger';
import crypto from 'crypto';

const logger = createLogger('ReadAPI');

// SMS gönderim fonksiyonu (OZTEK entegrasyonu için placeholder)
async function sendSMS(phone: string, message: string): Promise<boolean> {
  try {
    // OZTEK SMS API entegrasyonu buraya gelecek
    // Örnek API çağrısı:
    /*
    const response = await fetch('https://api.oztek.com.tr/sms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OZTEK_API_KEY}`
      },
      body: JSON.stringify({
        to: phone,
        message: message,
        sender: process.env.OZTEK_SENDER
      })
    });
    */
    
    logger.info(`SMS gönderildi: ${phone} - ${message}`);
    return true;
  } catch (error) {
    logger.error('SMS gönderme hatası:', error);
    return false;
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const formData = await request.formData();
    const readerName = formData.get('readerName') as string;
    const readerPhone = formData.get('readerPhone') as string;
    const readerDepartment = formData.get('readerDepartment') as string;

    // Telefon numarasını formatla (sadece rakamlar)
    const formattedPhone = readerPhone.replace(/\D/g, '');
    
    // Telefon numarası doğrulaması
    if (formattedPhone.length !== 10) {
      return NextResponse.json(
        { error: 'Geçerli bir telefon numarası giriniz (10 haneli)' },
        { status: 400 }
      );
    }

    // Talimatı kontrol et
    const instruction = await prisma.instruction.findUnique({
      where: { id: id }
    });

    if (!instruction) {
      return NextResponse.json(
        { error: 'Talimat bulunamadı' },
        { status: 404 }
      );
    }

    // 6 haneli OTP kodu üret
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // OTP kodunu hash'le
    const hashedOtp = crypto.createHash('sha256').update(otpCode).digest('hex');

    // IP adresini ve kullanıcı bilgilerini al
    const ipAddress = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    // ReadLog kaydı oluştur (OTP doğrulanmadı olarak)
    const readLog = await prisma.readLog.create({
      data: {
        instructionId: id,
        readerName: readerName.trim(),
        readerPhone: formattedPhone,
        readerDepartment: readerDepartment?.trim() || null,
        ipAddress: ipAddress.toString(),
        userAgent: userAgent,
        otpCode: hashedOtp,
        otpVerified: false
      }
    });

    // SMS gönder
    const smsMessage = `${instruction.code} kodlu talimat için onay kodunuz: ${otpCode}. Bu kod 5 dakika geçerlidir.`;
    const smsSent = await sendSMS(formattedPhone, smsMessage);

    if (!smsSent) {
      // SMS gönderilemediyse kaydı sil
      await prisma.readLog.delete({
        where: { id: readLog.id }
      });
      
      return NextResponse.json(
        { error: 'SMS gönderilemedi. Lütfen tekrar deneyiniz.' },
        { status: 500 }
      );
    }

    // Başarılı yanıt
    return NextResponse.json({
      success: true,
      readLogId: readLog.id,
      message: 'Onay kodu SMS olarak gönderildi. Lütfen telefonunuzu kontrol ediniz.'
    });

  } catch (error) {
    logger.error('Okuma onayı hatası:', error);
    return NextResponse.json(
      { error: 'İşlem sırasında bir hata oluştu' },
      { status: 500 }
    );
  }
}

// OTP doğrulama endpoint'i
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { readLogId, otpCode } = await request.json();

    if (!readLogId || !otpCode) {
      return NextResponse.json(
        { error: 'Eksik parametreler' },
        { status: 400 }
      );
    }

    // ReadLog kaydını bul
    const readLog = await prisma.readLog.findUnique({
      where: { id: readLogId }
    });

    if (!readLog) {
      return NextResponse.json(
        { error: 'Okuma kaydı bulunamadı' },
        { status: 404 }
      );
    }

    // OTP kodunu hash'le ve kontrol et
    const hashedInputOtp = crypto.createHash('sha256').update(otpCode).digest('hex');
    
    if (readLog.otpCode !== hashedInputOtp) {
      return NextResponse.json(
        { error: 'Geçersiz onay kodu' },
        { status: 400 }
      );
    }

    // OTP kodunun süresini kontrol et (5 dakika)
    const otpCreatedAt = new Date(readLog.readAt);
    const now = new Date();
    const otpAgeMinutes = (now.getTime() - otpCreatedAt.getTime()) / (1000 * 60);

    if (otpAgeMinutes > 5) {
      return NextResponse.json(
        { error: 'Onay kodunun süresi dolmuş' },
        { status: 400 }
      );
    }

    // OTP doğrulamasını güncelle
    await prisma.readLog.update({
      where: { id: readLogId },
      data: {
        otpVerified: true,
        verifiedAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Talimat okuması başarıyla onaylandı.'
    });

  } catch (error) {
    logger.error('OTP doğrulama hatası:', error);
    return NextResponse.json(
      { error: 'Doğrulama sırasında bir hata oluştu' },
      { status: 500 }
    );
  }
}