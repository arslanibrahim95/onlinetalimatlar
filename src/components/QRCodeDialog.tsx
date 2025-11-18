'use client';

import { useState } from 'react';
import { QrCode, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import QRCodeGenerator from "@/components/QRCodeGenerator";

interface QRCodeDialogProps {
  instructionId: string;
  instructionCode: string;
}

export default function QRCodeDialog({ instructionId, instructionCode }: QRCodeDialogProps) {
  const [open, setOpen] = useState(false);

  const handleDownload = () => {
    window.open(`/api/instructions/${instructionId}/qr`, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 px-2">
          <QrCode className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>QR Kod - {instructionCode}</DialogTitle>
          <DialogDescription>
            Bu QR kodu tarayarak talimatı okuyabilir ve okuduğunuzu onaylayabilirsiniz.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center space-y-4">
          <div className="bg-white p-4 rounded-lg border">
            <QRCodeGenerator instructionId={instructionId} />
          </div>
          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600">
              Talimat Kodu: <span className="font-mono font-bold">{instructionCode}</span>
            </p>
            <p className="text-xs text-gray-500">
              QR kodu yazdırarak talimatı saha çalışanlarına ulaştırabilirsiniz.
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleDownload}
          >
            <Download className="h-4 w-4 mr-2" />
            QR Kodu İndir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}