import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from '@/contexts/user-context';
import { TenantProvider } from '@/contexts/tenant-context';

export const metadata: Metadata = {
  title: "Talimat Platformu",
  description: "İş güvenliği talimatlarının dijital yönetim platformu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-slate-100 text-slate-900">
        <UserProvider>
          <TenantProvider>
            {children}
          </TenantProvider>
        </UserProvider>
      </body>
    </html>
  );
}
