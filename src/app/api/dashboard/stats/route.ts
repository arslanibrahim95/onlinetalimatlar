import { NextRequest, NextResponse } from 'next/server';

// Mock data for dashboard stats until Prisma connection is fixed
const mockStats = {
  instructions: {
    total: 156,
    recent: 23,
    trend: 'up' as const,
    trendPercentage: 12
  },
  employees: {
    total: 89,
    active: 76,
    trend: 'neutral' as const,
    trendPercentage: 0
  },
  readings: {
    total: 342,
    recent: 45,
    trend: 'down' as const,
    trendPercentage: 5
  },
  recentActivity: [
    {
      id: '1',
      instructionTitle: 'İş Güvenliği Genel Kuralları',
      readerName: 'Ahmet Yılmaz',
      readAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
    },
    {
      id: '2',
      instructionTitle: 'Acil Durum Prosedürleri',
      readerName: 'Mehmet Demir',
      readAt: new Date(Date.now() - 1000 * 60 * 60).toISOString()
    },
    {
      id: '3',
      instructionTitle: 'Kişisel Koruyucu Donanım',
      readerName: 'Ayşe Kaya',
      readAt: new Date(Date.now() - 1000 * 60 * 90).toISOString()
    },
    {
      id: '4',
      instructionTitle: 'Yangın Güvenliği',
      readerName: 'Fatma Öz',
      readAt: new Date(Date.now() - 1000 * 60 * 120).toISOString()
    },
    {
      id: '5',
      instructionTitle: 'İlk Yardım Talimatları',
      readerName: 'Ali Veli',
      readAt: new Date(Date.now() - 1000 * 60 * 150).toISOString()
    }
  ],
  monthlyTrend: [
    { month: 'Ağu 2024', count: 45 },
    { month: 'Eyl 2024', count: 52 },
    { month: 'Eki 2024', count: 38 },
    { month: 'Kas 2024', count: 61 },
    { month: 'Ara 2024', count: 47 },
    { month: 'Oca 2025', count: 55 }
  ],
  weeklyActivity: [
    { date: 'Pzt', readings: 12, instructions: 3, total: 15 },
    { date: 'Sal', readings: 8, instructions: 2, total: 10 },
    { date: 'Çar', readings: 15, instructions: 4, total: 19 },
    { date: 'Per', readings: 10, instructions: 1, total: 11 },
    { date: 'Cum', readings: 18, instructions: 5, total: 23 },
    { date: 'Cmt', readings: 5, instructions: 0, total: 5 },
    { date: 'Paz', readings: 7, instructions: 1, total: 8 }
  ]
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');

    if (!tenantId) {
      return NextResponse.json(
        { error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    // Return mock data for now until Prisma connection is fixed
    return NextResponse.json(mockStats);

  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}