import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

const THEME_VALUES = new Set(["light", "dark", "system"]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findFirst();

    if (!user) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 });
    }

    return NextResponse.json({ themePreference: user.themePreference ?? "system" });
  } catch (error) {
    console.error("Preferences fetch error:", error);
    return NextResponse.json({ error: "Tercih alınamadı" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const userId = typeof body.userId === "string" ? body.userId : undefined;
    const themePreference =
      typeof body.themePreference === "string" && THEME_VALUES.has(body.themePreference)
        ? body.themePreference
        : "system";

    if (!userId) {
      return NextResponse.json({ error: "userId zorunludur" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { themePreference },
      select: { themePreference: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Preferences update error:", error);
    return NextResponse.json({ error: "Tercih kaydedilemedi" }, { status: 500 });
  }
}
