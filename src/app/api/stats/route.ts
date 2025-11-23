import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tenantId = searchParams.get("tenantId")
    if (!tenantId) {
      return NextResponse.json({ error: "tenantId gereklidir" }, { status: 400 })
    }

    const [totalInstructions, totalReads] = await Promise.all([
      prisma.instruction.count({ where: { tenantId, status: "PUBLISHED" } }),
      prisma.readLog.count({ where: { instruction: { tenantId } } }),
    ])

    const employeeCount = await prisma.employee.count({ where: { tenantId } })
    const pendingReads = Math.max(0, employeeCount * totalInstructions - totalReads)

    const now = new Date()
    const start = new Date(now)
    start.setDate(now.getDate() - 6)
    start.setHours(0, 0, 0, 0)

    const recentReadLogs = await prisma.readLog.findMany({
      where: { instruction: { tenantId }, readAt: { gte: start } },
      orderBy: { readAt: "asc" },
      select: { id: true, readAt: true },
    })

    const buckets: Record<string, number> = {}
    for (let i = 0; i < 7; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const key = d.toISOString().slice(0, 10)
      buckets[key] = 0
    }
    recentReadLogs.forEach((log) => {
      const key = log.readAt.toISOString().slice(0, 10)
      if (key in buckets) buckets[key]++
    })
    const recentReads = Object.keys(buckets).map((date) => ({ date, count: buckets[date] }))

    const recentLogs = await prisma.readLog.findMany({
      where: { instruction: { tenantId } },
      orderBy: { readAt: "desc" },
      take: 5,
      include: {
        instruction: { select: { id: true, title: true, code: true } },
        user: { select: { id: true, name: true, email: true } },
        employee: { select: { id: true, fullName: true, department: { select: { name: true } } } },
      },
    })

    return NextResponse.json({
      totalInstructions,
      totalReads,
      pendingReads,
      recentReads,
      recentLogs: recentLogs.map((l) => ({
        id: l.id,
        readAt: l.readAt.toISOString(),
        instruction: l.instruction,
        user: l.user,
        employee: l.employee,
      })),
    })
  } catch (error) {
    console.error("Stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

