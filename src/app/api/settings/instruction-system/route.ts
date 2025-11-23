import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  InstructionSettingsPayload,
  mapDbInstructionSettings,
  normalizeInstructionSettings,
  sanitizeInstructionSettingsInput,
  buildInstructionSettingsPersistenceInput,
  defaultInstructionSettings,
} from "@/lib/instruction/settings";
import { ensureInstructionSettingsRecord, getInstructionSettingsPayload } from "@/lib/instruction/settings.server";
import { resolveInstructionSettingsSession } from "./session";

export async function GET(request: NextRequest) {
  try {
    const context = await resolveInstructionSettingsSession(request);
    if (context instanceof NextResponse) return context;

    const settings = await getInstructionSettingsPayload(context.tenantId);
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Instruction settings fetch error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function PUT(request: NextRequest) {
  try {
    const context = await resolveInstructionSettingsSession(request);
    if (context instanceof NextResponse) return context;

    if (context.role !== "ADMIN") {
      return NextResponse.json({ message: "Insufficient permissions" }, { status: 403 });
    }

    const rawBody = (await request.json()) as Partial<InstructionSettingsPayload>;
    const sanitizedInput = sanitizeInstructionSettingsInput(rawBody);

    const existingRecord = await ensureInstructionSettingsRecord(context.tenantId);
    const currentSettings = mapDbInstructionSettings(existingRecord);
    const merged = normalizeInstructionSettings({
      ...currentSettings,
      ...sanitizedInput,
    });

    const updated = await prisma.instructionSettings.update({
      where: { tenantId: context.tenantId },
      data: buildInstructionSettingsPersistenceInput(merged),
    });

    return NextResponse.json({ settings: mapDbInstructionSettings(updated) });
  } catch (error) {
    console.error("Instruction settings update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
