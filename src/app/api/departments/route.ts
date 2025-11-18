import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get tenant ID from session cookie
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const sessionData = JSON.parse(sessionCookie.value);
    const tenantId = sessionData.tenantId;

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID not found in session' },
        { status: 400 }
      );
    }

    const departments = await prisma.department.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true
      }
    });

    return NextResponse.json(departments);

  } catch (error) {
    console.error('Departments fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}