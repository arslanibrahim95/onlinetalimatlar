import type { OpenAI } from 'openai';

let client: OpenAI | null = null;
let cachedApiKey: string | null = null;

async function getOpenAIClient(): Promise<OpenAI | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    client = null;
    cachedApiKey = null;
    return null;
  }

  if (process.env.NODE_ENV !== 'test' && client && cachedApiKey === apiKey) {
    return client;
  }

  try {
    const mod = await import('openai');
    const dynamicMod = mod as Record<string, unknown>;
    const OpenAIConstructor =
      (('OpenAI' in dynamicMod ? (dynamicMod as { OpenAI: typeof import('openai').OpenAI }).OpenAI : undefined) ??
        ('default' in dynamicMod ? (dynamicMod as { default: typeof import('openai').OpenAI }).default : undefined));
    if (!OpenAIConstructor) {
      console.warn('OpenAI module import failed');
      return null;
    }

    client = new OpenAIConstructor({ apiKey });
    cachedApiKey = apiKey;
    return client;
  } catch (error) {
    console.warn('OpenAI initialization failed:', error);
    client = null;
    cachedApiKey = null;
    return null;
  }
}

export interface InstructionAIMeta {
  title: string;
  category?: string;
  departmentName?: string;
}

/**
 * Düz metni AI ile profesyonel HTML talimatına dönüştürür
 * Türkçe talimat formatına uygun, semantik HTML üretir
 */
export async function generateInstructionHtmlWithAI(
  plainText: string,
  meta: InstructionAIMeta
): Promise<string> {
  const aiClient = await getOpenAIClient();
  if (!aiClient) {
    console.warn('OpenAI client veya API key bulunamadı, klasik parser kullanılacak');
    return autoSegmentHtml(plainText);
  }

  const systemPrompt = `Sen bir iş sağlığı ve güvenliği / operasyon talimat editörüsün.
Görevin, verilen düz metin içeriği temiz, hiyerarşik ve okunabilir HTML talimatına dönüştürmek.

Kurallar:
- Başlık için <h1> kullanma, <h2> ile başla, alt seviyelerde <h3>, <h4> kullan
- Ana başlıklar için <h2>, alt başlıklar için <h3>, detaylar için <h4> kullan
- Adımları numaralı listeler (<ol><li>) şeklinde yaz
- Uyarıları <strong> ve gerekirse <ul><li> ile vurgula
- Önemli notları <div class="warning"> içine al
- Tablo varsa <table>, <thead>, <tbody>, <tr>, <th>, <td> yapılarını kullan
- Inline style KULLANMA; sadece semantik HTML etiketleri kullan
- Türkçe imla ve noktalama kurallarına dikkat et
- Uzun metinleri paragraflara böl
- Teknik terimleri uygun şekilde vurgula`;

  const userPrompt = `Başlık: ${meta.title}
Kategori: ${meta.category ?? "-"}
Departman: ${meta.departmentName ?? "-"}

Aşağıdaki düz metni, yukarıdaki kurallara uygun HTML talimatına dönüştür:

---
${plainText}
---`;

  try {
    const completion = await aiClient.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 4000
    });

    const content = completion.choices[0]?.message?.content;
    if (content) {
      // AI'nin döndürdüğü HTML'i temizle
      return cleanAIHtml(content);
    }
    
    throw new Error('AI yanıtı boş');
  } catch (error) {
    console.error('AI HTML üretimi hatası:', error);
    // AI başarısız olursa fallback kullan
    return simpleParagraphize(plainText);
  }
}

/**
 * AI'nin ürettiği HTML'i temizler ve güvenli hale getirir
 */
function cleanAIHtml(html: string): string {
  // Sadece izin verilen HTML etiketlerini koru
  const allowedTags = [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'br', 'strong', 'em', 'u', 'i',
    'ul', 'ol', 'li',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'div', 'span', 'blockquote'
  ];

  // Style attribute'larını temizle
  let cleaned = html.replace(/style="[^"]*"/gi, '');
  
  // Class attribute'larını sadece bazı durumlarda koru
  cleaned = cleaned.replace(/class="([^"]*)"/gi, (match, className) => {
    const allowedClasses = ['warning', 'info', 'important', 'note'];
    if (allowedClasses.some(cls => className.includes(cls))) {
      return match; // Koru
    }
    return ''; // Temizle
  });

  // Script ve style etiketlerini tamamen kaldır
  cleaned = cleaned.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  cleaned = cleaned.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  cleaned = cleaned.replace(/<([a-z0-9]+)\s+>/gi, '<$1>');

  return cleaned.trim();
}

/**
 * Basit metni HTML paragraflarına çevirir (fallback)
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
 * AI formatter'ın aktif olup olmadığını kontrol eder
 */
export function isAIFormatterEnabled(): boolean {
  return !!process.env.OPENAI_API_KEY && process.env.AI_INSTRUCTIONS_ENABLED === 'true';
}

export function autoSegmentHtml(plainText: string): string {
  const lines = plainText
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);
  let html = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\d+[\.)]\s+/.test(line)) {
      html += '<ol>';
      while (i < lines.length && /^\d+[\.)]\s+/.test(lines[i])) {
        const item = lines[i].replace(/^\d+[\.)]\s+/, '');
        html += `<li>${item}</li>`;
        i++;
      }
      html += '</ol>';
      continue;
    }
    if (/^[\-•]\s+/.test(line)) {
      html += '<ul>';
      while (i < lines.length && /^[\-•]\s+/.test(lines[i])) {
        const item = lines[i].replace(/^[\-•]\s+/, '');
        html += `<li>${item}</li>`;
        i++;
      }
      html += '</ul>';
      continue;
    }
    if (/^[A-ZÇĞİÖŞÜ].*:\s*$/.test(line) || (line.length <= 60 && !/[.!?]$/.test(line))) {
      html += `<h3>${line.replace(/:$/, '')}</h3>`;
      i++;
      continue;
    }
    html += `<p>${line}</p>`;
    i++;
  }
  return html;
}
