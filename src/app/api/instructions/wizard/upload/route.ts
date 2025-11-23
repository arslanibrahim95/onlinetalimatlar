import { NextRequest, NextResponse } from "next/server";

import { parseWizardFile } from "@/lib/bulk-upload/wizard";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Yüklenecek dosya bulunamadı" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await parseWizardFile({
      buffer,
      mimeType: file.type || "application/octet-stream",
      originalName: file.name || "upload",
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Wizard upload error:", error);
    return NextResponse.json(
      { error: "Dosya yüklenemedi" },
      { status: 500 }
    );
  }
}
