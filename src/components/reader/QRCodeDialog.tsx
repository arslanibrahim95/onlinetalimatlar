'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode as QRCodeIcon } from 'lucide-react';
import { generateQRCode } from '@/lib/qr';
import Image from 'next/image';

interface QRCodeDialogProps {
  instructionId: string;
}

export default function QRCodeDialog({ instructionId }: QRCodeDialogProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen && !qrCodeDataUrl) {
      const url = `${window.location.origin}/read/${instructionId}`;
      generateQRCode(url).then(setQrCodeDataUrl);
    }
  }, [isOpen, qrCodeDataUrl, instructionId]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <QRCodeIcon className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Talimat QR Kodu</DialogTitle>
          <DialogDescription>
            Bu QR kodu okutarak talimata direkt olarak erişebilirsiniz.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-center p-4">
          {qrCodeDataUrl ? (
            <Image src={qrCodeDataUrl} alt="Instruction QR Code" width={256} height={256} />
          ) : (
            <div className="h-64 w-64 animate-pulse rounded-lg bg-muted" />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
