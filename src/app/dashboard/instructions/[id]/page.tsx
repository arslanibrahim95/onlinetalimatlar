// src/app/dashboard/instructions/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft, Pencil } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { InstructionReaderLazy } from "@/components/features/instruction-reader/lazy";
import type { InstructionSection } from "@/lib/instruction-parser";
import PageHeader from "@/components/ui/page-header";
import { DeleteInstructionDialog } from "@/components/instructions/DeleteInstructionDialog";

// A more detailed interface for the instruction page
interface Instruction {
  id: string;
  code: string;
  title: string;
  rawContent: string;
  sections: InstructionSection[];
  version?: string;
  updatedAt: string;
  departments: string[];
  sourceFile?: string;
}

export default function InstructionDetailPage() {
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
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Talimat yüklenemedi.");
      }
      const data = await response.json();
      setInstruction(data);
    } catch (error) {
      console.error("Failed to fetch instruction:", error);
      toast.error(error instanceof Error ? error.message : "Bilinmeyen bir hata oluştu.");
      router.push("/dashboard/instructions");
    } finally {
      setLoading(false);
    }
  };

  const handleInstructionComplete = (log: { instructionId: string, duration: number }) => {
    console.log("Instruction completed:", log);
    // TODO: Send read log to the backend API
    toast.success("Talimat okundu olarak işaretlendi!", {
      description: `Okuma süreniz: ${log.duration} saniye. Yönlendiriliyorsunuz...`,
      duration: 3000,
    });
    setTimeout(() => router.push("/dashboard/instructions"), 2500);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!instruction) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-center">
        <p className="text-lg text-muted-foreground mb-4">Talimat bulunamadı veya yüklenemedi.</p>
        <Link href="/dashboard/instructions" className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Talimat Listesine Geri Dön
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={instruction.title}
        description={`Kod: ${instruction.code}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/dashboard/instructions/${instruction.id}/edit`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Düzenle
            </Link>
            <DeleteInstructionDialog
              instructionId={instruction.id}
              instructionCode={instruction.code}
              instructionTitle={instruction.title}
              onDeleted={() => router.push("/dashboard/instructions")}
            />
          </div>
        }
      />

      <InstructionReaderLazy
        sections={instruction.sections}
        rawContent={instruction.rawContent}
        instructionId={instruction.id}
        instructionCode={instruction.code}
        instructionTitle={instruction.title}
        version={instruction.version}
        updatedAt={instruction.updatedAt}
        departments={instruction.departments}
        sourceFile={instruction.sourceFile}
        shareUrl={undefined}
        onComplete={handleInstructionComplete}
      />
    </div>
  );
}
