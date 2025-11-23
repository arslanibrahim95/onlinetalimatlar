// src/components/features/instruction-reader/components/SectionNav.tsx
'use client';

import { memo } from "react";
import type { InstructionSection } from "@/lib/instruction-parser";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface SectionNavProps {
  sections: InstructionSection[];
  activeSectionId: string;
  visitedSections: Set<string>;
  onSectionClick: (sectionId: string) => void;
}

function SectionNavComponent({ sections, activeSectionId, visitedSections, onSectionClick }: SectionNavProps) {
  return (
    <nav className="space-y-1">
      {sections.map((section) => (
        <button
          key={section.id}
          onClick={() => onSectionClick(section.id)}
          className={cn(
            "group w-full flex items-center rounded-lg px-3 py-2 text-sm transition-colors duration-200",
            activeSectionId === section.id
              ? "bg-indigo-50 text-indigo-700 font-semibold dark:bg-indigo-500/10 dark:text-indigo-100"
              : "text-muted-foreground hover:bg-muted"
          )}
        >
          <span className={cn(
            "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs mr-3 transition-colors",
            visitedSections.has(section.id)
              ? "bg-emerald-500 text-white"
              : activeSectionId === section.id
                ? "bg-indigo-600 text-white"
                : "bg-muted text-muted-foreground"
          )}>
            {visitedSections.has(section.id) ? <Check size={14} /> : section.order}
          </span>
          <span className="truncate text-left">{section.title || `Bölüm ${section.order}`}</span>
        </button>
      ))}
    </nav>
  );
}

export const SectionNav = memo(SectionNavComponent);
