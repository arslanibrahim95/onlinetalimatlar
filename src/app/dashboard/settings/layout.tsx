'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building, Lock, Users, Bell, Zap, FileArchive, Settings2, Computer, Layers } from 'lucide-react';
import PageHeader from '@/components/ui/page-header';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Firma Bilgileri', href: '/dashboard/settings/company-info', icon: Building, exact: true },
  { name: 'Görünüm', href: '/dashboard/settings/appearance', icon: Computer },
  { name: 'Güvenlik', href: '/dashboard/settings/security', icon: Lock },
  { name: 'Kullanıcılar & Roller', href: '/dashboard/settings/users', icon: Users },
  { name: 'Departman Yönetimi', href: '/dashboard/settings/departments', icon: Layers },
  { name: 'Bildirimler', href: '/dashboard/settings/notifications', icon: Bell },
  { name: 'Entegrasyonlar', href: '/dashboard/settings/integrations', icon: Zap },
  { name: 'Sistem', href: '/dashboard/settings/system', icon: Settings2 },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Ayarlar"
        subtitle="Kuruluş, görünüm, güvenlik ve entegrasyon ayarlarınızı yönetin."
      />
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-5">
        <aside className="lg:col-span-1">
          <nav className="space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'group flex items-center rounded-md px-3 py-2 text-sm font-medium',
                  (item.exact ? pathname === item.href : pathname.startsWith(item.href))
                    ? 'bg-muted text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-accent-foreground'
                )}
              >
                <item.icon
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    (item.exact ? pathname === item.href : pathname.startsWith(item.href))
                      ? 'text-primary'
                      : 'text-muted-foreground group-hover:text-accent-foreground'
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
              </Link>
            ))}
          </nav>
        </aside>
        <div className="lg:col-span-4">{children}</div>
      </div>
    </div>
  );
}
