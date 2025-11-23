import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import type { FeedbackCategory } from "@prisma/client"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const instructionId = searchParams.get("instructionId")
    if (!instructionId) {
      return NextResponse.json({ error: "instructionId gereklidir" }, { status: 400 })
    }

    const feedbacks = await prisma.instructionFeedback.findMany({
      where: { instructionId },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json(feedbacks)
  } catch (error) {
    console.error("Feedback fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const instructionId = typeof body.instructionId === "string" ? body.instructionId.trim() : ""
    const message = typeof body.message === "string" ? body.message.trim() : ""
    const categoryInput = typeof body.category === "string" ? body.category.trim().toUpperCase() : ""
    const instructionVersion = typeof body.instructionVersion === "number" ? body.instructionVersion : undefined

    const allowed: FeedbackCategory[] = [
      "UNCLEAR",
      "INACCURATE",
      "SAFETY_HAZARD",
      "OTHER",
    ] as unknown as FeedbackCategory[]

    if (!instructionId || !message || !categoryInput || !allowed.includes(categoryInput as FeedbackCategory)) {
      return NextResponse.json({ error: "Geçersiz giriş" }, { status: 400 })
    }

    const sessionCookie = request.cookies.get("session")
    let userId: string | undefined
    if (sessionCookie) {
      try {
        const sessionData = JSON.parse(sessionCookie.value)
        userId = sessionData.userId
      } catch {}
    }

    if (!userId) {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
    }

    const created = await prisma.instructionFeedback.create({
      data: {
        instructionId,
        userId,
        message,
        category: categoryInput as FeedbackCategory,
        instructionVersion,
      },
    })

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error("Feedback create error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

