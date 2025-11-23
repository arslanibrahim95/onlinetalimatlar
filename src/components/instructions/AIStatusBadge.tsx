"use client";

import { Badge } from "@/components/ui/badge";

interface AIStatusBadgeProps {
  htmlBody: string | null | undefined;
}

export default function AIStatusBadge({ htmlBody }: AIStatusBadgeProps) {
  if (!htmlBody) {
    return <Badge variant="outline">İçerik Yok</Badge>;
  }

  const hasComplexFormatting =
    htmlBody.includes("<table") ||
    htmlBody.includes('<div class="warning') ||
    htmlBody.includes('<div class="info');

  if (hasComplexFormatting) {
    return (
      <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
        AI ile Zenginleştirildi
      </Badge>
    );
  }

  return <Badge variant="outline">Temel HTML</Badge>;
}
