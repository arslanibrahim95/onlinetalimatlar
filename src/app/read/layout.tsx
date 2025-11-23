'use client';

import type { ReactNode } from "react";
import ReaderLayout from "@/components/layout/reader-layout";

export default function ReadGroupLayout({ children }: { children: ReactNode }) {
  return (
    <ReaderLayout>
      {children}
    </ReaderLayout>
  );
}
