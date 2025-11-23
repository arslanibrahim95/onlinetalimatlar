// src/components/features/instruction-reader/components/ReaderToolbar.tsx
'use client';

import { memo } from "react";
import { useTheme } from "next-themes";
import { List, Sun, Moon, ZoomIn, ZoomOut, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface ReaderToolbarProps {
  instructionCode: string;
  instructionTitle: string;
  departments: string[];
  updatedAt?: string;
  progressPercentage: number;
  currentSection: number;
  totalSections: number;
  onToggleNav: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

function ReaderToolbarComponent({
  instructionCode,
  instructionTitle,
  departments,
  updatedAt,
  progressPercentage,
  currentSection,
  totalSections,
  onToggleNav,
  onZoomIn,
  onZoomOut,
}: ReaderToolbarProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-muted-foreground tracking-widest">
            <Badge variant="outline" className="rounded-full border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-100">
              {instructionCode}
            </Badge>
            {totalSections > 0 && (
              <span className="text-muted-foreground">
                Bölüm {currentSection + 1}/{totalSections}
              </span>
            )}
          </div>
          <h1 className="text-xl font-semibold leading-tight text-foreground md:text-2xl">
            {instructionTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {departments.slice(0, 3).map((dept) => (
              <span key={dept} className="rounded-full bg-muted px-2 py-1">
                {dept}
              </span>
            ))}
            {departments.length > 3 && (
              <span className="rounded-full bg-muted px-2 py-1">
                +{departments.length - 3}
              </span>
            )}
            {updatedAt && (
              <span className="flex items-center gap-1 text-muted-foreground">
                · Güncellendi {new Date(updatedAt).toLocaleDateString("tr-TR")}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 lg:justify-end print:hidden">
          <Button variant="outline" size="icon" className="lg:hidden" onClick={onToggleNav} aria-label="İçindekiler">
            <List size={16} />
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={onZoomOut} aria-label="Metni küçült">
              <ZoomOut size={16} />
            </Button>
            <Button variant="ghost" size="icon" onClick={onZoomIn} aria-label="Metni büyüt">
              <ZoomIn size={16} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Tema değiştir"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.print()}
              aria-label="Yazdır"
            >
              <Printer size={16} />
            </Button>
          </div>
        </div>
      </div>
      <div className="px-4 pb-3">
        <Progress value={progressPercentage} className="h-1.5" />
      </div>
    </div>
  );
}

export const ReaderToolbar = memo(ReaderToolbarComponent);
