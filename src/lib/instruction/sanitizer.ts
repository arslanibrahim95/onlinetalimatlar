// src/lib/instruction/sanitizer.ts
// For a production app, use a robust library like DOMPurify.

/**
 * Basic sanitization for HTML content coming from DOCX/PDF.
 * @param dirtyHtml The raw HTML string.
 * @returns A cleaner HTML string.
 */
export function sanitizeInstructionHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return '';

  // This is a simplified version. A real-world scenario would need
  // a more robust, allowlist-based sanitizer like DOMPurify
  // to prevent XSS attacks.
  const cleaned = dirtyHtml
    // Remove script and style tags completely
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    // Remove inline style attributes
    .replace(/\sstyle=(".*?"|'.*?'|[^\s>]+)/gi, '')
    // Remove all attributes starting with "on" (e.g., onclick, onmouseover)
    .replace(/\s(on\w+)=(".*?"|'.*?'|[^\s>]+)/gi, '')
    // Remove javascript: urls
    .replace(/javascript:/gi, '')
    // Remove Word-specific XML tags
    .replace(/<o:p>.*?<\/o:p>/g, '')
    .replace(/<\/?\w+:[^>]*>/g, '')
    // Normalize whitespace
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    // Remove leftover double spaces before closing brackets (e.g., <p  >)
    .replace(/<([a-z0-9]+)\s+>/gi, '<$1>')
    .trim();

  return cleaned;
}
