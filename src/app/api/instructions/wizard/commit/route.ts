import { NextRequest, NextResponse } from "next/server";

import {
  generateInstructionPayloads,
  type WizardInstructionDraft,
} from "@/lib/bulk-upload/wizard";
import { mapSectionsForCreate } from "@/lib/instruction/sections";
import { prisma } from "@/lib/prisma";
import { getInstructionSettingsPayload } from "@/lib/instruction/settings.server";
import { parserOptionsFromInstructionSettings } from "@/lib/instruction-parser";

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

    if (!tenantId) {
      return NextResponse.json(
        { error: "tenantId zorunludur" },
        { status: 400 }
      );
    }

    if (!instructions.length) {
      return NextResponse.json(
        { error: "Kaydedilecek talimat bulunamadı" },
        { status: 400 }
      );
    }

    const errors = collectDraftErrors(instructions);
    if (errors.length) {
      return NextResponse.json({ error: "Veri doğrulanamadı", details: errors }, { status: 400 });
    }

    const codes = Array.from(
      new Set(
        instructions
          .map((instruction) => instruction.code?.trim().toUpperCase())
          .filter(Boolean) as string[]
      )
    );

    if (codes.length) {
      const existing = await prisma.instruction.findMany({
        where: {
          tenantId,
          code: { in: codes },
        },
        select: { code: true },
      });

      if (existing.length) {
        return NextResponse.json(
          {
            error: "Bazı kodlar zaten kayıtlı",
            conflicts: existing.map((entry) => entry.code),
          },
          { status: 400 }
        );
      }
    }

    const instructionSettings = await getInstructionSettingsPayload(tenantId);
    const parserOptions = parserOptionsFromInstructionSettings(instructionSettings);
    const payloads = generateInstructionPayloads(tenantId, instructions, parserOptions);

    const created = await prisma.$transaction(
      payloads.map((data) =>
        prisma.instruction.create({
          data: {
            tenantId: data.tenantId,
            code: data.code,
            title: data.title,
            rawContent: data.rawContent,
            departments: data.departments,
            sourceFile: data.sourceFile,
            sections: {
              create: mapSectionsForCreate(data.sections),
            },
          },
        })
      )
    );

    return NextResponse.json({
      count: created.length,
      instructions: created.map((instruction) => ({
        id: instruction.id,
        code: instruction.code,
        title: instruction.title,
      })),
    });
  } catch (error) {
    console.error("Wizard commit error:", error);
    return NextResponse.json(
      { error: "Talimatlar kaydedilemedi" },
      { status: 500 }
    );
  }
}

function collectDraftErrors(instructions: WizardInstructionDraft[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const seenCodes = new Map<string, number>();

  instructions.forEach((instruction, index) => {
    if (!instruction.code?.trim()) {
      errors.push({ index, message: "Talimat kodu zorunludur" });
    }
    if (!instruction.title?.trim()) {
      errors.push({ index, message: "Talimat başlığı zorunludur" });
    }
    if (!instruction.rawContent?.trim()) {
      errors.push({ index, message: "İçerik alanı boş olamaz" });
    }

    if (instruction.code) {
      const normalized = instruction.code.trim().toUpperCase();
      seenCodes.set(normalized, (seenCodes.get(normalized) || 0) + 1);
    }
  });

  for (const [code, count] of seenCodes.entries()) {
    if (count > 1) {
      instructions.forEach((instruction, index) => {
        if (instruction.code?.trim().toUpperCase() === code) {
          errors.push({
            index,
            code: instruction.code,
            message: "Talimat kodu benzersiz olmalıdır",
          });
        }
      });
    }
  }

  return errors;
}
