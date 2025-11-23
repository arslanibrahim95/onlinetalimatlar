import { NextRequest, NextResponse } from "next/server";
import type { Prisma, InstructionStatus } from "@prisma/client";

import { parseFile } from "@/lib/file-parser";
import { cleanText } from "@/lib/text-utils";
import { parseInstructionSections, parserOptionsFromInstructionSettings } from "@/lib/instruction-parser";
import { ensureDepartmentList, normalizeDepartmentInput } from "@/lib/instruction/departments";
import { mapSectionsForCreate } from "@/lib/instruction/sections";
import { prisma } from "@/lib/prisma";
import { getInstructionSettingsPayload } from "@/lib/instruction/settings.server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenantId");
    const searchTerm = searchParams.get("search")?.trim().toLowerCase() ?? "";
    const departmentFilter = searchParams.get("department")?.trim() || "";
    const sort = searchParams.get("sort") ?? "date";
    const statusFilter = (searchParams.get("status") || "").trim().toUpperCase();

    if (!tenantId) {
      return NextResponse.json({ error: "Tenant ID gereklidir" }, { status: 400 });
    }

    const orderBy = buildOrderBy(sort);

    const instructions = await prisma.instruction.findMany({
      where: {
        tenantId,
        ...(statusFilter
          ? { status: statusFilter as InstructionStatus }
          : {}),
      },
      orderBy,
    });

    const filtered = instructions
      .map((instruction) => ({
        ...instruction,
        departments: ensureDepartmentList(instruction.departments),
      }))
      .filter((instruction) => {
        const matchesDepartment =
          !departmentFilter || instruction.departments.includes(departmentFilter);
        const matchesSearch =
          !searchTerm ||
          [instruction.title, instruction.code, instruction.rawContent]
            .filter(Boolean)
            .some((field) => field!.toLowerCase().includes(searchTerm));
        return matchesDepartment && matchesSearch;
      });

    return NextResponse.json(filtered);
  } catch (error) {
    console.error("Instructions fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await readInstructionPayload(request);

    if (!payload.code || !payload.title || !payload.tenantId) {
      return NextResponse.json(
        { error: "code, title ve tenantId alanları zorunludur" },
        { status: 400 }
      );
    }

    let workingContent = payload.rawContent ? cleanText(payload.rawContent) : "";
    let sourceFile: string | undefined;

    if (payload.file) {
      const parsed = await parseFile({
        buffer: payload.file.buffer,
        mimeType: payload.file.mimeType,
      });
      workingContent = parsed.rawContent;
      sourceFile = payload.file.name;
    }

    if (!workingContent) {
      return NextResponse.json(
        { error: "Dosya veya rawContent alanlarından en az biri zorunludur" },
        { status: 400 }
      );
    }

    const instructionSettings = await getInstructionSettingsPayload(payload.tenantId);
    const parserOptions = parserOptionsFromInstructionSettings(instructionSettings);
    const sections = mapSectionsForCreate(parseInstructionSections(workingContent, parserOptions));
    const created = await prisma.instruction.create({
      data: {
        code: payload.code,
        title: payload.title,
        tenantId: payload.tenantId,
        rawContent: workingContent,
        sections: {
          create: sections,
        },
        departments: payload.departments,
        sourceFile,
      },
      include: {
        sections: {
          orderBy: { order: "asc" },
        },
      },
    });

    return NextResponse.json(
      {
        ...created,
        departments: ensureDepartmentList(created.departments),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Instruction create error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function buildOrderBy(
  sort: string
): Prisma.InstructionOrderByWithRelationInput[] {
  switch (sort) {
    case "title":
      return [{ title: "asc" }, { createdAt: "desc" }];
    case "code":
      return [{ code: "asc" }, { createdAt: "desc" }];
    default:
      return [{ createdAt: "desc" }];
  }
}

async function readInstructionPayload(
  request: NextRequest
): Promise<InstructionPayload> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");

    return {
      code: formData.get("code")?.toString().trim() ?? "",
      title: formData.get("title")?.toString().trim() ?? "",
      tenantId: formData.get("tenantId")?.toString().trim() ?? "",
      rawContent: formData.get("rawContent")?.toString() ?? undefined,
      departments: collectDepartments(formData),
      file: file instanceof File ? await toFilePayload(file) : undefined,
    };
  }

  const body = await request.json();
  return {
    code: typeof body.code === "string" ? body.code.trim() : "",
    title: typeof body.title === "string" ? body.title.trim() : "",
    tenantId: typeof body.tenantId === "string" ? body.tenantId.trim() : "",
    rawContent: typeof body.rawContent === "string" ? body.rawContent : undefined,
    departments: normalizeDepartmentInput(body.departments),
  };
}

function collectDepartments(formData: FormData): string[] {
  const directValues = [
    ...formData.getAll("departments[]"),
    ...formData.getAll("departments"),
  ]
    .map((entry) => (typeof entry === "string" ? entry : undefined))
    .filter((entry): entry is string => Boolean(entry));

  if (directValues.length > 0) {
    return normalizeDepartmentInput(directValues);
  }

  const jsonValue = formData.get("departmentsJson") ?? formData.get("departmentsJSON");
  if (typeof jsonValue === "string") {
    return normalizeDepartmentInput(jsonValue);
  }

  return [];
}

async function toFilePayload(file: File): Promise<InstructionFilePayload> {
  const arrayBuffer = await file.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    mimeType: file.type || "application/octet-stream",
    name: file.name,
  };
}

interface InstructionFilePayload {
  buffer: Buffer;
  mimeType: string;
  name: string;
}

interface InstructionPayload {
  code: string;
  title: string;
  tenantId: string;
  rawContent?: string;
  departments: string[];
  file?: InstructionFilePayload;
}
