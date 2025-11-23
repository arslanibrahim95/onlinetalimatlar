import { sanitizeInstructionHtml } from "@/lib/instruction/sanitizer";
import type { InstructionSettingsPayload } from "@/lib/instruction/settings";

interface ParseInput {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
}

interface ParseResult {
  htmlContent: string;
  plainText: string;
  suggestedTitle?: string;
}

export interface InstructionSection {
  id: string;
  order: number;
  title?: string;
  content: string;
}

export interface SectionParserOptions {
  splitByBullets: boolean;
  splitByHeadings: boolean;
  splitByParagraphLength: boolean;
  paragraphMaxLength: number;
  sentenceSplitLength: number;
  riskItemSeparate: boolean;
  aiSegmentationEnabled: boolean;
  aiTitleEnabled: boolean;
}

const DEFAULT_SECTION_OPTIONS: SectionParserOptions = {
  splitByBullets: true,
  splitByHeadings: true,
  splitByParagraphLength: true,
  paragraphMaxLength: 320,
  sentenceSplitLength: 200,
  riskItemSeparate: true,
  aiSegmentationEnabled: true,
  aiTitleEnabled: true,
};

const DOUBLE_BREAK_REGEX = /\n{2,}/;
const LIST_BULLET_REGEX = /^(?:(?:\(?\d+\)?|[a-zA-Z])[.)]\s+|[-*•▪‣●◦]\s+)/;

export function parseInstruction(text: string): InstructionSection[] {
  return parseInstructionSections(text);
}

export function parseInstructionSections(raw: string, customOptions?: Partial<SectionParserOptions>): InstructionSection[] {
  const options = { ...DEFAULT_SECTION_OPTIONS, ...customOptions };
  const normalized = normalizeRawContent(raw);
  if (!normalized) return [];

  const rawSections = normalized
    .split(DOUBLE_BREAK_REGEX)
    .map((section) => section.trim())
    .filter(Boolean);

  const parsedSections: InstructionSection[] = [];

  rawSections.forEach((block) => {
    const normalizedBlock = options.splitByBullets ? normalizeListIndicators(block) : block;
    const paragraphChunks = applyRiskSegmentation(splitParagraphs(normalizedBlock, options), options);

    paragraphChunks.forEach((chunk) => {
      const trimmed = chunk.trim();
      if (!trimmed) return;

      const { title, body } = extractHeading(trimmed, options);
      const content = formatSectionBody(body, options);
      const derivedTitle = title ?? (options.aiTitleEnabled ? deriveSectionTitle(content) : undefined);

      parsedSections.push({
        id: generateSectionId(),
        order: parsedSections.length + 1,
        title: derivedTitle,
        content,
      });
    });
  });

  if (parsedSections.length === 0 && normalized.length > 0) {
    return [
      {
        id: generateSectionId(),
        order: 1,
        content: normalized,
      },
    ];
  }

  return parsedSections;
}

export async function parseInstructionFile({ buffer, mimeType, originalName }: ParseInput): Promise<ParseResult> {
  const raw = buffer.toString("utf-8");
  const sanitizedHtml = sanitizeInstructionHtml(raw || "");
  const structuredText = extractTextWithStructure(sanitizedHtml);
  const plainText = structuredText.replace(/\s+/g, " ").trim();

  const suggestedTitle = extractTitleFromContent(structuredText) || extractTitleFromFilename(originalName);

  return {
    htmlContent: sanitizedHtml,
    plainText,
    suggestedTitle,
  };
}

function extractTextWithStructure(source: string): string {
  if (!source) return "";

  return source
    .replace(/\r\n?/g, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article|li|tr)>/gi, "\n")
    .replace(/<\/(h[1-6]|ul|ol|table|thead|tbody|tfoot)>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .trim();
}

function normalizeRawContent(value: string): string {
  if (!value) return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/\t/g, " ")
    .replace(/[‐–—]/g, "-")
    .replace(/[•▪‣●◦·]/g, "- ")
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/ {2,}/g, " ")
    .trim();
}

function normalizeListIndicators(block: string): string {
  return block
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (LIST_BULLET_REGEX.test(trimmed)) {
        return trimmed;
      }
      return line;
    })
    .join("\n");
}

function splitParagraphs(block: string, options: SectionParserOptions): string[] {
  const trimmed = block.trim();
  if (!trimmed) return [];

  if (options.splitByBullets && isLikelyListBlock(trimmed, options)) {
    return [trimmed];
  }

  if (!options.splitByParagraphLength || trimmed.length <= options.paragraphMaxLength) {
    return [trimmed];
  }

  const sentences = trimmed.split(/(?<=[.!?])\s+(?=[^\s])/u);
  const parts: string[] = [];
  let current = "";
  const maxLength = options.paragraphMaxLength;
  const sentenceThreshold = options.sentenceSplitLength;

  sentences.forEach((sentence) => {
    const normalizedSentence = sentence.trim();
    if (!normalizedSentence) return;

    if (!current && normalizedSentence.length >= sentenceThreshold) {
      parts.push(normalizedSentence);
      return;
    }

    const candidate = current ? `${current} ${normalizedSentence}` : normalizedSentence;
    if (candidate.length > maxLength && current) {
      parts.push(current.trim());
      current = normalizedSentence;
    } else {
      current = candidate;
    }
  });

  if (current.trim()) {
    parts.push(current.trim());
  }

  if (parts.length === 0) {
    return chunkByLength(trimmed, options.paragraphMaxLength);
  }

  return parts.flatMap((part) => chunkByLength(part, options.paragraphMaxLength));
}

function chunkByLength(text: string, maxLength: number): string[] {
  if (text.length <= maxLength) {
    return [text.trim()];
  }

  const chunks: string[] = [];
  let remaining = text.trim();

  while (remaining.length > maxLength) {
    let splitIndex = remaining.lastIndexOf(" ", maxLength);
    if (splitIndex <= maxLength * 0.3) {
      splitIndex = maxLength;
    }
    chunks.push(remaining.slice(0, splitIndex).trim());
    remaining = remaining.slice(splitIndex).trimStart();
  }

  if (remaining.length) {
    chunks.push(remaining.trim());
  }

  return chunks.filter(Boolean);
}

function extractHeading(block: string, options: SectionParserOptions): { title?: string; body: string } {
  if (!options.splitByHeadings) return { body: block.trim() };

  const lines = block.split("\n");
  const firstLine = lines[0]?.trim() ?? "";

  if (isHeadingLine(firstLine)) {
    const rest = lines.slice(1).join("\n").trim();
    return {
      title: cleanHeading(firstLine),
      body: rest,
    };
  }

  return { body: block.trim() };
}

function isHeadingLine(line: string): boolean {
  if (!line) return false;
  if (LIST_BULLET_REGEX.test(line)) return false;

  const boldHeading = /^(\*\*|__)(.+)(\*\*|__)$/.test(line);
  if (boldHeading) return true;

  const endsWithColon = line.endsWith(":");
  if (endsWithColon && line.length > 3) return true;

  const sanitized = line.replace(/[^A-Za-zÇĞİÖŞÜ0-9\s:]/g, "");
  if (!sanitized.trim()) return false;

  const alphaChars = sanitized.replace(/[^A-Za-zÇĞİÖŞÜ]/g, "");
  if (alphaChars.length === 0) return false;

  const uppercaseChars = alphaChars.replace(/[^A-ZÇĞİÖŞÜ]/g, "");
  const uppercaseRatio = uppercaseChars.length / alphaChars.length;

  return uppercaseRatio >= 0.75;
}

function cleanHeading(line: string): string {
  return line
    .replace(/^(\*\*|__)/, "")
    .replace(/(\*\*|__)\s*$/, "")
    .replace(/:$/, "")
    .trim();
}

function formatSectionBody(body: string, options: SectionParserOptions): string {
  if (!body) return "";
  const lines = body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return "";

  if (isLikelyListBlock(lines.join("\n"), options)) {
    return normalizeList(lines);
  }

  return lines.join("\n");
}

function normalizeList(lines: string[]): string {
  const normalized: string[] = [];

  lines.forEach((line) => {
    if (LIST_BULLET_REGEX.test(line)) {
      normalized.push(`- ${line.replace(LIST_BULLET_REGEX, "").trim()}`);
    } else if (normalized.length > 0) {
      normalized[normalized.length - 1] = `${normalized[normalized.length - 1]} ${line}`;
    } else {
      normalized.push(line);
    }
  });

  return normalized.join("\n");
}

function isLikelyListBlock(block: string, options: SectionParserOptions): boolean {
  if (!options.splitByBullets) return false;
  const lines = block
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length <= 1) return false;

  const listLineCount = lines.filter((line) => LIST_BULLET_REGEX.test(line)).length;
  return listLineCount >= Math.max(2, Math.ceil(lines.length * 0.6));
}

let sectionCounter = 0;
function generateSectionId(): string {
  sectionCounter = (sectionCounter + 1) % 100000;
  const random = Math.random().toString(36).slice(2, 8);
  const timestamp = Date.now().toString(36);
  return `sec_${timestamp}_${sectionCounter.toString(36)}${random}`;
}

function applyRiskSegmentation(chunks: string[], options: SectionParserOptions): string[] {
  if (!options.riskItemSeparate && !options.aiSegmentationEnabled) {
    return chunks;
  }

  const result: string[] = [];
  chunks.forEach((chunk) => {
    const lines = chunk.split("\n");
    let buffer: string[] = [];

    const flushBuffer = () => {
      if (buffer.length) {
        const merged = buffer.join("\n").trim();
        if (merged) result.push(merged);
        buffer = [];
      }
    };

    lines.forEach((line) => {
      if (shouldIsolateLine(line, options)) {
        flushBuffer();
        const trimmed = line.trim();
        if (trimmed) result.push(trimmed);
      } else {
        buffer.push(line);
      }
    });

    flushBuffer();
  });

  return result.filter(Boolean);
}

function shouldIsolateLine(line: string, options: SectionParserOptions): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (options.splitByHeadings && isHeadingLine(trimmed)) {
    return false;
  }

  if (options.riskItemSeparate) {
    if (/^(risk|riski|tehlike|önlem|sorumlu|sorumluluk|denetim)/i.test(trimmed)) {
      return true;
    }
    if (/:\s*$/.test(trimmed) && trimmed.length <= 90) {
      return true;
    }
  }

  if (options.aiSegmentationEnabled) {
    const alpha = trimmed.replace(/[^A-Za-zÇĞİÖŞÜ]/g, "");
    if (alpha.length) {
      const uppercaseRatio = alpha.replace(/[^A-ZÇĞİÖŞÜ]/g, "").length / alpha.length;
      if (uppercaseRatio >= 0.65 && trimmed.length <= 140) {
        return true;
      }
    }
  }

  return false;
}

function deriveSectionTitle(content: string): string | undefined {
  const normalized = content.replace(/\s+/g, " ").trim();
  if (!normalized) return undefined;
  const firstSentence = normalized.split(/(?<=[.!?])\s+/)[0] ?? normalized;
  const candidate = firstSentence.slice(0, 120);
  if (candidate.length < 8) return undefined;
  return candidate.replace(/[:.]+$/, "");
}

function extractTitleFromContent(text: string): string | undefined {
  if (!text) return undefined;

  const candidateLine = text
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length >= 4);

  if (!candidateLine) return undefined;

  let candidate = candidateLine.slice(0, 160);
  const alphaCharacters = candidate.replace(/[^A-Za-zÇĞİÖŞÜ]/g, "");
  if (!alphaCharacters) return undefined;

  const uppercaseCount = alphaCharacters.replace(/[^A-ZÇĞİÖŞÜ]/g, "").length;
  const uppercaseRatio = uppercaseCount / alphaCharacters.length;
  const hasStrongSignal = uppercaseRatio >= 0.7 || candidate.endsWith(":");
  if (!hasStrongSignal) return undefined;

  const sentenceBoundary = candidate.indexOf(". ");
  if (sentenceBoundary > 0 && sentenceBoundary <= 100) {
    candidate = candidate.slice(0, sentenceBoundary);
  }

  candidate = candidate.replace(/:$/, "").trim();
  if (candidate.length < 4) return undefined;

  if (uppercaseRatio >= 0.7) {
    return candidate.toUpperCase();
  }

  return capitalizeTitle(candidate);
}

function extractTitleFromFilename(name: string): string | undefined {
  const base = name.replace(/\.[^.]+$/, "");
  if (!base) return undefined;
  const words = base.replace(/[\-_]+/g, " ").trim();
  return capitalizeTitle(words);
}

function capitalizeTitle(s: string): string {
  return s
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function parserOptionsFromInstructionSettings(
  settings: InstructionSettingsPayload
): SectionParserOptions {
  return {
    splitByBullets: settings.splitByBullets,
    splitByHeadings: settings.splitByHeadings,
    splitByParagraphLength: settings.splitByParagraphLength,
    paragraphMaxLength: settings.paragraphMaxLength,
    sentenceSplitLength: settings.sentenceSplitLength,
    riskItemSeparate: settings.riskItemSeparate,
    aiSegmentationEnabled: settings.aiSegmentationEnabled,
    aiTitleEnabled: settings.aiTitleEnabled,
  };
}

export function defaultSectionParserOptions(): SectionParserOptions {
  return { ...DEFAULT_SECTION_OPTIONS };
}
