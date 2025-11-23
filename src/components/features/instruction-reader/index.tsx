// src/components/features/instruction-reader/index.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSwipeable } from "react-swipeable";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import {
  parseInstructionSections,
  type InstructionSection,
} from "@/lib/instruction-parser";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

import { ReaderToolbar } from "./components/ReaderToolbar";
import { SectionNav } from "./components/SectionNav";
import { MetaPanel } from "./components/MetaPanel";

export interface InstructionReaderProps {
  sections?: InstructionSection[];
  rawContent?: string;
  instructionId: string;
  instructionCode: string;
  instructionTitle: string;
  departments?: string[];
  updatedAt?: string;
  version?: string;
  sourceFile?: string;
  shareUrl?: string;
  onComplete?: (log: { instructionId: string; duration: number }) => void;
}

export function InstructionReader({
  sections: providedSections,
  rawContent = "",
  instructionId,
  instructionCode,
  instructionTitle,
  departments = [],
  updatedAt,
  version = "1.0",
  sourceFile,
  shareUrl,
  onComplete,
}: InstructionReaderProps) {
  const [fontScale, setFontScale] = useState(1);
  const [activeSectionId, setActiveSectionId] = useState<string>("");
  const [visitedSections, setVisitedSections] = useState<Set<string>>(new Set());
  const [isNavOpen, setIsNavOpen] = useState(false);
  const startTime = useRef(Date.now());
  const contentScrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const sections = useMemo(() => {
    if (providedSections && providedSections.length > 0) {
      return normalizeSections(providedSections);
    }
    if (rawContent) {
      return parseInstructionSections(stripHtml(rawContent));
    }
    return [];
  }, [providedSections, rawContent]);

  useEffect(() => {
    if (sections.length === 0) return;
    const firstSectionId = sections[0].id;
    setActiveSectionId(firstSectionId);
    setVisitedSections(new Set([firstSectionId]));
  }, [sections]);

  useEffect(() => {
    const scrollContainer = contentScrollRef.current;
    if (!scrollContainer) return;

    const handleScroll = () => {
      const scrollOffset = scrollContainer.scrollTop + 160;
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        const element = sectionRefs.current[section.id];
        if (element && element.offsetTop <= scrollOffset) {
          if (section.id !== activeSectionId) {
            setActiveSectionId(section.id);
            setVisitedSections((prev) => new Set(prev).add(section.id));
          }
          break;
        }
      }
    };

    scrollContainer.addEventListener("scroll", handleScroll, { passive: true });
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, [sections, activeSectionId]);

  const scrollToSection = (sectionId: string) => {
    const element = sectionRefs.current[sectionId];
    if (element && contentScrollRef.current) {
      contentScrollRef.current.scrollTo({
        top: element.offsetTop - 120,
        behavior: "smooth",
      });
    }
    setIsNavOpen(false);
  };

  const goToAdjacentSection = (offset: number) => {
    const currentIndex = sections.findIndex((section) => section.id === activeSectionId);
    const targetIndex = currentIndex + offset;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    scrollToSection(sections[targetIndex].id);
  };

  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => goToAdjacentSection(1),
    onSwipedRight: () => goToAdjacentSection(-1),
    trackTouch: true,
    preventDefaultTouchmoveEvent: true,
  });

  const progressPercentage =
    sections.length > 0 ? (visitedSections.size / sections.length) * 100 : 0;
  const allSectionsVisited = sections.length > 0 && visitedSections.size === sections.length;
  const currentSectionIndex = sections.findIndex((section) => section.id === activeSectionId);

  const handleComplete = () => {
    const duration = Math.round((Date.now() - startTime.current) / 1000);
    if (onComplete) {
      onComplete({ instructionId, duration });
    } else {
      toast.success("Talimat okundu!", {
        description: `Okuma süresi: ${duration} saniye`,
      });
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-background text-foreground">
      <aside className="hidden lg:flex w-[260px] flex-col border-r border-border bg-card/80 backdrop-blur">
        <div className="sticky top-0 max-h-screen overflow-y-auto p-4">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            İçindekiler
          </p>
          <SectionNav
            sections={sections}
            activeSectionId={activeSectionId}
            visitedSections={visitedSections}
            onSectionClick={scrollToSection}
          />
        </div>
      </aside>

      <Drawer open={isNavOpen} onOpenChange={setIsNavOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>İçindekiler</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-6">
            <SectionNav
              sections={sections}
              activeSectionId={activeSectionId}
              visitedSections={visitedSections}
              onSectionClick={scrollToSection}
            />
          </div>
        </DrawerContent>
      </Drawer>

      <div className="flex flex-1 flex-col overflow-hidden">
        <ReaderToolbar
          instructionCode={instructionCode}
          instructionTitle={instructionTitle}
          departments={departments}
          updatedAt={updatedAt}
          progressPercentage={progressPercentage}
          currentSection={Math.max(currentSectionIndex, 0)}
          totalSections={sections.length}
          onToggleNav={() => setIsNavOpen(true)}
          onZoomIn={() => setFontScale((value) => Math.min(1.5, value + 0.1))}
          onZoomOut={() => setFontScale((value) => Math.max(0.8, value - 0.1))}
        />

        <main
          ref={contentScrollRef}
          className="flex-1 overflow-y-auto"
          style={{ fontSize: `${fontScale}rem` }}
          {...swipeHandlers}
        >
          <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-8">
            {sections.map((section) => (
              <article
                key={section.id}
                id={section.id}
                ref={(element) => {
                  sectionRefs.current[section.id] = element;
                }}
                className="mb-12 scroll-mt-36"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {String(section.order).padStart(2, "0")}
                </p>
                {section.title && (
                  <h2 className="mt-2 text-2xl font-semibold text-foreground">
                    {section.title}
                  </h2>
                )}
                <div className="mt-4 space-y-4 text-base leading-7 text-foreground">
                  {formatContent(section.content).map((block, index) =>
                    block.type === "list" ? (
                      <ul key={index} className="ml-5 list-disc space-y-2 text-foreground/90">
                        {block.items.map((item, itemIndex) => (
                          <li key={itemIndex}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p key={index}>{block.text}</p>
                    ),
                  )}
                </div>
              </article>
            ))}

            <div className="flex flex-col gap-3 border-t border-border/60 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <Button
                variant="outline"
                onClick={() => goToAdjacentSection(-1)}
                disabled={currentSectionIndex <= 0}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Önceki Bölüm
              </Button>
              <Button
                variant="default"
                onClick={() => goToAdjacentSection(1)}
                disabled={currentSectionIndex >= sections.length - 1}
                className="w-full sm:w-auto"
              >
                Sonraki Bölüm
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            {allSectionsVisited && (
              <div className="mt-10 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-6 text-center">
                <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-200">
                  Tüm bölümleri tamamladınız
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Talimatı okuduğunuzu ve anladığınızı onaylayabilirsiniz.
                </p>
                <Button
                  onClick={handleComplete}
                  size="lg"
                  className="mt-4 bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <Check className="mr-2 h-4 w-4" />
                  Okudum ve Anladım
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>

      <aside className="hidden xl:flex w-[300px] flex-col border-l border-border bg-card/70 p-4">
        <MetaPanel
          instructionCode={instructionCode}
          version={version}
          updatedAt={updatedAt}
          departments={departments}
          sourceFile={sourceFile}
          shareUrl={shareUrl}
          progressPercentage={progressPercentage}
        />
      </aside>
    </div>
  );
}

function normalizeSections(sections: InstructionSection[]): InstructionSection[] {
  return sections.map((section, index) => ({
    id: section.id || `section-${index + 1}`,
    order: section.order ?? index + 1,
    title: section.title || `Bölüm ${index + 1}`,
    content: section.content || "",
  }));
}

function stripHtml(value: string): string {
  if (!value) return "";
  return value.replace(/<[^>]+>/g, "\n").replace(/\n{3,}/g, "\n\n");
}

function formatContent(content: string): Array<{ type: "paragraph"; text: string } | { type: "list"; items: string[] }> {
  const lines = content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const blocks: Array<{ type: "paragraph"; text: string } | { type: "list"; items: string[] }> = [];
  let paragraphAccumulator: string[] = [];
  let listAccumulator: string[] = [];

  const flushParagraph = () => {
    if (paragraphAccumulator.length) {
      blocks.push({ type: "paragraph", text: paragraphAccumulator.join(" ") });
      paragraphAccumulator = [];
    }
  };

  const flushList = () => {
    if (listAccumulator.length) {
      blocks.push({ type: "list", items: [...listAccumulator] });
      listAccumulator = [];
    }
  };

  lines.forEach((line) => {
    if (/^[-*•]\s+/.test(line)) {
      flushParagraph();
      listAccumulator.push(line.replace(/^[-*•]\s+/, "").trim());
    } else if (/^\d+\.\s+/.test(line)) {
      flushParagraph();
      listAccumulator.push(line.replace(/^\d+\.\s+/, "").trim());
    } else {
      flushList();
      paragraphAccumulator.push(line);
    }
  });

  flushParagraph();
  flushList();

  if (blocks.length === 0 && content.trim()) {
    blocks.push({ type: "paragraph", text: content.trim() });
  }

  return blocks;
}
