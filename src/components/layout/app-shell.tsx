'use client';

import Link from "next/link";
import { ReactNode, useState, useEffect } from "react";
import { Menu, X, Building2, FileText, Users, BookOpen, BarChart3, LogOut, User, UserPlus, Settings, Upload } from "lucide-react";
import { TenantProvider } from "@/contexts/tenant-context";
import { UserProvider, useUser } from "@/contexts/user-context";
import TenantSelector from "@/components/tenant-selector";
import { useRouter } from "next/navigation";

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <UserProvider>
      <TenantProvider>
        <AppShellContent>
          {children}
        </AppShellContent>
      </TenantProvider>
    </UserProvider>
  );
}

function AppShellContent({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, isSuperAdmin, clearUser } = useUser();
  const router = useRouter();

  // Check if auth is disabled for development
  const authDisabled = process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';

  // Use effect for redirect to avoid hydration issues
  useEffect(() => {
    if (!authDisabled && !user && typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }, [authDisabled, user]);

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Talimatlar", href: "/dashboard/instructions", icon: FileText },
    { name: "Talimat Toplu Yükleme", href: "/dashboard/instructions/import", icon: Upload },
    { name: "Toplu Yükleme", href: "/dashboard/bulk-upload", icon: Upload },
    { name: "Departmanlar", href: "/dashboard/departments", icon: Building2 },
    { name: "Çalışanlar", href: "/dashboard/employees", icon: Users },
    { name: "Okuma Kayıtları", href: "/dashboard/readlogs", icon: BookOpen },
    // Only show these navigation items for admins
    ...(isSuperAdmin ? [
      { name: "Kullanıcılar", href: "/dashboard/users", icon: UserPlus },
      { name: "Firmalar", href: "/dashboard/tenants", icon: Building2 }
    ] : []),
    { name: "Ayarlar", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:shadow-none
      `}>
        <div className="flex h-full flex-col">
          {/* Logo/Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Building2 className="h-6 w-6 text-blue-400" />
              <span className="text-lg font-semibold">Talimat Platformu</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-1 rounded-md hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tenant Selector */}
          <div className="p-4 border-b border-slate-800">
            <TenantSelector />
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-800 transition-colors"
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800">
            <div className="text-xs text-slate-400">
              © 2024 Talimat Platformu
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden p-2 rounded-md hover:bg-gray-100"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">
                Yönetim Paneli
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:block group">
                <div className="relative">
                  <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <TenantSelector />
                </div>
              </div>
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">{user.name}</span>
                    {isSuperAdmin && (
                      <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-full">
                        Süper Yönetici
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      clearUser();
                      router.push('/login');
                    }}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Çıkış</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Giriş Yap
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}