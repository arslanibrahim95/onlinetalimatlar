import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    const sessionData = JSON.parse(sessionCookie.value);
    const userId = sessionData.userId;

    if (!userId) {
      return NextResponse.json({ error: 'Geçersiz oturum' }, { status: 401 });
    }

    const employee = await prisma.employee.findFirst({
      where: {
        userId: userId,
      },
      include: {
        department: true,
      },
    });

    if (!employee || !employee.departmentId) {
      return NextResponse.json({ instructions: [] });
    }

    const allInstructions = await prisma.instruction.findMany({
      where: {
        tenantId: employee.tenantId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const assignedInstructions = allInstructions.filter(instruction => {
      const departmentIds = JSON.parse(instruction.departments as string) as string[];
      return departmentIds.includes(employee.departmentId as string);
    });

    const readLogs = await prisma.readLog.findMany({
      where: {
        userId: userId,
      },
    });

    const assignedInstructionsWithStatus = assignedInstructions.map(instruction => {
      const log = readLogs.find(l => l.instructionId === instruction.id);
      let status = 'not started';
      if (log) {
        status = log.completed ? 'completed' : 'in progress';
      }
      return { ...instruction, status };
    });

    return NextResponse.json(assignedInstructionsWithStatus);
  } catch (error) {
    console.error('Failed to fetch my instructions:', error);
    return NextResponse.json({ error: 'Talimatlar alınamadı' }, { status: 500 });
  }
}

