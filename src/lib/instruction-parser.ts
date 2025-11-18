import mammoth from "mammoth";
import * as XLSX from "xlsx";

// HTML sanitizasyonu için izin verilen etiketler
const ALLOWED_HTML_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'br', 'strong', 'em', 'u', 'i', 'b',
  'ul', 'ol', 'li',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'div', 'span', 'blockquote', 'pre', 'code'
];

// HTML sanitizasyon fonksiyonu
function sanitizeHtml(html: string): string {
  // Script ve style etiketlerini tamamen kaldır
  let sanitized = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  sanitized = sanitized.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  
  // Sadece izin verilen etiketleri koru - daha dikkatli yaklaşım
  const allowedTagsPattern = ALLOWED_HTML_TAGS.join('|');
  
  // İzin verilmeyen etiketleri kaldır ama içeriğini koru
  sanitized = sanitized.replace(new RegExp(`</(?!${allowedTagsPattern}\\b)[^>]*>`, 'gi'), '');
  sanitized = sanitized.replace(new RegExp(`<(?!/?(?:${allowedTagsPattern})\\b)[^>]*>`, 'gi'), '');
  
  // Style attribute'larını temizle
  sanitized = sanitized.replace(/\s+style="[^"]*"/gi, '');
  sanitized = sanitized.replace(/style="[^"]*"\s+/gi, ' ');
  
  // Potansiyel olarak tehlikeli attribute'ları temizle
  sanitized = sanitized.replace(/on\w+="[^"]*"/gi, ''); // onclick, onload vb.
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  // Boşlukları temizle - HTML etiketleri içindeki fazla boşlukları
  sanitized = sanitized.replace(/<\s+([^>]+)\s+>/g, '<$1>'); // Açılış etiketi içindeki fazla boşlukları
  sanitized = sanitized.replace(/<\s+([^>]+)>/g, '<$1>'); // Baştaki boşlukları
  sanitized = sanitized.replace(/<([^>]+)\s+>/g, '<$1>'); // Sondaki boşlukları
  
  return sanitized.trim();
}

export interface ParsedInstructionResult {
  htmlContent: string;
  plainText: string;
  suggestedTitle?: string;
  suggestedVersion?: string;
  suggestedEffectiveDate?: Date;
}

export interface ParseInstructionFileParams {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
}

/**
 * Dosyadan talimat içeriğini parse eder
 * Word, PDF ve Excel dosyalarını gerçekten işler
 * AI entegrasyonu için altyapı hazırdır
 */
export async function parseInstructionFile(
  params: ParseInstructionFileParams
): Promise<ParsedInstructionResult> {
  const { buffer, mimeType, originalName } = params;

  // Dosya türüne göre parse et
  switch (mimeType) {
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return parseWordDocument(buffer, originalName);
    case 'application/pdf':
      return parsePdfDocument(buffer, originalName);
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    case 'application/vnd.ms-excel':
      return parseExcelDocument(buffer, originalName);
    default:
      return fallbackParse(buffer, originalName);
  }
}

/**
 * Word dosyasını parse eder - mammoth kullanarak
 */
async function parseWordDocument(buffer: Buffer, originalName: string): Promise<ParsedInstructionResult> {
  try {
    const result = await mammoth.convertToHtml({ buffer });
    const html = result.value;
    const plainText = result.value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const title = extractTitleFromContent(plainText) || extractTitleFromFilename(originalName);
    
    return {
      htmlContent: sanitizeHtml(html),
      plainText,
      suggestedTitle: title
    };
  } catch (error) {
    console.error('Word dosyası parse hatası:', error);
    return fallbackParse(buffer, originalName);
  }
}

/**
 * PDF dosyasını parse eder - pdf-parse kullanarak geliştirilmiş versiyon
 */
async function parsePdfDocument(buffer: Buffer, originalName: string): Promise<ParsedInstructionResult> {
  try {
    // pdf-parse modülünü yükle
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse');
    
    // PDF'i parse et
    const result = await pdfParse(buffer, {
      // Gelişmiş parsing seçenekleri
      max: 0, // Tüm sayfaları işle
      version: 'default'
    });
    
    if (!result.text || result.text.trim().length === 0) {
      throw new Error('PDF içeriği boş veya okunamadı');
    }
    
    // Metni işle
    const rawText = result.text;
    
    // PDF metnini temizle - fazla boşlukları ve sayfa sonlarını düzenle
    const cleanedText = rawText
      .replace(/\r\n/g, '\n') // Windows satır sonlarını düzenle
      .replace(/\r/g, '\n') // Mac satır sonlarını düzenle
      .replace(/\n{3,}/g, '\n\n') // 3 veya daha fazla boş satırı 2'ye düşür
      .replace(/[ \t]+/g, ' ') // Fazla boşlukları tek boşluğa düşür
      .trim();
    
    // Başlığı çıkar
    const title = extractTitleFromContent(cleanedText) || extractTitleFromFilename(originalName);
    
    // HTML'e dönüştür - daha iyi formatlama
    const html = convertPdfTextToHtml(cleanedText);
    
    return {
      htmlContent: sanitizeHtml(html),
      plainText: cleanedText,
      suggestedTitle: title
    };
    
  } catch (error) {
    console.error('PDF dosyası parse hatası:', error);
    
    // Özel hata mesajları
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (errorMessage.includes('Invalid PDF')) {
      throw new Error('Geçersiz PDF formatı. Dosya bozuk olabilir.');
    } else if (errorMessage.includes('password')) {
      throw new Error('Şifre korumalı PDF dosyası. Şifresiz bir dosya kullanın.');
    } else if (errorMessage.includes('empty')) {
      throw new Error('PDF dosyası boş veya okunabilir içerik içermiyor.');
    }
    
    // Fallback'e dönme yerine hata fırlat
    throw new Error(`PDF dosyası işlenirken hata oluştu: ${errorMessage}`);
  }
}

/**
 * Excel dosyasını parse eder - xlsx kullanarak
 */
async function parseExcelDocument(buffer: Buffer, originalName: string): Promise<ParsedInstructionResult> {
  try {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    const json = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
    const rows = json as (string | number | null)[][];

    const plainLines = rows
      .map(row =>
        (row || [])
          .map(cell => (cell == null ? '' : String(cell)))
          .join(' | ')
      )
      .filter(line => line.trim().length > 0);

    const plainText = plainLines.join('\n');
    const html = createExcelHtml(rows);
    const title = extractTitleFromContent(plainText) || extractTitleFromFilename(originalName);

    return {
      htmlContent: sanitizeHtml(html),
      plainText,
      suggestedTitle: title
    };
  } catch (error) {
    console.error('Excel dosyası parse hatası:', error);
    return fallbackParse(buffer, originalName);
  }
}

/**
 * Excel verisini HTML tablosuna çevirir
 */
function createExcelHtml(rows: (string | number | null)[][]): string {
  if (!rows.length) return '<p>Boş Excel dosyası</p>';

  const maxCols = Math.max(...rows.map(row => row.length));
  
  return `
    <div class="excel-table-container">
      <table class="excel-table" border="1" cellpadding="8" cellspacing="0">
        <tbody>
          ${rows
            .map(
              row => `
            <tr>
              ${Array.from({ length: maxCols }, (_, i) => {
                const cell = row[i];
                const content = cell == null ? '' : String(cell);
                return `<td>${content}</td>`;
              }).join('')}
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

/**
 * Basit metni HTML paragraflarına çevirir
 */
function simpleParagraphize(text: string): string {
  const trimmed = text.trim();
 if (!trimmed) return '';
  
  return trimmed
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => `<p>${line}</p>`)
    .join('\n');
}

/**
 * PDF metnini daha iyi HTML'e dönüştürür
 */
function convertPdfTextToHtml(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  
  // Paragrafları ayırmak için çift satır sonlarını kullan
  const paragraphs = trimmed
    .split(/\n{2,}/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean);
  
  // Uzun satırları paragraflara böl (80+ karakter)
  const processedParagraphs = paragraphs.map(paragraph => {
    // Eğer paragraf çok uzunsa ve satır sonları yoksa, noktalara göre böl
    if (paragraph.length > 200 && !paragraph.includes('\n')) {
      return paragraph
        .split(/(?<=[.!?])\s+/)
        .map(sentence => sentence.trim())
        .filter(Boolean)
        .map(sentence => `<p>${sentence}</p>`)
        .join('\n');
    }
    
    // Normal paragraf
    return `<p>${paragraph.replace(/\n/g, ' ')}</p>`;
  });
  
  // Başlık adayı varsa ayıkla (ilk paragraf kısa ve büyük harflerle başlıyorsa)
  if (processedParagraphs.length > 1) {
    const firstParagraph = paragraphs[0];
    if (firstParagraph.length < 100 && /^[A-ZÇĞİÖŞÜ]/.test(firstParagraph)) {
      // İlk paragrafı başlık yap
      processedParagraphs[0] = `<h3>${firstParagraph}</h3>`;
    }
  }
  
  return processedParagraphs.join('\n');
}

/**
 * Fallback parse - dosya türü tanınmazsa
 */
function fallbackParse(buffer: Buffer, originalName: string): ParsedInstructionResult {
  const plainText = buffer.toString('utf-8');
  const title = extractTitleFromContent(plainText) || extractTitleFromFilename(originalName);
  
  return {
    htmlContent: sanitizeHtml(simpleParagraphize(plainText)),
    plainText,
    suggestedTitle: title
  };
}

/**
 * Dosya adından başlık çıkarır
 */
function extractTitleFromFilename(filename: string): string {
  return filename
    .replace(/\.[^/.]+$/, '') // Uzantıyı kaldır
    .replace(/[-_]/g, ' ') // Tire ve alt çizgileri boşluk yap
    .replace(/\b\w/g, l => l.toUpperCase()) // Baş harfleri büyük yap
    .trim();
}

/**
 * İçerikten başlık çıkarır
 */
function extractTitleFromContent(content: string): string | undefined {
  // İlk satırı başlık olarak al
  const firstLine = content.split('\n')[0]?.trim();
  
  // Eğer ilk satır çok kısa değilse başlık olarak kullan
  if (firstLine && firstLine.length > 5 && firstLine.length < 100) {
    return firstLine;
  }
  
  return undefined;
}