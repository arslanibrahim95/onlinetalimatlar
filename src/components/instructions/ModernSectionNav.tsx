"use client";

import { useState, useEffect } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SectionNavProps {
  sections: Array<{
    id: string;
    title: string;
    content: string;
  }>;
  currentSection: number;
  onSectionChange: (index: number) => void;
  completedSections: Set<number>;
}

export default function ModernSectionNav({
  sections,
  currentSection,
  onSectionChange,
  completedSections
}: SectionNavProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 200);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const nextSection = () => {
    if (currentSection < sections.length - 1) {
      onSectionChange(currentSection + 1);
    }
  };

  const prevSection = () => {
    if (currentSection > 0) {
      onSectionChange(currentSection - 1);
    }
  };

  return (
    <div className={cn(
      "fixed right-6 top-1/2 transform -translate-y-1/2 z-50 transition-all duration-300",
      isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-20 pointer-events-none"
    )}>
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200 p-3">
        {/* Current Section Info */}
        <div className="text-center mb-3 px-2">
          <div className="text-xs text-slate-600 mb-1">
            {currentSection + 1} / {sections.length}
          </div>
          <div className="text-sm font-semibold text-slate-900 truncate max-w-32">
            {sections[currentSection]?.title}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={prevSection}
            disabled={currentSection === 0}
            className="w-full rounded-xl transition-all duration-200 hover:bg-slate-50"
          >
            <ChevronUp className="h-4 w-4" />
          </Button>

          {/* Section Indicators */}
          <div className="space-y-1 py-2">
            {sections.map((_, index) => (
              <button
                key={index}
                onClick={() => onSectionChange(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-200 mx-auto block",
                  index === currentSection
                    ? "bg-indigo-600 w-6"
                    : completedSections.has(index)
                    ? "bg-green-500"
                    : "bg-slate-300 hover:bg-slate-400"
                )}
                title={sections[index]?.title}
              />
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={nextSection}
            disabled={currentSection === sections.length - 1}
            className="w-full rounded-xl transition-all duration-200 hover:bg-slate-50"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}