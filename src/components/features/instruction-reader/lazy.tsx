'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

import type { InstructionReaderProps } from './index';

const Reader = dynamic(() => import('./index').then(mod => mod.InstructionReader), {
  ssr: false,
  loading: () => <ReaderSkeleton />,
});

export function InstructionReaderLazy(props: InstructionReaderProps) {
  return (
    <Suspense fallback={<ReaderSkeleton />}>
      <Reader {...props} />
    </Suspense>
  );
}

function ReaderSkeleton() {
  return (
    <div className="flex h-[60vh] items-center justify-center rounded-xl border border-border bg-card">
      <div className="space-y-2 text-center">
        <div className="h-3 w-48 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-64 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-56 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
