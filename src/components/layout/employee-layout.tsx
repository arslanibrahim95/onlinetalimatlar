'use client';

import Link from 'next/link';
import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, History, User, QrCode } from 'lucide-react';

const navigation = [
  { name: 'Talimatlarım', href: '/my-instructions', icon: Home },
  { name: 'Okuma Geçmişim', href: '/my-read-history', icon: History },
  { name: 'QR ile Oku', href: '/qr-reader', icon: QrCode },
  { name: 'Profilim', href: '/my-profile', icon: User },
];

export default function EmployeeLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow">{children}</main>
      <footer className="sticky bottom-0 z-10 border-t bg-background">
        <nav className="flex items-center justify-around p-2">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-md p-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                pathname === item.href && 'text-primary'
              )}
            >
              <item.icon className="h-6 w-6" />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
