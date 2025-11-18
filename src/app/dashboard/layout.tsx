'use client';

import type { ReactNode } from "react";
import AppShell from "@/components/layout/app-shell";
import { TenantProvider } from "@/contexts/tenant-context";
import { Toaster } from "sonner";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <TenantProvider>
      <AppShell>{children}</AppShell>
      <Toaster />
    </TenantProvider>
  );
}