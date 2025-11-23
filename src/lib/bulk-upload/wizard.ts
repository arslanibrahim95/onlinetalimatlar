import * as XLSX from "xlsx";

import { parseDocx, parsePdf } from "@/lib/file-parser";
import { cleanText } from "@/lib/text-utils";
import { parseInstructionSections, type SectionParserOptions } from "@/lib/instruction-parser";
import { normalizeDepartmentInput } from "@/lib/instruction/departments";

export type WizardSourceType = "xlsx" | "docx" | "pdf" | "text";

export interface WizardUploadResult {
  sourceType: WizardSourceType;
  rows: RawWizardRow[];
  columns: string[];
  detectedMapping: WizardMapping;
  meta: {
    totalRows: number;
    fileName: string;
    suggestedTitle?: string;
  };
}

export interface RawWizardRow {
  [key: string]: string;
}

export interface WizardMapping {
  code?: string;
  title?: string;
  rawContent?: string;
  departments?: string;
}

export interface WizardInstructionDraft {
  tempId: string;
  code: string;
  title: string;
  rawContent: string;
  departments: string[];
  sourceFile?: string;
}

const SPREADSHEET_MIME_MATCHERS = [
  "spreadsheetml",
  "application/vnd.ms-excel",
  "application/csv",
];

export async function parseWizardFile(params: {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
}): Promise<WizardUploadResult> {
  const { buffer, mimeType, originalName } = params;
  const lowered = (mimeType || "").toLowerCase();

  if (isSpreadsheet(lowered, originalName)) {
    return parseSpreadsheet(buffer, originalName);
  }

  if (lowered.includes("pdf") || originalName.toLowerCase().endsWith(".pdf")) {
    return parsePdfDocument(buffer, originalName);
  }

  return parseDocxDocument(buffer, originalName);
}

export function mapWizardRows(rows: RawWizardRow[], mapping: WizardMapping): WizardInstructionDraft[] {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  return rows.map((row, index) => {
    const codeValue = extractField(row, mapping.code);
    const titleValue = extractField(row, mapping.title);
    const rawValue = extractField(row, mapping.rawContent);
    const departmentsRaw = extractField(row, mapping.departments);

    const title = titleValue || codeValue || `Talimat ${index + 1}`;
    const code = sanitizeCode(codeValue || generateCodeFromTitle(title, index));
    const rawContent = cleanText(rawValue || title);

    return {
      tempId: row.__tempId || `row-${index + 1}`,
      code,
      title,
      rawContent,
      departments: normalizeDepartmentInput(departmentsRaw),
      sourceFile: row.__sourceFile,
    };
  });
}

export function generateInstructionPayloads(
  tenantId: string,
  drafts: WizardInstructionDraft[],
  parserOptions?: Partial<SectionParserOptions>
) {
  return drafts.map((draft) => {
    const normalizedContent = cleanText(draft.rawContent);
    return {
      tenantId,
      code: draft.code,
      title: draft.title,
      rawContent: normalizedContent,
      sections: parseInstructionSections(normalizedContent, parserOptions),
      departments: draft.departments,
      sourceFile: draft.sourceFile,
    };
  });
}

function parseSpreadsheet(buffer: Buffer, originalName: string): WizardUploadResult {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });

  const rows: RawWizardRow[] = rawRows.map((row, index) => ({
    ...convertRowValues(row),
    __tempId: `row-${index + 1}`,
    __sourceFile: originalName,
  }));

  const columns = extractColumns(rows);
  const detectedMapping = detectMapping(columns);

  return {
    sourceType: "xlsx",
    rows,
    columns,
    detectedMapping,
    meta: {
      totalRows: rows.length,
      fileName: originalName,
    },
  };
}

async function parseDocxDocument(buffer: Buffer, originalName: string): Promise<WizardUploadResult> {
  const result = await parseDocx(buffer);
  const suggestedTitle = result.metadata.title || inferTitleFromContent(result.rawContent) || inferTitleFromFilename(originalName);

  const row: RawWizardRow = {
    code: generateCodeFromTitle(suggestedTitle || originalName, 0),
    title: suggestedTitle || originalName,
    rawContent: result.rawContent,
    __tempId: "row-1",
    __sourceFile: originalName,
  };

  return {
    sourceType: "docx",
    rows: [row],
    columns: ["code", "title", "rawContent"],
    detectedMapping: { code: "code", title: "title", rawContent: "rawContent" },
    meta: {
      totalRows: 1,
      fileName: originalName,
      suggestedTitle,
    },
  };
}

async function parsePdfDocument(buffer: Buffer, originalName: string): Promise<WizardUploadResult> {
  const result = await parsePdf(buffer);
  const suggestedTitle = result.metadata.title || inferTitleFromContent(result.rawContent) || inferTitleFromFilename(originalName);

  const row: RawWizardRow = {
    code: generateCodeFromTitle(suggestedTitle || originalName, 0),
    title: suggestedTitle || originalName,
    rawContent: result.rawContent,
    __tempId: "row-1",
    __sourceFile: originalName,
  };

  return {
    sourceType: "pdf",
    rows: [row],
    columns: ["code", "title", "rawContent"],
    detectedMapping: { code: "code", title: "title", rawContent: "rawContent" },
    meta: {
      totalRows: 1,
      fileName: originalName,
      suggestedTitle,
    },
  };
}

function extractField(row: RawWizardRow, key?: string): string {
  if (!key) return "";
  const value = row[key];
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

function isSpreadsheet(loweredMime: string, name: string): boolean {
  return (
    SPREADSHEET_MIME_MATCHERS.some((matcher) => loweredMime.includes(matcher)) ||
    /\.xlsx$/i.test(name) ||
    /\.xls$/i.test(name) ||
    /\.csv$/i.test(name)
  );
}

function convertRowValues(row: Record<string, unknown>): RawWizardRow {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      value === undefined || value === null ? "" : String(value).trim(),
    ])
  );
}

function extractColumns(rows: RawWizardRow[]): string[] {
  if (!rows.length) return [];
  return Object.keys(rows[0]).filter((key) => !key.startsWith("__"));
}

function detectMapping(columns: string[]): WizardMapping {
  const normalized = columns.map((col) => ({
    original: col,
    normalized: col.toLowerCase().replace(/\s+/g, ""),
  }));

  return {
    code: findColumn(normalized, ["code", "kod", "talimatkod"]),
    title: findColumn(normalized, ["title", "baslik", "talimatadi"]),
    rawContent: findColumn(normalized, ["content", "icerik", "rawcontent", "body"]),
    departments: findColumn(normalized, ["departman", "departments"]),
  };
}

function findColumn(
  columns: Array<{ original: string; normalized: string }>,
  candidates: string[]
): string | undefined {
  for (const candidate of candidates) {
    const match = columns.find((col) => col.normalized.includes(candidate));
    if (match) return match.original;
  }
  return undefined;
}

function generateCodeFromTitle(title: string, index: number): string {
  const slug = (title || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return slug ? slug : `AUTO-${index + 1}`;
}

function sanitizeCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "-");
}

function inferTitleFromFilename(name: string): string {
  return name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
}

function inferTitleFromContent(content: string): string | undefined {
  const firstLine = content.split("\n").map((line) => line.trim()).find(Boolean);
  if (firstLine && firstLine.length >= 4 && firstLine.length <= 140) {
    return firstLine;
  }
  return undefined;
}
