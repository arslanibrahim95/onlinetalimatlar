'use client';

import Link from "next/link";
import { useTenant } from "@/contexts/tenant-context";
import { useUser } from "@/contexts/user-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, FileText, BookOpen, TrendingUp, Clock, Building2, LogIn, User, Plus, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

// DEBUG: Basit test verileri
const DEBUG_STATS = {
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

interface KPICardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down' | 'neutral';
  trendPercentage?: number;
  color?: 'blue' | 'green' | 'purple' | 'orange';
}

function KPICard({ title, value, subtitle, icon: Icon, trend, trendPercentage, color = 'blue' }: KPICardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200'
  };

  const iconColorClasses = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600'
  };

  return (
    <Card className="border-l-4 border-l-transparent hover:shadow-lg transition-shadow duration-300 bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
        <div className={`p-2 rounded-lg border ${colorClasses[color]}`}>
          <Icon className={`h-5 w-5 ${iconColorClasses[color]}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-bold text-gray-900">{value.toLocaleString()}</div>
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          </div>
          {trend && trendPercentage !== undefined && (
            <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
              trend === 'up' ? 'bg-green-100 text-green-800' : 
              trend === 'down' ? 'bg-red-100 text-red-800' : 
              'bg-gray-100 text-gray-800'
            }`}>
              {trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : 
               trend === 'down' ? <ArrowDownRight className="h-3 w-3" /> : 
               <Activity className="h-3 w-3" />}
              <span>{Math.abs(trendPercentage)}%</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useUser();
  const { activeTenant } = useTenant();

  // DEBUG: Kullanıcı ve tenant bilgilerini göster
  console.log('DEBUG - User:', user);
  console.log('DEBUG - Active Tenant:', activeTenant);

  // Eğer kullanıcı yoksa, geliştirme modunda dev kullanıcı oluştur
  const displayUser = user || {
    id: 'dev-user',
    email: 'dev@local.com',
    name: 'Developer',
    role: 'ADMIN' as const,
    tenantId: 'cmi4x1ffq0000gsy33hu4d1e4'
  };

  const displayTenant = activeTenant || {
    id: 'cmi4x1ffq0000gsy33hu4d1e4',
    name: 'Demo Şirketi',
    code: 'DEMO'
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yönetim Paneli</h1>
          <p className="mt-2 text-sm text-gray-600">
            {displayTenant.name} firması için genel bakış.
          </p>
        </div>
        <div className="flex space-x-3">
          <Link 
            href="/dashboard/instructions/new" 
            className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 rounded-md"
          >
            Yeni Talimat
          </Link>
          <Link 
            href="/dashboard/employees/new" 
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
          >
            Yeni Çalışan
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Toplam Talimat"
          value={DEBUG_STATS.instructions.total}
          subtitle={`${DEBUG_STATS.instructions.recent} yeni bu ay`}
          icon={FileText}
          trend={DEBUG_STATS.instructions.trend}
          trendPercentage={DEBUG_STATS.instructions.trendPercentage}
          color="blue"
        />
        
        <KPICard
          title="Toplam Çalışan"
          value={DEBUG_STATS.employees.total}
          subtitle={`${DEBUG_STATS.employees.active} aktif`}
          icon={Users}
          trend={DEBUG_STATS.employees.trend}
          trendPercentage={DEBUG_STATS.employees.trendPercentage}
          color="green"
        />
        
        <KPICard
          title="Bu Ay Okunanlar"
          value={DEBUG_STATS.readings.recent}
          subtitle="Son 30 günde"
          icon={BookOpen}
          trend={DEBUG_STATS.readings.trend}
          trendPercentage={DEBUG_STATS.readings.trendPercentage}
          color="purple"
        />
        
        <KPICard
          title="Toplam Okuma"
          value={DEBUG_STATS.readings.total}
          subtitle="Tüm zamanlar"
          icon={TrendingUp}
          color="orange"
        />
      </div>

      {/* Activity Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Activity Chart */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>7 Günlük Aktivite</span>
            </CardTitle>
            <CardDescription>
              Son 7 gündeki talimat ve okuma aktiviteleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full min-h-[300px] min-w-0">
              <ResponsiveContainer width="100%" height="100%" aspect={undefined}>
                <BarChart data={DEBUG_STATS.weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <YAxis tick={{ fontSize: 12 }} stroke="#666" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar dataKey="readings" fill="#3b82f6" name="Okuma" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="instructions" fill="#10b981" name="Talimat" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Trend Chart */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Aylık Trend</span>
            </CardTitle>
            <CardDescription>
              Son 6 aylık talimat oluşturma trendi
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full min-h-[300px] min-w-0">
              <ResponsiveContainer width="100%" height="100%" aspect={undefined}>
                <LineChart data={DEBUG_STATS.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <YAxis tick={{ fontSize: 12 }} stroke="#666" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#8b5cf6" 
                    strokeWidth={3}
                    dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-800">
            <Plus className="h-5 w-5" />
            <span>Hızlı Erişim</span>
          </CardTitle>
          <CardDescription className="text-blue-700">
            En sık kullanılan işlemlere hızlı erişim
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/dashboard/instructions/new" className="group inline-flex items-center justify-center space-x-3 px-6 py-3 bg-white border-2 border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 shadow-sm hover:shadow-md">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">Yeni Talimat</div>
                <div className="text-xs text-gray-500">Talimat oluştur</div>
              </div>
            </Link>
            
            <Link href="/dashboard/instructions/import" className="group inline-flex items-center justify-center space-x-3 px-6 py-3 bg-white border-2 border-green-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-all duration-200 shadow-sm hover:shadow-md">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <BookOpen className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">Toplu Yükle</div>
                <div className="text-xs text-gray-500">Çoklu talimat yükle</div>
              </div>
            </Link>
            
            <Link href="/dashboard/employees/new" className="group inline-flex items-center justify-center space-x-3 px-6 py-3 bg-white border-2 border-purple-200 rounded-lg hover:bg-purple-50 hover:border-purple-300 transition-all duration-200 shadow-sm hover:shadow-md">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">Yeni Çalışan</div>
                <div className="text-xs text-gray-500">Personel ekle</div>
              </div>
            </Link>
            
            <Link href="/dashboard/readlogs" className="group inline-flex items-center justify-center space-x-3 px-6 py-3 bg-white border-2 border-orange-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 transition-all duration-200 shadow-sm hover:shadow-md">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                <BarChart3 className="h-5 w-5 text-orange-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">Raporlar</div>
                <div className="text-xs text-gray-500">Okuma raporları</div>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Son Aktiviteler</span>
          </CardTitle>
          <CardDescription>
            En son okuma aktiviteleri
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {DEBUG_STATS.recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{activity.instructionTitle}</p>
                    <p className="text-xs text-gray-500">{activity.readerName} tarafından okundu</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {activity.readAt.slice(0, 16).replace('T', ' ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}