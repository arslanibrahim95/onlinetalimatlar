// src/components/features/instruction-reader/components/MetaPanel.tsx
"use client";

import { memo, useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Share2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface MetaPanelProps {
  instructionCode: string;
  version?: string;
  updatedAt?: string;
  departments: string[];
  sourceFile?: string;
  shareUrl?: string;
  progressPercentage: number;
}

function MetaPanelComponent({
  instructionCode,
  version,
  updatedAt,
  departments,
  sourceFile,
  shareUrl,
  progressPercentage,
}: MetaPanelProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>();

  useEffect(() => {
    const value = shareUrl || (typeof window !== "undefined" ? window.location.href : "");
    if (!value) return;
    QRCode.toDataURL(value, { margin: 1, width: 180 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [shareUrl]);

  const handleShare = () => {
    const value = shareUrl || (typeof window !== "undefined" ? window.location.href : "");
    if (!value) return;
    if (navigator.share) {
      navigator
        .share({ url: value, text: "Talimat linki", title: instructionCode })
        .catch(() => {});
    } else {
      navigator.clipboard?.writeText(value);
    }
  };

  return (
    <div className="space-y-4 text-sm">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">QR & Paylaş</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-lg border border-dashed border-muted-foreground/30 bg-muted/30 p-4 text-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Talimat QR kodu"
                className="mx-auto h-32 w-32 rounded-md border border-white shadow-sm"
              />
            ) : (
              <div className="text-xs text-muted-foreground">QR kodu hazırlanıyor...</div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Mobil cihazlardan okutulduğunda bu talimatın okuma sayfasına yönlendirir.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={handleShare}>
              <Share2 className="mr-2 h-4 w-4" />
              Bağlantıyı Paylaş
            </Button>
            {sourceFile && (
              <Button asChild variant="secondary" size="sm" className="flex-1">
                <a href={sourceFile} download>
                  <Download className="mr-2 h-4 w-4" />
                  Kaynağı İndir
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Durum</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>Okuma İlerlemesi</span>
              <span className="font-medium text-foreground">{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
          <div className="rounded-lg border border-border bg-background/80 p-3 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Kod</span>
              <Badge variant="outline">{instructionCode}</Badge>
            </div>
            {version && (
              <div className="mt-2 flex justify-between">
                <span className="text-muted-foreground">Versiyon</span>
                <span className="font-medium">{version}</span>
              </div>
            )}
            {updatedAt && (
              <div className="mt-2 flex justify-between">
                <span className="text-muted-foreground">Güncelleme</span>
                <span className="font-medium">
                  {new Date(updatedAt).toLocaleDateString("tr-TR")}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Departmanlar</CardTitle>
        </CardHeader>
        <CardContent>
          {departments.length ? (
            <div className="flex flex-wrap gap-2">
              {departments.map((dept) => (
                <Badge key={dept} variant="secondary" className="bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-100">
                  {dept}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Genel talimat</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export const MetaPanel = memo(MetaPanelComponent);
