// src/lib/instruction/parser.ts
import { sanitizeInstructionHtml } from "./sanitizer";
import type { Section, ContentBlock } from "./types";

/**
 * Parses a raw HTML string into a structured array of Sections and ContentBlocks.
 * This parser prioritizes splitting the document by heading tags (h1-h3).
 * @param rawHtml The raw HTML input from the database.
 * @returns An array of structured Section objects.
 */
export function parseHtmlToSections(rawHtml: string): Section[] {
  // Can't run in a non-browser environment
  if (typeof window === 'undefined') return [];

  const cleanHtml = sanitizeInstructionHtml(rawHtml);
  if (!cleanHtml) return [];
  
  const parser = new DOMParser();
  const doc = parser.parseFromString(cleanHtml, "text/html");
  const sections: Section[] = [];
  let sectionIdCounter = 0;
  let blockIdCounter = 0;

  const mainHeadings = Array.from(doc.body.querySelectorAll('h1, h2, h3'));

  if (mainHeadings.length === 0) {
    // No headings, treat as a single section
    const contentBlocks = generateBlocksFromNodes(Array.from(doc.body.children), () => `block-${++blockIdCounter}`);
    if (contentBlocks.length > 0) {
      sections.push({
        id: `section-1`,
        order: 1,
        title: "Genel Bakış",
        contentBlocks,
      });
    }
  } else {
    // Split content by headings
    let currentSectionNodes: Element[] = [];
    mainHeadings.forEach((heading, index) => {
      // Create a section from the nodes before this heading
    if (index === 0) {
      const bodyChildren = Array.from(doc.body.children);
      const beforeIndex = bodyChildren.indexOf(heading);
      if (beforeIndex > 0) {
        const contentBefore = bodyChildren.slice(0, beforeIndex);
        const blocks = generateBlocksFromNodes(contentBefore, () => `block-${++blockIdCounter}`);
        if (blocks.length > 0) {
          sections.push({
            id: `section-${++sectionIdCounter}`,
            order: sectionIdCounter,
            title: "Giriş",
            contentBlocks: blocks
          });
        }
      }
    }
      
      const title = heading.textContent?.trim() || `Bölüm ${index + 1}`;
      let contentNodes: Element[] = [];
      let nextEl = heading.nextElementSibling;
      while (nextEl && !['h1', 'h2', 'h3'].includes(nextEl.tagName.toLowerCase())) {
        contentNodes.push(nextEl);
        nextEl = nextEl.nextElementSibling;
      }

      const contentBlocks = generateBlocksFromNodes(contentNodes, () => `block-${++blockIdCounter}`);
      
      // Add heading as the first block of the section
      const headingBlock: ContentBlock = {
        id: `block-${++blockIdCounter}`,
        type: 'heading',
        data: { level: parseInt(heading.tagName.substring(1)) as 2 | 3 | 4, text: title }
      };

      sections.push({
        id: `section-${++sectionIdCounter}`,
        order: sectionIdCounter,
        title: title,
        contentBlocks: [headingBlock, ...contentBlocks],
      });
    });
  }

  return sections.filter(s => s.contentBlocks.length > 0);
}

function generateBlocksFromNodes(nodes: Element[], getBlockId: () => string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  nodes.forEach(el => {
    const block = elementToContentBlock(el, getBlockId);
    if (block) blocks.push(block);
  });
  return blocks;
}

function elementToContentBlock(el: Element, getBlockId: () => string): ContentBlock | null {
  const tagName = el.tagName.toLowerCase();
  const textContent = el.textContent?.trim();

  switch (tagName) {
    case 'p':
      if (textContent) return { id: getBlockId(), type: 'paragraph', data: { text: textContent } };
      break;
    case 'ul':
    case 'ol':
      const items = Array.from(el.querySelectorAll('li'))
        .map(li => li.textContent?.trim())
        .filter((item): item is string => !!item);
      if (items.length > 0) return { id: getBlockId(), type: 'list', data: { items } };
      break;
    case 'img':
      const src = el.getAttribute('src');
      if (src) return { id: getBlockId(), type: 'image', data: { src, alt: el.getAttribute('alt') || '', caption: el.nextElementSibling?.tagName === 'FIGCAPTION' ? el.nextElementSibling.textContent?.trim() : '' } };
      break;
    case 'table':
      return { id: getBlockId(), type: 'table', data: { text: el.outerHTML } }; // Keep raw table HTML
    case 'h4':
    case 'h5':
    case 'h6':
      if (textContent) return { id: getBlockId(), type: 'heading', data: { level: parseInt(tagName.substring(1)) as 4 | 5 | 6, text: textContent } };
      break;
    // Add other block types here (e.g., blockquote, pre)
  }
  return null;
}
