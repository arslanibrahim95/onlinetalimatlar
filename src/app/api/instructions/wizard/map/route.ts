import { NextRequest, NextResponse } from "next/server";

import {
  mapWizardRows,
  type RawWizardRow,
  type WizardMapping,
} from "@/lib/bulk-upload/wizard";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rows = Array.isArray(body.rows) ? (body.rows as RawWizardRow[]) : [];
    const mapping: WizardMapping = body.mapping || {};

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Dönüştürülecek satır bulunamadı" },
        { status: 400 }
      );
    }

    const instructions = mapWizardRows(rows, mapping);
    return NextResponse.json({ instructions });
  } catch (error) {
    console.error("Wizard map error:", error);
    return NextResponse.json(
      { error: "Satırlar dönüştürülemedi" },
      { status: 500 }
    );
  }
}
