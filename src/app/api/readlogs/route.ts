import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenantId");
    if (!tenantId) {
      return NextResponse.json({ error: "tenantId zorunludur" }, { status: 400 });
    }

    const departmentId = searchParams.get("departmentId") || undefined;
    const userId = searchParams.get("userId") || undefined;

    const where: Parameters<typeof prisma.readLog.findMany>[0]["where"] = {
      instruction: {
        tenantId,
      },
    };

    if (instructionId && instructionId !== "all") {
      where.instructionId = instructionId;
    }

    if (departmentId && departmentId !== "all") {
      where.employee = {
        departmentId: departmentId,
      };
    }

    if (userId && userId !== "all") {
      where.userId = userId;
    }

    if (status === "verified") {
      where.otpVerified = true;
    } else if (status === "pending") {
      where.otpVerified = false;
    }

    if (search) {
      where.OR = [
        { readerName: { contains: search, mode: "insensitive" } },
        { readerPhone: { contains: search, mode: "insensitive" } },
        { readerDepartment: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const logs = await prisma.readLog.findMany({
      where,
      include: {
        instruction: {
          select: { id: true, code: true, title: true },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
        employee: {
          select: { id: true, fullName: true, department: { select: { name: true } } },
        },
      },
      orderBy: { readAt: "desc" },
      take: Math.min(limit, 500),
    });

    return NextResponse.json(
      logs.map((log) => ({
        id: log.id,
        instructionId: log.instructionId,
        instruction: log.instruction,
        readerName: log.readerName,
        readerPhone: log.readerPhone,
        readerDepartment: log.readerDepartment || log.employee?.department?.name || null,
        user: log.user,
        employee: log.employee,
        readAt: log.readAt.toISOString(),
        verifiedAt: log.verifiedAt?.toISOString() || null,
        otpVerified: log.otpVerified,
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
      })),
    );
  } catch (error) {
    console.error("Read logs error:", error);
    return NextResponse.json({ error: "Kayıtlar alınamadı" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session');
    let userId: string | undefined;

    if (sessionCookie) {
      const sessionData = JSON.parse(sessionCookie.value);
      userId = sessionData.userId;
    }

    const body = await request.json();
    const { instructionId, sectionId, completed, readerName, readerPhone, signature } = body;

    if (!instructionId || !sectionId || !readerName || !readerPhone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Try to find employee by phone
    const employee = await prisma.employee.findFirst({
      where: { phone: readerPhone },
      select: { departmentId: true, fullName: true, userId: true },
    });

    const readLog = await prisma.readLog.create({
      data: {
        instructionId,
        sectionId,
        readerName: employee?.fullName || readerName,
        readerPhone,
        readerDepartment: employee?.department?.name,
        userId: employee?.userId || userId,
        completed: completed || false,
        ipAddress: request.ip,
        userAgent: request.headers.get('user-agent'),
        signature: typeof signature === 'string' && signature.length > 0 ? signature : undefined,
      },
    });

    return NextResponse.json(readLog, { status: 201 });
  } catch (error) {
    console.error("Failed to create read log:", error);
    return NextResponse.json({ error: "Failed to create read log" }, { status: 500 });
  }
}
