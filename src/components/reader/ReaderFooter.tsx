'use client';

import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';

interface ReaderFooterProps {
  onNext: () => void;
  onPrev: () => void;
  onComplete: () => void;
  isFirstSection: boolean;
  isLastSection: boolean;
  completeDisabled?: boolean;
}

export default function ReaderFooter({ onNext, onPrev, onComplete, isFirstSection, isLastSection, completeDisabled }: ReaderFooterProps) {
  return (
    <footer className="sticky bottom-0 z-10 p-4">
      <div className="mx-auto max-w-3xl rounded-lg border bg-background/80 p-2 shadow-lg backdrop-blur-sm">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrev}
            disabled={isFirstSection}
            aria-label="Previous Section"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>

          {isLastSection ? (
            <Button onClick={onComplete} className="w-full" disabled={Boolean(completeDisabled)}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Okudum / Anladım
            </Button>
          ) : (
            <Button onClick={onNext} className="w-full">
              Sonraki Bölüm
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </footer>
  );
}
