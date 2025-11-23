// src/lib/instruction/types.ts

/**
 * Represents a single renderable block of content within a section.
 * This is the atomic unit of the instruction body.
 */
export interface ContentBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'list' | 'image' | 'table' | 'warning';
  data: {
    // For heading
    level?: 2 | 3 | 4 | 5 | 6; 
    // For paragraph, heading, warning
    text?: string;
    // For list
    items?: string[];
    // For image
    src?: string;
    alt?: string;
    caption?: string;
  };
}

/**
 * Represents a logical section of an instruction, typically started by a major heading.
 * Contains a title and an array of content blocks.
 */
export interface Section {
  id: string;
  order: number;
  title: string;
  contentBlocks: ContentBlock[];
}

/**
 * The main data structure for a fully parsed and ready-to-render instruction.
 */
export interface ParsedInstruction {
  id: string;
  code: string;
  title: string;
  sections: Section[];
  version: string;
  updatedAt: string;
  departments: string[];
}
