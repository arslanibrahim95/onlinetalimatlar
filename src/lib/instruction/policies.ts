import type { InstructionSettingsPayload } from "@/lib/instruction/settings";

export interface MandatoryEvaluationInput {
  settings: InstructionSettingsPayload;
  instructionDepartments: string[];
  instructionUpdatedAt: Date;
  readerDepartmentId?: string | null;
  readerPosition?: string | null;
  assignmentCreatedAt?: Date;
}

export interface MandatoryEvaluationResult {
  isMandatory: boolean;
  needsContext?: boolean;
  dueAt?: Date | null;
  policyLabel: string;
  description?: string;
}

export function evaluateMandatoryStatus(input: MandatoryEvaluationInput): MandatoryEvaluationResult {
  const { settings } = input;
  const policy = settings.mandatoryPolicy;
  switch (policy) {
    case "global":
      return buildResult(true, settings, input, "Tüm çalışanlar için zorunlu");
    case "department":
      return evaluateDepartmentPolicy(settings, input);
    case "position":
      return evaluatePositionPolicy(settings, input);
    case "custom":
      return evaluateCustomPolicy(settings, input);
    default:
      return {
        isMandatory: false,
        policyLabel: "Opsiyonel talimat",
        description: "Bu talimat için zorunlu okuma politikası devre dışı bırakıldı.",
      };
  }
}

function evaluateDepartmentPolicy(
  settings: InstructionSettingsPayload,
  input: MandatoryEvaluationInput
): MandatoryEvaluationResult {
  const instructionDepartments = new Set(input.instructionDepartments);
  const policyDepartments = new Set(settings.mandatoryDepartments);

  if (!policyDepartments.size) {
    return {
      isMandatory: instructionDepartments.size > 0,
      policyLabel: "Departman bazlı (varsayılan)",
      description: "Departman listesi boş olduğu için talimat departman kapsamına göre zorunlu kabul edildi.",
      ...buildDue(settings, input),
    };
  }

  const intersection = [...instructionDepartments].filter((dept) => policyDepartments.has(dept));
  const isMandatory = intersection.length > 0;

  return {
    isMandatory,
    policyLabel: "Departman bazlı",
    description: isMandatory
      ? "Talimat kapsamındaki departmanlar için zorunlu okuma."
      : "Bu departman için zorunlu değil.",
    ...buildDue(settings, input),
  };
}

function evaluatePositionPolicy(
  settings: InstructionSettingsPayload,
  input: MandatoryEvaluationInput
): MandatoryEvaluationResult {
  if (!input.readerPosition) {
    return {
      isMandatory: false,
      needsContext: true,
      policyLabel: "Pozisyona göre",
      description: "Pozisyon bilgisi olmadan zorunluluk değerlendirilemez.",
    };
  }

  const normalizedReader = input.readerPosition.trim().toLowerCase();
  const requiredPositions = settings.mandatoryPositions.map((entry) => entry.toLowerCase());
  const isMandatory = requiredPositions.includes(normalizedReader);

  return {
    isMandatory,
    policyLabel: "Pozisyona göre",
    description: isMandatory
      ? "Bu pozisyon için okuma zorunluluğu vardır."
      : "Pozisyon kapsam dışı.",
    ...buildDue(settings, input),
  };
}

function evaluateCustomPolicy(
  settings: InstructionSettingsPayload,
  input: MandatoryEvaluationInput
): MandatoryEvaluationResult {
  const deptResult = evaluateDepartmentPolicy(settings, input);
  if (deptResult.isMandatory === false) {
    return {
      ...deptResult,
      policyLabel: "Görev/Departman bazlı",
      description: "Tanımlı departman kapsamında olmadığı için opsiyonel.",
    };
  }

  if (!input.readerPosition) {
    return {
      isMandatory: false,
      needsContext: true,
      policyLabel: "Görev/Departman bazlı",
      description: "Pozisyon/veri eksik olduğu için zorunluluk belirlenemedi.",
    };
  }

  const normalizedReader = input.readerPosition.trim().toLowerCase();
  const requiredPositions = settings.mandatoryPositions.map((entry) => entry.toLowerCase());
  const isMandatory =
    requiredPositions.length === 0 || requiredPositions.includes(normalizedReader);

  return {
    isMandatory,
    policyLabel: "Görev/Departman bazlı",
    description: isMandatory
      ? "Belirlenen departman ve pozisyon için zorunludur."
      : "Departman uygun olsa da pozisyon kapsam dışı.",
    ...buildDue(settings, input),
  };
}

function buildResult(
  isMandatory: boolean,
  settings: InstructionSettingsPayload,
  input: MandatoryEvaluationInput,
  label: string
): MandatoryEvaluationResult {
  return {
    isMandatory,
    policyLabel: label,
    description: isMandatory ? "Bu talimat tüm çalışanlar için zorunludur." : undefined,
    ...buildDue(settings, input),
  };
}

function buildDue(
  settings: InstructionSettingsPayload,
  input: MandatoryEvaluationInput
): Pick<MandatoryEvaluationResult, "dueAt"> {
  if (!settings.mandatoryDueInDays) {
    return { dueAt: null };
  }
  const baseDate = input.assignmentCreatedAt ?? input.instructionUpdatedAt;
  return { dueAt: addDays(baseDate, settings.mandatoryDueInDays) };
}

function addDays(baseDate: Date, amount: number): Date {
  const result = new Date(baseDate);
  result.setDate(result.getDate() + amount);
  return result;
}
