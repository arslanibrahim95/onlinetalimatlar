export interface OztekResponse {
  success: boolean;
  code: string | null;
  description: string;
  recipientCount: number | null;
  cost: number | null;
  raw: string;
}

export interface OztekPushReport {
  systemId: string;
  result: number;
  resultText: string;
  resultDate: Date;
  phone: string;
  raw: string;
}

export function parseOztekResponse(raw: string): OztekResponse {
  const normalized = raw.trim();
  const parts = normalized.split(":");
  const [statusCode] = parts;

  if (!statusCode) {
    return {
      success: false,
      code: null,
      description: "Boş yanıt alındı",
      recipientCount: null,
      cost: null,
      raw,
    };
  }

  if (statusCode === "1") {
    const [, code, description, count, cost] = parts;
    return {
      success: true,
      code: code ?? null,
      description: description ?? "Gönderildi",
      recipientCount: parseNullableNumber(count),
      cost: parseNullableFloat(cost),
      raw,
    };
  }

  return {
    success: false,
    code: statusCode,
    description: parts.slice(1).join(":") || "OZTEK hatası",
    recipientCount: null,
    cost: null,
    raw,
  };
}

export function parseOztekPushPayload(xml: string): OztekPushReport {
  const payload = xml.trim();
  const get = (tag: string) => {
    const match = payload.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, "i"));
    return match?.[1]?.trim() ?? "";
  };

  const systemId = get("sistemid");
  const result = Number(get("sonuc")) || 0;
  const resultText = get("sonucaciklama") || "";
  const resultDateRaw = get("sonuctarih") || new Date().toISOString();
  const phone = get("ekbilgi") || "";

  if (!systemId || !resultText) {
    throw new Error("Invalid OZTEK push payload");
  }

  return {
    systemId,
    result,
    resultText,
    resultDate: new Date(resultDateRaw.replace(/-/g, "/")),
    phone,
    raw: xml,
  };
}

function parseNullableNumber(value?: string): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseNullableFloat(value?: string): number | null {
  if (!value) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}
