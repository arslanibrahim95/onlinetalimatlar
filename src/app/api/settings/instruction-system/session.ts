import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export interface InstructionSettingsSession {
  tenantId: string;
  role: string;
}

const AUTH_DISABLED =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_AUTH_DISABLED === "true";

export async function resolveInstructionSettingsSession(
  request: NextRequest
): Promise<InstructionSettingsSession | NextResponse> {
  if (AUTH_DISABLED) {
    const devUser = await prisma.user.findFirst({ select: { tenantId: true, role: true } });
    if (devUser?.tenantId) {
      return { tenantId: devUser.tenantId, role: devUser.role ?? "ADMIN" };
    }
    const anyTenant = await prisma.tenant.findFirst({ select: { id: true } });
    if (anyTenant) {
      return { tenantId: anyTenant.id, role: "ADMIN" };
    }
    return NextResponse.json({ message: "Tenant not found" }, { status: 404 });
  }

  const sessionCookie = request.cookies.get("session");
  if (!sessionCookie) {
    return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  }

  try {
    const sessionData = JSON.parse(sessionCookie.value);
    const tenantId = sessionData.tenantId as string | undefined;
    const role = sessionData.role as string | undefined;
    if (!tenantId) {
      return NextResponse.json({ message: "Tenant not found in session" }, { status: 400 });
    }
    return { tenantId, role: role ?? "TENANT_ADMIN" };
  } catch (error) {
    return NextResponse.json({ message: "Invalid session data" }, { status: 401 });
  }
}
