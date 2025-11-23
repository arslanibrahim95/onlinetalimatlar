import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveInstructionSettingsSession } from "../session";

export async function GET(request: NextRequest) {
  try {
    const context = await resolveInstructionSettingsSession(request);
    if (context instanceof NextResponse) return context;

    const [departments, positionsRaw] = await Promise.all([
      prisma.department.findMany({
        where: { tenantId: context.tenantId },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
      prisma.employee.findMany({
        where: {
          tenantId: context.tenantId,
          position: { not: null },
        },
        distinct: ["position"],
        select: { position: true },
      }),
    ]);

    const positions = positionsRaw
      .map((entry) => entry.position?.trim())
      .filter((value): value is string => Boolean(value));

    return NextResponse.json({ departments, positions });
  } catch (error) {
    console.error("Instruction settings options error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
