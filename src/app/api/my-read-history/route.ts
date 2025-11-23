import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function getDeviceType(userAgent: string | null): string {
  if (!userAgent) return 'Bilinmiyor';
  if (/mobile/i.test(userAgent)) return 'Mobil';
  return 'Desktop';
}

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

    const readLogs = await prisma.readLog.findMany({
      where: {
        userId: userId,
      },
      include: {
        instruction: {
          select: {
            title: true,
            code: true,
            version: true,
            sections: {
              select: { id: true }
            }
          },
        },
      },
      orderBy: {
        readAt: 'desc',
      },
    });

    const readLogsWithDetails = await Promise.all(readLogs.map(async (log) => {
      const totalSections = log.instruction.sections.length;
      const readSections = await prisma.readLog.count({
        where: {
          userId: userId,
          instructionId: log.instructionId,
          sectionId: {
            in: log.instruction.sections.map(s => s.id)
          }
        }
      });
      
      const completionPercentage = totalSections > 0 ? (readSections / totalSections) * 100 : 0;
      
      return {
        ...log,
        device: getDeviceType(log.userAgent),
        completionPercentage: Math.round(completionPercentage),
      }
    }));

    return NextResponse.json(readLogsWithDetails);
  } catch (error) {
    console.error('Failed to fetch read history:', error);
    return NextResponse.json({ error: 'Okuma geçmişi alınamadı' }, { status: 500 });
  }
}
