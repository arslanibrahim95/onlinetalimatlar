export async function ocrPdfViaOcrSpace(buffer: Buffer, language: string = 'tur'): Promise<string | null> {
  try {
    const apiKey = process.env.OCR_SPACE_API_KEY;
    if (!apiKey) return null;
    const base64 = buffer.toString('base64');
    const formData = new URLSearchParams();
    formData.append('apikey', apiKey);
    formData.append('base64Image', `data:application/pdf;base64,${base64}`);
    formData.append('isOverlayRequired', 'false');
    formData.append('scale', 'true');
    formData.append('language', language);
    const res = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString()
    });
    if (!res.ok) return null;
    const data = await res.json();
    const parsed = data?.ParsedResults?.[0]?.ParsedText as string | undefined;
    return parsed ? parsed.trim() : null;
  } catch {
    return null;
  }
}