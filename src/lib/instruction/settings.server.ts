import { prisma } from "@/lib/prisma";
import {
  buildInstructionSettingsPersistenceInput,
  defaultInstructionSettings,
  InstructionSettingsPayload,
  mapDbInstructionSettings,
} from "@/lib/instruction/settings";

export async function ensureInstructionSettingsRecord(tenantId: string) {
  const existing = await prisma.instructionSettings.findUnique({ where: { tenantId } });
  if (existing) return existing;

  return prisma.instructionSettings.create({
    data: {
      tenantId,
      ...buildInstructionSettingsPersistenceInput(defaultInstructionSettings),
    },
  });
}

export async function getInstructionSettingsPayload(tenantId: string): Promise<InstructionSettingsPayload> {
  const record = await ensureInstructionSettingsRecord(tenantId);
  return mapDbInstructionSettings(record);
}
