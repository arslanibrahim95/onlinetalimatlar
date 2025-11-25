import mammoth from "mammoth";
let pdfParsePromise: Promise<typeof import("pdf-parse")> | null = null;

async function loadPdfParser() {
  if (!pdfParsePromise) {
    pdfParsePromise = import("pdf-parse");
  }
  return pdfParsePromise;
}

import { parseInstructionSections, type InstructionSection } from "@/lib/instruction-parser";
import { cleanText } from "@/lib/text-utils";

export interface ExtractedImage {
  data: Buffer;
  mimeType: string;
  description?: string;
  suggestedFileName?: string;
}

export interface FileParseResult {
  rawContent: string;
  sectionsPreview: InstructionSection[];
  images: ExtractedImage[];
  metadata: {
    source: "docx" | "pdf";
    title?: string;
    pages?: number;
    wordCount?: number;
  };
}

export async function parseDocx(buffer: Buffer): Promise<FileParseResult> {
  const { value: rawText } = await mammoth.extractRawText({ buffer });
  const cleaned = cleanText(rawText);
  const inferredTitle = inferTitleFromText(cleaned);

  return {
    rawContent: cleaned,
    sectionsPreview: parseInstructionSections(cleaned),
    images: [],
    metadata: {
      source: "docx",
      title: inferredTitle,
      wordCount: countWords(cleaned),
    },
  };
}

export async function parsePdf(buffer: Buffer): Promise<FileParseResult> {
  const pdfModule = await loadPdfParser();
  const data = await pdfModule.default(buffer);
  const cleaned = cleanText(data.text || "");
  const inferredTitle = data.info?.Title || inferTitleFromText(cleaned);

  return {
    rawContent: cleaned,
    sectionsPreview: parseInstructionSections(cleaned),
    images: [],
    metadata: {
      source: "pdf",
      title: inferredTitle,
      pages: (data as any).numpages ?? undefined,
      wordCount: countWords(cleaned),
    },
  };
}

export async function extractImages(_buffer: Buffer, _mimeType: string): Promise<ExtractedImage[]> {
  // Placeholder for DOCX/PDF image extraction. Implementors can plug in a storage-backed solution here.
  return [];
}

export async function parseFile(input: { buffer: Buffer; mimeType: string }): Promise<FileParseResult> {
  const mime = (input.mimeType || "").toLowerCase();

  if (mime.includes("pdf")) {
    return parsePdf(input.buffer);
  }

  if (
    mime.includes("vnd.openxmlformats-officedocument.wordprocessingml.document") ||
    mime.includes("application/msword")
  ) {
    return parseDocx(input.buffer);
  }

  throw new Error("Unsupported file type");
}

function countWords(value: string): number {
  if (!value) return 0;
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function inferTitleFromText(text: string): string | undefined {
  const firstMeaningful = text
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length >= 4);

  if (!firstMeaningful) return undefined;
  return firstMeaningful.slice(0, 140);
}
