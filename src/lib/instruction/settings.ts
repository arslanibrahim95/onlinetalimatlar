export type SectionMode = "auto" | "guided" | "manual";
export type MandatoryPolicy = "optional" | "global" | "department" | "position" | "custom";
export type RecurrenceRule = "none" | "6_month" | "12_month" | "24_month";
export type AcknowledgmentType = "simple" | "otp" | "signature" | "photo";
export type VersioningMode = "auto" | "manual";
export type ReaderThemePreference = "system" | "light" | "dark";

export interface InstructionSettingsPayload {
  sectionMode: SectionMode;
  splitByBullets: boolean;
  splitByHeadings: boolean;
  splitByParagraphLength: boolean;
  paragraphMaxLength: number;
  sentenceSplitLength: number;
  riskItemSeparate: boolean;
  aiSegmentationEnabled: boolean;
  aiTitleEnabled: boolean;
  titleMinWords: number;
  titleMaxWords: number;
  mandatoryPolicy: MandatoryPolicy;
  mandatoryDepartments: string[];
  mandatoryPositions: string[];
  mandatoryDueInDays: number | null;
  recurrenceRule: RecurrenceRule;
  reminderSchedule: number[];
  acknowledgmentType: AcknowledgmentType;
  otpEnabled: boolean;
  signatureEnabled: boolean;
  photoEvidenceEnabled: boolean;
  versioningMode: VersioningMode;
  changelogEnabled: boolean;
  qrBranding: {
    color: string;
    logoUrl: string | null;
  };
  mobileReaderOptions: {
    fontScale: number;
    theme: ReaderThemePreference;
  };
  allowGuestQrAccess: boolean;
  archiveAfterDays: number | null;
  archiveRetentionDays: number | null;
  backupFrequency: string;
  backupTargets: string[];
  deletionGraceDays: number;
}

type InstructionSettingsModel = {
  sectionMode: string;
  splitByBullets: boolean;
  splitByHeadings: boolean;
  splitByParagraphLength: boolean;
  paragraphMaxLength: number;
  sentenceSplitLength: number;
  riskItemSeparate: boolean;
  aiSegmentationEnabled: boolean;
  aiTitleEnabled: boolean;
  titleMinWords: number;
  titleMaxWords: number;
  mandatoryPolicy: string;
  mandatoryDepartments: unknown;
  mandatoryPositions: unknown;
  mandatoryDueInDays: number | null;
  recurrenceRule: string | null;
  reminderSchedule: unknown;
  acknowledgmentType: string;
  otpEnabled: boolean;
  signatureEnabled: boolean;
  photoEvidenceEnabled: boolean;
  versioningMode: string;
  changelogEnabled: boolean;
  qrBranding: unknown;
  mobileReaderOptions: unknown;
  allowGuestQrAccess: boolean;
  archiveAfterDays: number | null;
  archiveRetentionDays: number | null;
  backupFrequency: string;
  backupTargets: unknown;
  deletionGraceDays: number;
};

export const defaultInstructionSettings: InstructionSettingsPayload = {
  sectionMode: "auto",
  splitByBullets: true,
  splitByHeadings: true,
  splitByParagraphLength: true,
  paragraphMaxLength: 600,
  sentenceSplitLength: 200,
  riskItemSeparate: true,
  aiSegmentationEnabled: false,
  aiTitleEnabled: true,
  titleMinWords: 3,
  titleMaxWords: 12,
  mandatoryPolicy: "optional",
  mandatoryDepartments: [],
  mandatoryPositions: [],
  mandatoryDueInDays: null,
  recurrenceRule: "none",
  reminderSchedule: [],
  acknowledgmentType: "simple",
  otpEnabled: false,
  signatureEnabled: false,
  photoEvidenceEnabled: false,
  versioningMode: "auto",
  changelogEnabled: true,
  qrBranding: {
    color: "#1f2937",
    logoUrl: null,
  },
  mobileReaderOptions: {
    fontScale: 1,
    theme: "system",
  },
  allowGuestQrAccess: false,
  archiveAfterDays: 90,
  archiveRetentionDays: 365,
  backupFrequency: "weekly",
  backupTargets: [],
  deletionGraceDays: 30,
};

export function normalizeInstructionSettings(
  value?: Partial<InstructionSettingsPayload> | null
): InstructionSettingsPayload {
  const merged: InstructionSettingsPayload = {
    ...defaultInstructionSettings,
    ...value,
    mandatoryDepartments: Array.isArray(value?.mandatoryDepartments)
      ? dedupeStrings(value?.mandatoryDepartments)
      : defaultInstructionSettings.mandatoryDepartments,
    mandatoryPositions: Array.isArray(value?.mandatoryPositions)
      ? dedupeStrings(value?.mandatoryPositions)
      : defaultInstructionSettings.mandatoryPositions,
    reminderSchedule: Array.isArray(value?.reminderSchedule)
      ? uniqueNumbers(value?.reminderSchedule)
      : defaultInstructionSettings.reminderSchedule,
    qrBranding: {
      ...defaultInstructionSettings.qrBranding,
      ...(value?.qrBranding ?? {}),
    },
    mobileReaderOptions: {
      ...defaultInstructionSettings.mobileReaderOptions,
      ...(value?.mobileReaderOptions ?? {}),
    },
    backupTargets: Array.isArray(value?.backupTargets)
      ? dedupeStrings(value?.backupTargets)
      : defaultInstructionSettings.backupTargets,
  };

  merged.paragraphMaxLength = clampNumber(merged.paragraphMaxLength, 120, 1200, defaultInstructionSettings.paragraphMaxLength);
  merged.sentenceSplitLength = clampNumber(merged.sentenceSplitLength, 80, 400, defaultInstructionSettings.sentenceSplitLength);
  merged.titleMinWords = clampNumber(merged.titleMinWords, 1, 6, defaultInstructionSettings.titleMinWords);
  merged.titleMaxWords = clampNumber(merged.titleMaxWords, merged.titleMinWords + 1, 16, defaultInstructionSettings.titleMaxWords);
  merged.mobileReaderOptions.fontScale = clampNumber(merged.mobileReaderOptions.fontScale, 0.75, 1.6, defaultInstructionSettings.mobileReaderOptions.fontScale);
  merged.deletionGraceDays = clampNumber(merged.deletionGraceDays, 7, 120, defaultInstructionSettings.deletionGraceDays);

  if (!["auto", "guided", "manual"].includes(merged.sectionMode)) merged.sectionMode = defaultInstructionSettings.sectionMode;
  if (!["optional", "global", "department", "position", "custom"].includes(merged.mandatoryPolicy)) {
    merged.mandatoryPolicy = defaultInstructionSettings.mandatoryPolicy;
  }
  if (!["none", "6_month", "12_month", "24_month"].includes(merged.recurrenceRule)) {
    merged.recurrenceRule = defaultInstructionSettings.recurrenceRule;
  }
  if (!["simple", "otp", "signature", "photo"].includes(merged.acknowledgmentType)) {
    merged.acknowledgmentType = defaultInstructionSettings.acknowledgmentType;
  }
  if (!["auto", "manual"].includes(merged.versioningMode)) {
    merged.versioningMode = defaultInstructionSettings.versioningMode;
  }
  if (!["system", "light", "dark"].includes(merged.mobileReaderOptions.theme)) {
    merged.mobileReaderOptions.theme = defaultInstructionSettings.mobileReaderOptions.theme;
  }

  return merged;
}

export function mapDbInstructionSettings(
  record: InstructionSettingsModel | null
): InstructionSettingsPayload {
  if (!record) return defaultInstructionSettings;

  return normalizeInstructionSettings({
    sectionMode: record.sectionMode as SectionMode,
    splitByBullets: record.splitByBullets,
    splitByHeadings: record.splitByHeadings,
    splitByParagraphLength: record.splitByParagraphLength,
    paragraphMaxLength: record.paragraphMaxLength,
    sentenceSplitLength: record.sentenceSplitLength,
    riskItemSeparate: record.riskItemSeparate,
    aiSegmentationEnabled: record.aiSegmentationEnabled,
    aiTitleEnabled: record.aiTitleEnabled,
    titleMinWords: record.titleMinWords,
    titleMaxWords: record.titleMaxWords,
    mandatoryPolicy: record.mandatoryPolicy as MandatoryPolicy,
    mandatoryDepartments: (record.mandatoryDepartments as string[]) ?? [],
    mandatoryPositions: (record.mandatoryPositions as string[]) ?? [],
    mandatoryDueInDays: record.mandatoryDueInDays ?? null,
    recurrenceRule: (record.recurrenceRule as RecurrenceRule | null) ?? "none",
    reminderSchedule: (record.reminderSchedule as number[]) ?? [],
    acknowledgmentType: record.acknowledgmentType as AcknowledgmentType,
    otpEnabled: record.otpEnabled,
    signatureEnabled: record.signatureEnabled,
    photoEvidenceEnabled: record.photoEvidenceEnabled,
    versioningMode: record.versioningMode as VersioningMode,
    changelogEnabled: record.changelogEnabled,
    qrBranding: (record.qrBranding as InstructionSettingsPayload["qrBranding"]) ?? defaultInstructionSettings.qrBranding,
    mobileReaderOptions:
      (record.mobileReaderOptions as InstructionSettingsPayload["mobileReaderOptions"]) ??
      defaultInstructionSettings.mobileReaderOptions,
    allowGuestQrAccess: record.allowGuestQrAccess,
    archiveAfterDays: record.archiveAfterDays ?? null,
    archiveRetentionDays: record.archiveRetentionDays ?? null,
    backupFrequency: record.backupFrequency,
    backupTargets: (record.backupTargets as string[]) ?? [],
    deletionGraceDays: record.deletionGraceDays,
  });
}

export function sanitizeInstructionSettingsInput(
  payload: Partial<InstructionSettingsPayload>
): Partial<InstructionSettingsPayload> {
  const data: Partial<InstructionSettingsPayload> = {};

  if (payload.sectionMode && ["auto", "guided", "manual"].includes(payload.sectionMode)) {
    data.sectionMode = payload.sectionMode;
  }
  if (typeof payload.splitByBullets === "boolean") data.splitByBullets = payload.splitByBullets;
  if (typeof payload.splitByHeadings === "boolean") data.splitByHeadings = payload.splitByHeadings;
  if (typeof payload.splitByParagraphLength === "boolean") data.splitByParagraphLength = payload.splitByParagraphLength;
  if (typeof payload.paragraphMaxLength === "number") data.paragraphMaxLength = payload.paragraphMaxLength;
  if (typeof payload.sentenceSplitLength === "number") data.sentenceSplitLength = payload.sentenceSplitLength;
  if (typeof payload.riskItemSeparate === "boolean") data.riskItemSeparate = payload.riskItemSeparate;
  if (typeof payload.aiSegmentationEnabled === "boolean") data.aiSegmentationEnabled = payload.aiSegmentationEnabled;
  if (typeof payload.aiTitleEnabled === "boolean") data.aiTitleEnabled = payload.aiTitleEnabled;
  if (typeof payload.titleMinWords === "number") data.titleMinWords = payload.titleMinWords;
  if (typeof payload.titleMaxWords === "number") data.titleMaxWords = payload.titleMaxWords;

  if (payload.mandatoryPolicy && ["optional", "global", "department", "position", "custom"].includes(payload.mandatoryPolicy)) {
    data.mandatoryPolicy = payload.mandatoryPolicy;
  }

  if (Array.isArray(payload.mandatoryDepartments)) {
    data.mandatoryDepartments = dedupeStrings(payload.mandatoryDepartments);
  }
  if (Array.isArray(payload.mandatoryPositions)) {
    data.mandatoryPositions = dedupeStrings(payload.mandatoryPositions);
  }

  if (payload.mandatoryDueInDays === null || typeof payload.mandatoryDueInDays === "number") {
    data.mandatoryDueInDays = payload.mandatoryDueInDays;
  }

  if (payload.recurrenceRule && ["none", "6_month", "12_month", "24_month"].includes(payload.recurrenceRule)) {
    data.recurrenceRule = payload.recurrenceRule;
  }

  if (Array.isArray(payload.reminderSchedule)) {
    data.reminderSchedule = uniqueNumbers(payload.reminderSchedule);
  }

  if (payload.acknowledgmentType && ["simple", "otp", "signature", "photo"].includes(payload.acknowledgmentType)) {
    data.acknowledgmentType = payload.acknowledgmentType;
  }

  if (typeof payload.otpEnabled === "boolean") data.otpEnabled = payload.otpEnabled;
  if (typeof payload.signatureEnabled === "boolean") data.signatureEnabled = payload.signatureEnabled;
  if (typeof payload.photoEvidenceEnabled === "boolean") data.photoEvidenceEnabled = payload.photoEvidenceEnabled;

  if (payload.versioningMode && ["auto", "manual"].includes(payload.versioningMode)) {
    data.versioningMode = payload.versioningMode;
  }

  if (typeof payload.changelogEnabled === "boolean") data.changelogEnabled = payload.changelogEnabled;

  if (payload.qrBranding) {
    data.qrBranding = {
      color: typeof payload.qrBranding.color === "string" ? payload.qrBranding.color : defaultInstructionSettings.qrBranding.color,
      logoUrl: typeof payload.qrBranding.logoUrl === "string" ? payload.qrBranding.logoUrl : null,
    };
  }

  if (payload.mobileReaderOptions) {
    data.mobileReaderOptions = {
      fontScale:
        typeof payload.mobileReaderOptions.fontScale === "number"
          ? payload.mobileReaderOptions.fontScale
          : defaultInstructionSettings.mobileReaderOptions.fontScale,
      theme:
        payload.mobileReaderOptions.theme && ["system", "light", "dark"].includes(payload.mobileReaderOptions.theme)
          ? payload.mobileReaderOptions.theme
          : defaultInstructionSettings.mobileReaderOptions.theme,
    };
  }

  if (typeof payload.allowGuestQrAccess === "boolean") data.allowGuestQrAccess = payload.allowGuestQrAccess;

  if (payload.archiveAfterDays === null || typeof payload.archiveAfterDays === "number") {
    data.archiveAfterDays = payload.archiveAfterDays;
  }
  if (payload.archiveRetentionDays === null || typeof payload.archiveRetentionDays === "number") {
    data.archiveRetentionDays = payload.archiveRetentionDays;
  }
  if (typeof payload.backupFrequency === "string") data.backupFrequency = payload.backupFrequency;
  if (Array.isArray(payload.backupTargets)) data.backupTargets = dedupeStrings(payload.backupTargets);
  if (typeof payload.deletionGraceDays === "number") data.deletionGraceDays = payload.deletionGraceDays;

  return data;
}

function dedupeStrings(values: string[]): string[] {
  return Array.from(
    new Set(
      values
        .map((value) => value?.toString().trim())
        .filter((value): value is string => Boolean(value))
    )
  );
}

function uniqueNumbers(values: number[]): number[] {
  return Array.from(
    new Set(
      values.filter((value) => typeof value === "number" && Number.isFinite(value)).map((value) => Math.round(value))
    )
  ).sort((a, b) => a - b);
}

function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(Math.max(value, min), max);
}

export function buildInstructionSettingsPersistenceInput(settings: InstructionSettingsPayload) {
  return {
    sectionMode: settings.sectionMode,
    splitByBullets: settings.splitByBullets,
    splitByHeadings: settings.splitByHeadings,
    splitByParagraphLength: settings.splitByParagraphLength,
    paragraphMaxLength: settings.paragraphMaxLength,
    sentenceSplitLength: settings.sentenceSplitLength,
    riskItemSeparate: settings.riskItemSeparate,
    aiSegmentationEnabled: settings.aiSegmentationEnabled,
    aiTitleEnabled: settings.aiTitleEnabled,
    titleMinWords: settings.titleMinWords,
    titleMaxWords: settings.titleMaxWords,
    mandatoryPolicy: settings.mandatoryPolicy,
    mandatoryDepartments: settings.mandatoryDepartments,
    mandatoryPositions: settings.mandatoryPositions,
    mandatoryDueInDays: settings.mandatoryDueInDays,
    recurrenceRule: settings.recurrenceRule === "none" ? null : settings.recurrenceRule,
    reminderSchedule: settings.reminderSchedule,
    acknowledgmentType: settings.acknowledgmentType,
    otpEnabled: settings.otpEnabled,
    signatureEnabled: settings.signatureEnabled,
    photoEvidenceEnabled: settings.photoEvidenceEnabled,
    versioningMode: settings.versioningMode,
    changelogEnabled: settings.changelogEnabled,
    qrBranding: settings.qrBranding,
    mobileReaderOptions: settings.mobileReaderOptions,
    allowGuestQrAccess: settings.allowGuestQrAccess,
    archiveAfterDays: settings.archiveAfterDays,
    archiveRetentionDays: settings.archiveRetentionDays,
    backupFrequency: settings.backupFrequency,
    backupTargets: settings.backupTargets,
    deletionGraceDays: settings.deletionGraceDays,
  };
}
