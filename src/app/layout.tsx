import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from '@/contexts/user-context';
import { TenantProvider } from '@/contexts/tenant-context';
import { ThemeProvider } from "@/components/theme-provider";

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
    <html lang="tr" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider>
          <UserProvider>
            <TenantProvider>
              {children}
            </TenantProvider>
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
