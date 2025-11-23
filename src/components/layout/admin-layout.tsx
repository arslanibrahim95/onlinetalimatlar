'use client';

import Link from "next/link";
import { ReactNode, useState, useEffect, Suspense, useMemo } from "react";
import { Menu, X, ChevronDown, LogOut, User } from "lucide-react"; // Only import what's directly used in AdminLayoutContent
import { LayoutDashboard, FileText, Users, Building2, Settings, ShieldCheck, HeartPulse, Briefcase, UserCheck, FileHeart, BookOpen } from 'lucide-react'; // All icons from menuConfig
import { useUser } from "@/contexts/user-context";
import { useTenant } from "@/contexts/tenant-context";
import { usePathname, useSearchParams } from "next/navigation";
import TenantSelector from "@/components/tenant-selector";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { menuConfig, NavItem as NavItemType } from '@/config/SidebarMenuConfig';
import type { LucideIcon } from 'lucide-react';

interface NavItem extends NavItemType {
  icon: LucideIcon; // Ensure icon type is LucideIcon
}

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>}>
      <AdminLayoutContent>
        {children}
      </AdminLayoutContent>
    </Suspense>
  );
}

function AdminLayoutContent({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, clearUser, isAdmin } = useUser();
  const { activeTenant, setActiveTenant } = useTenant();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);

  const navigation: NavItem[] = useMemo(() => {
    if (!user) return [];
    return menuConfig.filter(item => item.roles.includes(user.role));
  }, [user]);

  // Initialize open sub-menus based on the current path
  useEffect(() => {
    const initialOpenMenus: Record<string, boolean> = {};
    if (pathname) {
      navigation.forEach(item => {
        if (item.children && item.children.some(child => child.href && pathname.startsWith(child.href))) {
          initialOpenMenus[item.name] = true;
        }
      });
    }
    setOpenSubMenus(initialOpenMenus);
  }, [pathname, navigation]);


  // Check if auth is disabled for development
  const authDisabled = process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';

  // Use effect for redirect to avoid hydration issues
  useEffect(() => {
    if (!authDisabled && !user && typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }, [authDisabled, user]);

  useEffect(() => {
    const qTenant = searchParams?.get('tenant');
    if (qTenant && (!activeTenant || activeTenant.id !== qTenant)) {
      (async () => {
        try {
          const res = await fetch('/api/tenants');
          if (res.ok) {
            const data = await res.json();
            const tenants: { id: string; name: string; slug: string }[] = (data.tenants || data) as { id: string; name: string; slug: string }[];
            const found = tenants.find((t) => t.id === qTenant);
            if (found) setActiveTenant(found);
          }
        } catch (e) {
          // noop
        }
      })();
    }
  }, [searchParams, activeTenant, setActiveTenant]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleSubMenu = (name: string) => {
    setOpenSubMenus(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className="flex min-h-screen bg-background">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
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
            <Link href="/dashboard" className="flex items-center space-x-2">
              <ShieldCheck className="h-6 w-6 text-indigo-400" />
              <span className="text-lg font-semibold text-white">Talimat Platformu</span>
            </Link>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-1 rounded-md hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
              aria-label="Menüyü kapat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tenant Selector */}
          <div className="p-4 border-b border-slate-800">
            <TenantSelector />
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4" role="navigation" aria-label="Ana navigasyon">
            {navigation.map((item) => {
              const Icon = item.icon;
              const hasChildren = item.children && item.children.length > 0;
              const isOpen = openSubMenus[item.name];

              if (hasChildren) {
                return (
                  <div key={item.name}>
                    <button 
                      onClick={() => toggleSubMenu(item.name)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-300 hover:text-white"
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </div>
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="pl-6 pt-1 space-y-1">
                        {(item.children || []).map(child => (
                          child.href &&
                          <Link
                            key={child.name}
                            href={child.href}
                            onClick={() => setIsSidebarOpen(false)}
                            className={cn(
                              "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500",
                              pathname === child.href ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
                            )}
                            aria-label={child.name}
                          >
                            <span className="w-4 h-px bg-slate-600 mr-3"></span>
                            <span>{child.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                item.href &&
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500",
                    pathname === item.href ? "bg-slate-800 text-white" : "text-slate-300 hover:text-white"
                  )}
                  aria-label={item.name}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-400">
                © 2024 Talimat Platformu
              </div>
              {user && (
                  <button
                    onClick={() => {
                      clearUser();
                      router.push('/login');
                    }}
                    className="flex items-center space-x-1 p-1 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Çıkış yap"
                  >
                    <LogOut className="h-3 w-3" />
                  </button>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="bg-background shadow-sm border-b border-border">
          <div className="flex items-center justify-between px-6 h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden p-2 rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                aria-label="Menüyü aç"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-semibold text-foreground">
                {navigation.find(item => item.href === pathname)?.name ||
                 navigation.find(item => item.children?.some(child => child.href === pathname))?.name ||
                 'Dashboard'}
              </h1>
            </div>
            <div className="flex items-center space-x-4" suppressHydrationWarning>
              <TenantSelector />
              {mounted && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push('/dashboard/profile')}>
                      Profil
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      clearUser();
                      router.push('/login');
                    }}>
                      Çıkış Yap
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 bg-muted/40">
          {children}
        </main>
      </div>
    </div>
  );
}
