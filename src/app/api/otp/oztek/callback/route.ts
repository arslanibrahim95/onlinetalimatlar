import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { parseOztekPushPayload } from "@/lib/otp/oztek-parser";
import { createLogger } from "@/lib/logger";

const logger = createLogger("OZTEK_PUSH");

async function extractPayload(request: NextRequest): Promise<string | null> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const text = await request.text();
    const params = new URLSearchParams(text);
    return params.get("data");
  }

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const value = form.get("data");
    return typeof value === "string" ? value : null;
  }

  const raw = await request.text();
  if (!raw) return null;
  return raw.startsWith("data=") ? raw.slice(5) : raw;
}

export async function POST(request: NextRequest) {
  try {
    const payload = await extractPayload(request);
    if (!payload) {
      return NextResponse.json({ message: "data field is required" }, { status: 400 });
    }

    let parsed;
    try {
      parsed = parseOztekPushPayload(payload);
    } catch (error) {
      return NextResponse.json({ message: 'Invalid OZTEK payload' }, { status: 400 });
    }
    logger.info("Received OZTEK push", parsed);

    await prisma.smsDeliveryReport.create({
      data: {
        systemId: parsed.systemId,
        result: parsed.result,
        resultText: parsed.resultText,
        resultDate: parsed.resultDate,
        phone: parsed.phone,
        rawPayload: parsed.raw,
      },
    });

    // read log güncelle
    if (parsed.systemId) {
      const status = mapStatus(parsed.result, parsed.resultText);
      await prisma.readLog.updateMany({
        where: { smsCode: parsed.systemId },
        data: {
          smsStatus: status.state,
          smsStatusUpdated: new Date(),
          otpVerified: status.state === "delivered" ? true : undefined,
          verifiedAt: status.state === "delivered" ? new Date() : undefined,
        },
      });
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("OZTEK callback error", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

function mapStatus(result: number, description: string): { state: string } {
  if (result === 1) return { state: "delivered" };
  if (result === 2) return { state: "failed" };

  const text = description.toLowerCase();
  if (text.includes("zamanı geldiğinde")) return { state: "scheduled" };
  if (text.includes("kullanım dışı")) return { state: "unreachable" };

  return { state: description || "unknown" };
}
