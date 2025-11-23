import { describe, it, expect } from "vitest";
import { parseInstructionSections } from "@/lib/instruction-parser";

describe("Instruction Section Parser", () => {
  it("splits overly long paragraphs into multiple chunks", () => {
    const longParagraph = "GİRİŞ\n" + "A".repeat(420);
    const sections = parseInstructionSections(longParagraph);

    expect(sections.length).toBeGreaterThan(1);
    expect(sections[0].content.length).toBeLessThanOrEqual(320);
  });

  it("normalizes ordered and unordered lists", () => {
    const listText = `• İlk Adım
2. İkinci Adım
a) Üçüncü Adım`;

    const sections = parseInstructionSections(listText);
    expect(sections).toHaveLength(1);

    const lines = sections[0].content.split("\n");
    expect(lines.every((line) => line.startsWith("- "))).toBe(true);
    expect(lines.length).toBe(3);
  });

  it("detects headings written in uppercase or ending with colon", () => {
    const text = `AMAÇ:
Bu talimat yangın durumunda izlenecek adımları özetler.`;

    const [first] = parseInstructionSections(text);
    expect(first?.title).toBe("AMAÇ");
    expect(first?.content).toContain("yangın durumunda");
  });

  it("provides graceful fallback for noisy instructions", () => {
    const messy = "   ///   ??? ";
    const sections = parseInstructionSections(messy);
    expect(sections).toHaveLength(1);
    expect(sections[0].content).toBe("/// ???");
  });
});
