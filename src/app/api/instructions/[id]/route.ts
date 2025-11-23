import { NextRequest, NextResponse } from "next/server";

import { cleanText } from "@/lib/text-utils";
import { ensureDepartmentList, normalizeDepartmentInput } from "@/lib/instruction/departments";
import { parseInstructionSections, parserOptionsFromInstructionSettings } from "@/lib/instruction-parser";
import { mapSectionsForCreate } from "@/lib/instruction/sections";
import { prisma } from "@/lib/prisma";
import { getInstructionSettingsPayload } from "@/lib/instruction/settings.server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Talimat ID gereklidir" }, { status: 400 });
    }

    const instruction = await prisma.instruction.findUnique({
      where: { id },
      include: {
        sections: {
          orderBy: { order: "asc" },
        },
        questions: {
          orderBy: { order: "asc" },
          include: { options: true },
        },
      },
    });

    if (!instruction) {
      return NextResponse.json({ error: "Talimat bulunamadı" }, { status: 404 });
    }

    return NextResponse.json({
      ...instruction,
      departments: ensureDepartmentList(instruction.departments),
      questions: (instruction.questions || []).map((q) => ({
        id: q.id,
        text: q.text,
        order: q.order,
        options: q.options.map((o) => ({ id: o.id, text: o.text })),
      })),
    });
  } catch (error) {
    console.error("Instruction fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Talimat ID gereklidir" }, { status: 400 });
    }

    const existing = await prisma.instruction.findUnique({
      where: { id },
      select: { tenantId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Talimat bulunamadı" }, { status: 404 });
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};
    const sessionCookie = request.cookies.get("session");
    let sessionData: { userId?: string; role?: string } = {};
    if (sessionCookie) {
      try {
        sessionData = JSON.parse(sessionCookie.value);
      } catch {}
    }
    const instructionSettings = await getInstructionSettingsPayload(existing.tenantId);
    const parserOptions = parserOptionsFromInstructionSettings(instructionSettings);

    if (typeof body.title === "string") {
      const trimmed = body.title.trim();
      if (trimmed) {
        updates.title = trimmed;
      }
    }

    let sectionInput: ReturnType<typeof mapSectionsForCreate> | undefined;

    if (typeof body.rawContent === "string") {
      const normalized = cleanText(body.rawContent);
      updates.rawContent = normalized;
      sectionInput = mapSectionsForCreate(parseInstructionSections(normalized, parserOptions));
    } else if (Array.isArray(body.sections)) {
      sectionInput = mapSectionsForCreate(body.sections);
    }

    if (body.departments) {
      updates.departments = normalizeDepartmentInput(body.departments);
    }

    if (typeof body.status === "string") {
      const requested = body.status.trim().toUpperCase();
      const validStatuses = [
        "DRAFT",
        "PENDING_REVIEW",
        "NEEDS_REVISION",
        "PUBLISHED",
        "ARCHIVED",
      ];
      if (!validStatuses.includes(requested)) {
        return NextResponse.json({ error: "Geçersiz statü" }, { status: 400 });
      }

      const role = sessionData.role ?? "";
      const canApprove = role === "SAFETY_EXPERT" || role === "TENANT_ADMIN" || role === "SUPER_ADMIN";

      if (requested === "PUBLISHED") {
        if (!canApprove || !sessionData.userId) {
          return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 403 });
        }
        updates.status = "PUBLISHED";
        updates.approvedById = sessionData.userId;
        updates.approvedAt = new Date();
        updates.publishedAt = new Date();
        updates.rejectionReason = null;
      } else if (requested === "NEEDS_REVISION") {
        if (!canApprove) {
          return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 403 });
        }
        updates.status = "NEEDS_REVISION";
        updates.approvedById = null;
        updates.approvedAt = null;
        updates.publishedAt = null;
        if (typeof body.rejectionReason === "string") {
          const rr = body.rejectionReason.trim();
          if (rr) updates.rejectionReason = rr;
        }
      } else if (requested === "PENDING_REVIEW") {
        updates.status = "PENDING_REVIEW";
        updates.approvedById = null;
        updates.approvedAt = null;
        updates.rejectionReason = null;
      } else if (requested === "DRAFT") {
        updates.status = "DRAFT";
      } else if (requested === "ARCHIVED") {
        if (!canApprove) {
          return NextResponse.json({ error: "Yetkisiz işlem" }, { status: 403 });
        }
        updates.status = "ARCHIVED";
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Güncellenecek alan bulunamadı" }, { status: 400 });
    }

    const updated = await prisma.instruction.update({
      where: { id },
      data: {
        ...updates,
        ...(sectionInput
          ? {
              sections: {
                deleteMany: {},
                create: sectionInput,
              },
            }
          : {}),
      },
      include: {
        sections: {
          orderBy: { order: "asc" },
        },
      },
    });

    return NextResponse.json({
      ...updated,
      departments: ensureDepartmentList(updated.departments),
    });
  } catch (error) {
    console.error("Instruction update error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Talimat ID gereklidir" }, { status: 400 });
    }

    await prisma.instruction.delete({
      where: { id },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Instruction delete error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
