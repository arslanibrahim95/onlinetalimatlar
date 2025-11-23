// src/components/features/instruction-reader/components/MetaPanel.tsx
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Share2, QrCode, History } from "lucide-react";

interface MetaPanelProps {
  instructionCode: string;
  instructionTitle: string;
  version: string;
  updatedAt?: string;
  departments: string[];
}

export function MetaPanel({
  instructionCode,
  instructionTitle,
  version,
  updatedAt,
  departments
}: MetaPanelProps) {
  return (
    <div className="space-y-4 text-sm">
      <Card>
        <CardHeader className="p-3">
          <CardTitle className="text-base">Talimat Detayları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Kod:</span>
            <Badge variant="secondary">{instructionCode}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Versiyon:</span>
            <Badge variant="outline">{version}</Badge>
          </div>
          {updatedAt && (
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Güncelleme:</span>
              <span className="font-medium">{new Date(updatedAt).toLocaleDateString('tr-TR')}</span>
            </div>
          )}
          {departments.length > 0 && (
            <div>
              <p className="text-muted-foreground mb-1">Departmanlar:</p>
              <div className="flex flex-wrap gap-1">
                {departments.map(dept => <Badge key={dept} variant="secondary">{dept}</Badge>)}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="p-3">
          <CardTitle className="text-base">Aksiyonlar</CardTitle>
        </CardHeader>
        <CardContent className="p-3 grid gap-2">
           <Button variant="outline" size="sm" className="w-full justify-start">
            <QrCode className="h-4 w-4 mr-2" /> QR Kodu Görüntüle
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start">
            <Download className="h-4 w-4 mr-2" /> Kaynak Dosyayı İndir
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start">
            <Share2 className="h-4 w-4 mr-2" /> Paylaş
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start">
            <History className="h-4 w-4 mr-2" /> Versiyon Geçmişi
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
