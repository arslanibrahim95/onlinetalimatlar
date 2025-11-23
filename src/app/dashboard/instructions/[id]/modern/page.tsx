"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import type { InstructionSection } from "@/lib/instruction-parser";
import { InstructionReaderLazy } from "@/components/features/instruction-reader/lazy";
import { Button } from "@/components/ui/button";

interface Instruction {
  id: string;
  code: string;
  title: string;
  rawContent: string;
  sections: InstructionSection[];
  version?: string;
  createdAt: string;
  updatedAt: string;
  departments: string[];
  sourceFile?: string;
}

export default function ModernInstructionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [instruction, setInstruction] = useState<Instruction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchInstruction();
    }
  }, [params.id]);

  const fetchInstruction = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/instructions/${params.id}`);
      if (!response.ok) throw new Error("Talimat yüklenemedi.");
      const data = await response.json();
      setInstruction(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Bir hata oluştu.");
      router.push("/dashboard/instructions");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    toast.success("Talimat başarıyla tamamlandı!", {
      description: "Listeye yönlendiriliyorsunuz...",
      duration: 3000,
    });
    setTimeout(() => router.push("/dashboard/instructions"), 2500);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-background/80 flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!instruction) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Talimat bulunamadı.</p>
        <Button onClick={() => router.push("/dashboard/instructions")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Talimat listesine dön
        </Button>
      </div>
    );
  }

  return (
    <InstructionReaderLazy
      sections={instruction.sections}
      rawContent={instruction.rawContent}
      instructionId={instruction.id}
      instructionCode={instruction.code}
      instructionTitle={instruction.title}
      departments={instruction.departments}
      updatedAt={instruction.createdAt}
      version={instruction.version ?? "1.0"}
      sourceFile={instruction.sourceFile}
      onComplete={({ instructionId, duration }) => {
        handleComplete();
      }}
    />
  );
}
