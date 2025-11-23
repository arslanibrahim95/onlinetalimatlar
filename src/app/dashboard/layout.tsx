'use client';

import type { ReactNode } from "react";
import AdminLayout from "@/components/layout/admin-layout";
import { Toaster } from "sonner";
import CommandPalette from "@/components/CommandPalette";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AdminLayout>{children}</AdminLayout>
      <Toaster />
      <CommandPalette />
    </>
  );
}