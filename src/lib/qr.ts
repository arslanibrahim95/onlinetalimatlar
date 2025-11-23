import QRCode from 'qrcode';

export async function generateQRCode(text: string): Promise<string> {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      margin: 1,
      width: 256,
    } as any);
    return qrCodeDataUrl;
  } catch (err) {
    console.error('Failed to generate QR code:', err);
    throw new Error('QR code generation failed.');
  }
}
