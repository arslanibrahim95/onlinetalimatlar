"use server";

import { parseOztekResponse } from "./oztek-parser";
import { createLogger } from "../logger";

export interface OztekOneToManyOptions {
  language?: "Normal" | "Turkce";
  sendAt?: Date;
  expireAt?: Date;
  origin?: string;
}

export interface OztekManyToManyPayload {
  tel: string;
  mesaj: string;
  language?: "Normal" | "Turkce";
  sendAt?: Date;
  expireAt?: Date;
}

interface OztekEnvironment {
  userId: string;
  username: string;
  password: string;
  origin: string;
  singleUrl: string;
  bulkUrl: string;
  statusUrl: string;
  cancelUrl: string;
}

interface RequestOptions {
  url: string;
  payload: string;
}

const MESSAGE_LIMIT = 918;
const MAX_RETRY = 3;
const REQUEST_TIMEOUT_MS = 5_000;

export class OztekSmsService {
  private readonly env: OztekEnvironment;
  private readonly logger = createLogger("OZTEK_SMS");

  constructor(overrides?: Partial<OztekEnvironment>) {
    this.env = resolveEnvironment(overrides);
    validateEnvironment(this.env);
  }

  /**
   * 1-N gönderim: aynı mesajı birden fazla alıcıya gönderir.
   * @param message Gönderilecek SMS içeriği
   * @param numbers 10 haneli GSM numaraları listesi
   * @param options Dil, zamanlama, origin gibi ek ozellikler
   * @returns OZTEK servisinden ham yanıt bilgisi
   */
  async sendSingleMessage(message: string, numbers: string[], options?: OztekOneToManyOptions) {
    validateMessage(message);
    const formattedNumbers = numbers.map(validatePhoneNumber);
    const xml = buildOneToManyXml({
      env: this.env,
      message,
      numbers: formattedNumbers,
      options,
    });
    this.logger.info("queueing-single-message", { numbers: formattedNumbers.length });
    return this.execute({ url: this.env.singleUrl, payload: xml });
  }

  /**
   * N-N gönderim: her alıcıya farklı mesajlar gönderir.
   * @param payloads Numara + mesaj eşleştirmeleri
   * @returns OZTEK servis yanıtı
   */
  async sendBulkMessages(payloads: OztekManyToManyPayload[]) {
    if (!payloads.length) {
      throw new Error("payloads cannot be empty");
    }
    payloads.forEach((payload) => {
      validateMessage(payload.mesaj);
      validatePhoneNumber(payload.tel);
      if (payload.language && !isValidLanguage(payload.language)) {
        throw new Error("language must be Normal or Turkce");
      }
    });
    const xml = buildManyToManyXml({ env: this.env, payloads });
    return this.execute({ url: this.env.bulkUrl, payload: xml });
  }

  /**
   * OZTEK özel kodu üzerinden gönderim durumunu sorgular.
   */
  async getStatus(ozelKod: string) {
    if (!ozelKod) throw new Error("ozelKod is required");
    const xml = `<sms><kno>${this.env.userId}</kno><kulad>${this.env.username}</kulad><sifre>${this.env.password}</sifre><ozelkod>${ozelKod}</ozelkod></sms>`;
    return this.execute({ url: this.env.statusUrl, payload: xml });
  }

  /**
   * OZTEK özel kodu ile bekleyen gönderimi iptal eder.
   */
  async cancelMessage(ozelKod: string) {
    if (!ozelKod) throw new Error("ozelKod is required");
    const xml = `<sms><kno>${this.env.userId}</kno><kulad>${this.env.username}</kulad><sifre>${this.env.password}</sifre><ozelkod>${ozelKod}</ozelkod></sms>`;
    return this.execute({ url: this.env.cancelUrl, payload: xml });
  }

  private async execute({ url, payload }: RequestOptions) {
    const body = new URLSearchParams({ data: payload }).toString();
    let attempt = 0;
    let lastError: Error | undefined;

    while (attempt < MAX_RETRY) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
          signal: controller.signal,
        });
        clearTimeout(timeout);
        const raw = await response.text();
        const parsed = parseOztekResponse(raw);
        this.logger.info("oztek-response", { success: parsed.success, code: parsed.code });
        return parsed;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        this.logger.error("oztek-request-failed", lastError);
        attempt += 1;
        if (attempt >= MAX_RETRY) break;
        await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 100));
      }
    }

    throw lastError ?? new Error("Failed to call OZTEK SMS API");
  }
}

function resolveEnvironment(overrides?: Partial<OztekEnvironment>): OztekEnvironment {
  return {
    userId: overrides?.userId ?? process.env.OZTEK_USER_ID ?? "",
    username: overrides?.username ?? process.env.OZTEK_USERNAME ?? "",
    password: overrides?.password ?? process.env.OZTEK_PASSWORD ?? "",
    origin: overrides?.origin ?? process.env.OZTEK_ORIGIN ?? "",
    singleUrl:
      overrides?.singleUrl ??
      process.env.OZTEK_SMS_1N_URL ??
      "http://www.ozteksms.com/panel/smsgonder1Npost.php",
    bulkUrl:
      overrides?.bulkUrl ??
      process.env.OZTEK_SMS_NN_URL ??
      "http://www.ozteksms.com/panel/smsgonderNNpost.php",
    statusUrl:
      overrides?.statusUrl ??
      process.env.OZTEK_SMS_STATUS_URL ??
      "http://www.ozteksms.com/panel/smstakippost.php",
    cancelUrl:
      overrides?.cancelUrl ??
      process.env.OZTEK_SMS_CANCEL_URL ??
      "http://www.ozteksms.com/panel/smsiptalpost.php",
  };
}

function validateEnvironment(env: OztekEnvironment) {
  const missing: string[] = [];
  if (!env.userId) missing.push("OZTEK_USER_ID");
  if (!env.username) missing.push("OZTEK_USERNAME");
  if (!env.password) missing.push("OZTEK_PASSWORD");
  if (!env.origin) missing.push("OZTEK_ORIGIN");
  if (missing.length) {
    throw new Error(`Missing OZTEK env vars: ${missing.join(", ")}`);
  }
  if (env.origin.length < 3 || env.origin.length > 11) {
    throw new Error("OZTEK_ORIGIN must be between 3 and 11 chars");
  }
  if (/[^A-Za-z0-9]/.test(env.origin)) {
    throw new Error("OZTEK_ORIGIN cannot contain special characters");
  }
}

function validateMessage(message: string) {
  if (!message?.trim()) throw new Error("Message cannot be empty");
  if (message.length > MESSAGE_LIMIT) {
    throw new Error(`Message cannot exceed ${MESSAGE_LIMIT} characters`);
  }
}

function validatePhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 10) {
    throw new Error("Phone number must contain exactly 10 digits");
  }
  if (!/^5[0-5]/.test(digits)) {
    throw new Error("Phone number must start between 50-55 range");
  }
  return digits;
}

function isValidLanguage(value: string): value is "Normal" | "Turkce" {
  return value === "Normal" || value === "Turkce";
}

function formatDate(value: Date | undefined): string {
  if (!value) return "";
  const yyyy = value.getFullYear();
  const mm = String(value.getMonth() + 1).padStart(2, "0");
  const dd = String(value.getDate()).padStart(2, "0");
  const hh = String(value.getHours()).padStart(2, "0");
  const mi = String(value.getMinutes()).padStart(2, "0");
  const ss = String(value.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const __oztekInternals = {
  buildOneToManyXml,
  buildManyToManyXml,
  validatePhoneNumber,
};

function buildOneToManyXml(params: {
  env: OztekEnvironment;
  message: string;
  numbers: string[];
  options?: OztekOneToManyOptions;
}): string {
  const { env, message, numbers, options } = params;
  return (
    "<sms>" +
    `<kno>${env.userId}</kno>` +
    `<kulad>${env.username}</kulad>` +
    `<sifre>${env.password}</sifre>` +
    `<tur>${options?.language ?? "Turkce"}</tur>` +
    `<gonderen>${options?.origin ?? env.origin}</gonderen>` +
    `<mesaj>${escapeXml(message)}</mesaj>` +
    `<numaralar>${numbers.join(",")}</numaralar>` +
    (options?.sendAt ? `<zaman>${formatDate(options.sendAt)}</zaman>` : "") +
    (options?.expireAt ? `<zamanasimi>${formatDate(options.expireAt)}</zamanasimi>` : "") +
    "</sms>"
  );
}

function buildManyToManyXml(params: {
  env: OztekEnvironment;
  payloads: OztekManyToManyPayload[];
}): string {
  const { env, payloads } = params;
  const telmesajlar = payloads
    .map((payload) => {
      return (
        "<telmesaj>" +
        `<tel>${validatePhoneNumber(payload.tel)}</tel>` +
        `<mesaj>${escapeXml(payload.mesaj)}</mesaj>` +
        `<tur>${payload.language ?? "Turkce"}</tur>` +
        (payload.sendAt ? `<zaman>${formatDate(payload.sendAt)}</zaman>` : "") +
        (payload.expireAt ? `<zamanasimi>${formatDate(payload.expireAt)}</zamanasimi>` : "") +
        "</telmesaj>"
      );
    })
    .join("");

  return (
    "<sms>" +
    `<kno>${env.userId}</kno>` +
    `<kulad>${env.username}</kulad>` +
    `<sifre>${env.password}</sifre>` +
    `<gonderen>${env.origin}</gonderen>` +
    "<telmesajlar>" +
    telmesajlar +
    "</telmesajlar>" +
    "</sms>"
  );
}
