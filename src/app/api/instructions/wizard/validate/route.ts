import { NextRequest, NextResponse } from "next/server";

import type { WizardInstructionDraft } from "@/lib/bulk-upload/wizard";
import { prisma } from "@/lib/prisma";

interface ValidationError {
  index: number;
  code?: string;
  message: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const tenantId = typeof body.tenantId === "string" ? body.tenantId.trim() : "";
    const instructions: WizardInstructionDraft[] = Array.isArray(body.instructions)
      ? body.instructions
      : [];

    if (!instructions.length) {
      return NextResponse.json(
        { error: "Doğrulanacak talimat bulunamadı" },
        { status: 400 }
      );
    }

    const errors: ValidationError[] = [];
    const codeCounts = new Map<string, number>();

    instructions.forEach((instruction, index) => {
      if (!instruction.code?.trim()) {
        errors.push({ index, message: "Talimat kodu zorunludur" });
      }
      if (!instruction.title?.trim()) {
        errors.push({ index, code: instruction.code, message: "Başlık zorunludur" });
      }
      if (!instruction.rawContent?.trim()) {
        errors.push({
          index,
          code: instruction.code,
          message: "İçerik boş olamaz",
        });
      }

      if (instruction.code) {
        const normalized = instruction.code.trim().toUpperCase();
        codeCounts.set(normalized, (codeCounts.get(normalized) || 0) + 1);
      }
    });

    for (const [code, count] of codeCounts.entries()) {
      if (count > 1) {
        instructions.forEach((instruction, index) => {
          if (instruction.code?.trim().toUpperCase() === code) {
            errors.push({
              index,
              code: instruction.code,
              message: "Aynı kod birden fazla satırda kullanılmış",
            });
          }
        });
      }
    }

    if (tenantId) {
      const codes = Array.from(codeCounts.keys());
      if (codes.length) {
        const existing = await prisma.instruction.findMany({
          where: {
            tenantId,
            code: { in: codes },
          },
          select: { code: true },
        });

        const existingSet = new Set(existing.map((entry) => entry.code.toUpperCase()));
        instructions.forEach((instruction, index) => {
          if (!instruction.code) return;
          if (existingSet.has(instruction.code.trim().toUpperCase())) {
            errors.push({
              index,
              code: instruction.code,
              message: "Bu kod zaten sistemde kayıtlı",
            });
          }
        });
      }
    }

    return NextResponse.json({
      ok: errors.length === 0,
      errors,
      total: instructions.length,
    });
  } catch (error) {
    console.error("Wizard validation error:", error);
    return NextResponse.json(
      { error: "Doğrulama sırasında hata oluştu" },
      { status: 500 }
    );
  }
}
