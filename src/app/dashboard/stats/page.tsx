import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Users, Eye, CheckCircle, Clock, Download, FileText } from 'lucide-react';
import ExcelExportButton from '@/components/ExcelExportButton';

interface ReadingStats {
  totalInstructions: number;
  totalReadings: number;
  verifiedReadings: number;
  pendingVerifications: number;
  todayReadings: number;
  thisWeekReadings: number;
  thisMonthReadings: number;
  topInstructions: Array<{
    instruction: {
      code: string;
      title: string;
    };
    readCount: number;
    verifiedCount: number;
  }>;
  recentReadings: Array<{
    id: string;
    readerName: string;
    readerPhone: string;
    readerDepartment: string | null;
    instruction: {
      code: string;
      title: string;
    };
    readAt: Date;
    verifiedAt: Date | null;
    otpVerified: boolean;
  }>;
}

async function getReadingStats(): Promise<ReadingStats> {
  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    return {
      totalInstructions: 0,
      totalReadings: 0,
      verifiedReadings: 0,
      pendingVerifications: 0,
      todayReadings: 0,
      thisWeekReadings: 0,
      thisMonthReadings: 0,
      topInstructions: [],
      recentReadings: []
    };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Get all instructions for this tenant
  const instructions = await prisma.instruction.findMany({
    where: { tenantId: tenant.id },
    select: { id: true, code: true, title: true }
  });

  // Get all read logs with instruction info
  const readLogs = await prisma.readLog.findMany({
    where: {
      instruction: {
        tenantId: tenant.id
      }
    },
    include: {
      instruction: {
        select: { code: true, title: true }
      }
    },
    orderBy: { readAt: 'desc' }
  });

  // Calculate statistics
  const totalReadings = readLogs.length;
  const verifiedReadings = readLogs.filter(log => log.otpVerified).length;
  const pendingVerifications = totalReadings - verifiedReadings;
  
  const todayReadings = readLogs.filter(log => 
    new Date(log.readAt) >= today
  ).length;
  
  const thisWeekReadings = readLogs.filter(log => 
    new Date(log.readAt) >= thisWeek
  ).length;
  
  const thisMonthReadings = readLogs.filter(log => 
    new Date(log.readAt) >= thisMonth
  ).length;

  // Get top instructions by read count
  const instructionReadCounts = readLogs.reduce((acc, log) => {
    const key = log.instructionId;
    if (!acc[key]) {
      acc[key] = { instruction: log.instruction, readCount: 0, verifiedCount: 0 };
    }
    acc[key].readCount++;
    if (log.otpVerified) {
      acc[key].verifiedCount++;
    }
    return acc;
  }, {} as Record<string, { instruction: { code: string; title: string }, readCount: number, verifiedCount: number }>);

  const topInstructions = Object.values(instructionReadCounts)
    .sort((a, b) => b.readCount - a.readCount)
    .slice(0, 5);

  // Get recent readings (last 10)
  const recentReadings = readLogs.slice(0, 10).map(log => ({
    id: log.id,
    readerName: log.readerName,
    readerPhone: log.readerPhone,
    readerDepartment: log.readerDepartment,
    instruction: log.instruction,
    readAt: log.readAt,
    verifiedAt: log.verifiedAt,
    otpVerified: log.otpVerified
  }));

  return {
    totalInstructions: instructions.length,
    totalReadings,
    verifiedReadings,
    pendingVerifications,
    todayReadings,
    thisWeekReadings,
    thisMonthReadings,
    topInstructions,
    recentReadings
  };
}

export default async function ReadingStatsPage() {
  const stats = await getReadingStats();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold">Okuma İstatistikleri</h1>
          <p className="text-sm text-slate-600">
            Talimat okuma ve doğrulama istatistiklerini görüntülüyorsunuz.
          </p>
        </div>
        <div className="flex gap-2">
          <ExcelExportButton />
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Talimat</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalInstructions}</div>
              <p className="text-xs text-muted-foreground">Sistemdeki toplam talimat</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Okuma</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalReadings}</div>
              <p className="text-xs text-muted-foreground">Tüm okuma kayıtları</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Doğrulanmış</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.verifiedReadings}</div>
              <p className="text-xs text-muted-foreground">SMS ile doğrulanmış</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bekleyen</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.pendingVerifications}</div>
              <p className="text-xs text-muted-foreground">Doğrulama bekleyen</p>
            </CardContent>
          </Card>
        </div>

        {/* Time-based Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bugün</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.todayReadings}</div>
              <p className="text-xs text-muted-foreground">Bugünkü okuma sayısı</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bu Hafta</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.thisWeekReadings}</div>
              <p className="text-xs text-muted-foreground">Son 7 gündeki okuma</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bu Ay</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.thisMonthReadings}</div>
              <p className="text-xs text-muted-foreground">Bu ayki okuma sayısı</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>En Çok Okunan Talimatlar</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.topInstructions.length === 0 ? (
                <p className="text-sm text-muted-foreground">Henüz okuma kaydı yok.</p>
              ) : (
                <div className="space-y-3">
                  {stats.topInstructions.map((item, index) => (
                    <div key={item.instruction.code} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                        <div>
                          <p className="font-medium text-sm">{item.instruction.code}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-xs">
                            {item.instruction.title}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{item.readCount}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.verifiedCount} doğrulanmış
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Readings */}
          <Card>
            <CardHeader>
              <CardTitle>Son Okuma Kayıtları</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentReadings.length === 0 ? (
                <p className="text-sm text-muted-foreground">Henüz okuma kaydı yok.</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentReadings.map((reading) => (
                    <div key={reading.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm">{reading.readerName}</p>
                          <Badge variant={reading.otpVerified ? "secondary" : "outline"} className="text-xs">
                            {reading.otpVerified ? "Doğrulanmış" : "Bekliyor"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {reading.instruction.code} - {reading.readerDepartment || 'Genel'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(reading.readAt).toLocaleString('tr-TR')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}