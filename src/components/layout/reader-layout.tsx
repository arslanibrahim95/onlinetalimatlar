'use client';

import type { ReactNode } from "react";

export default function ReaderLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
