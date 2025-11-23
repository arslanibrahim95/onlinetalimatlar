'use client';

import { Progress } from '@/components/ui/progress';

interface ReaderProgressProps {
  currentSection: number;
  totalSections: number;
}

export default function ReaderProgress({ currentSection, totalSections }: ReaderProgressProps) {
  const progress = (currentSection / totalSections) * 100;

  return (
    <div className="p-4 space-y-2">
      <Progress value={progress} className="h-2 transition-all duration-300 ease-in-out" />
      <div className="text-xs text-muted-foreground flex justify-between">
        <span>Bölüm {currentSection} / {totalSections}</span>
        <span>%{progress.toFixed(0)}</span>
      </div>
    </div>
  );
}
