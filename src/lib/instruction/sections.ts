import type { Prisma } from "@prisma/client";

export type SectionLike = Array<{
  order?: number;
  title?: string | null;
  content: string;
}>;

export function mapSectionsForCreate(
  sections: SectionLike
): Prisma.InstructionSectionCreateWithoutInstructionInput[] {
  return sections
    .filter((section) => !!section.content?.trim())
    .map((section, index) => ({
      order: section.order ?? index + 1,
      title: section.title?.trim() || null,
      content: section.content,
    }));
}
