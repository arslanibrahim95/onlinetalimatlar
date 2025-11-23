"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { InstructionReader } from "@/components/features/instruction-reader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Instruction {
  id: string;
  code: string;
  title: string;
  htmlBody: string;
  createdAt: string;
  departments: Array<{
    department: {
      name: string;
    };
  }>;
}

// Helper function to parse HTML content into sections
function parseSections(htmlBody: string, instructionTitle?: string): Array<{ id: string; title: string; content: string }> {
  const temp = document.createElement('div');
  temp.innerHTML = htmlBody;
  
  const sections: Array<{ id: string; title: string; content: string }> = [];
  const headings = temp.querySelectorAll('h2, h3, h4');
  
  headings.forEach((heading, index) => {
    const title = heading.textContent?.trim() || `Bölüm ${index + 1}`;
    const id = `section-${index + 1}`;
    heading.id = id;
    
    let content = '';
    let nextElement = heading.nextElementSibling;
    
    while (nextElement && !nextElement.matches('h2, h3, h4')) {
      content += nextElement.outerHTML || nextElement.textContent || '';
      nextElement = nextElement.nextElementSibling;
    }
    
    if (content) {
      sections.push({
        id,
        title,
        content: content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
      });
    }
  });
  
  // If no sections found, create one from the entire content
  if (sections.length === 0) {
    const cleanText = htmlBody.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    sections.push({
      id: 'section-1',
      title: instructionTitle || 'Talimat İçeriği',
      content: cleanText
    });
  }
  
  return sections;
}

export default function ModernInstructionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [instruction, setInstruction] = useState<Instruction | null>(null);
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState<Array<{ id: string; title: string; content: string }>>([]);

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
      
      // Parse sections from HTML content
      const parsedSections = parseSections(data.htmlBody || '');
      setSections(parsedSections);
    } catch (error) {
      console.error("Failed to fetch instruction:", error);
      toast.error(error instanceof Error ? error.message : "Bir hata oluştu.");
      router.push("/dashboard/instructions");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      // Record reading completion
      const response = await fetch(`/api/instructions/${params.id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (response.ok) {
        toast.success("Talimat başarıyla tamamlandı!", {
          description: "Listeye yönlendiriliyorsunuz...",
          duration: 3000,
        });
        setTimeout(() => {
          router.push("/dashboard/instructions");
        }, 2500);
      } else {
        throw new Error("Tamamlanamadı");
      }
    } catch (error) {
      console.error("Completion failed:", error);
      toast.error("Tamamlanırken bir hata oluştu");
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-slate-50 flex items-center justify-center z-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-600">Talimat yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!instruction) {
    return (
      <div className="fixed inset-0 bg-slate-50 flex items-center justify-center z-50">
        <div className="text-center">
          <p className="text-slate-600 mb-4">Talimat bulunamadı.</p>
          <Button 
            onClick={() => router.push("/dashboard/instructions")}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri Dön
          </Button>
        </div>
      </div>
    );
  }

  return (
    <InstructionReader
      rawContent={instruction.htmlBody || ""}
      instructionId={instruction.id}
      instructionCode={instruction.code}
      instructionTitle={instruction.title}
      departments={instruction.departments.map(d => d.department.name)}
      updatedAt={instruction.createdAt}
      version={"1.0"}
      onComplete={({ instructionId, duration }) => handleComplete()}
    />
  );
}
