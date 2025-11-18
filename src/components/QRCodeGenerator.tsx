'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';

interface QRCodeGeneratorProps {
  instructionId: string;
}

export default function QRCodeGenerator({ instructionId }: QRCodeGeneratorProps) {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateQR = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/instructions/${instructionId}/qr`);
        
        if (!response.ok) {
          throw new Error('QR kod üretilemedi');
        }
        
        const data = await response.json();
        setQrCode(data.qrCode);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      } finally {
        setLoading(false);
      }
    };

    generateQR();
  }, [instructionId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 w-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 w-64 text-red-500 text-sm">
        {error}
      </div>
    );
  }

  if (!qrCode) {
    return (
      <div className="flex items-center justify-center h-64 w-64 text-gray-500 text-sm">
        QR kod bulunamadı
      </div>
    );
  }

  return (
    <div className="relative h-64 w-64">
      <Image
        src={qrCode}
        alt="QR Code"
        fill
        className="object-contain"
        priority
      />
    </div>
  );
}