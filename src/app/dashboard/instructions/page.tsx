"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTenant } from "@/contexts/tenant-context";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Plus, FileText, Grid, List } from "lucide-react";
import InstructionCard from "@/components/instructions/InstructionCard";
import InstructionsTable from "@/components/instructions/InstructionsTable";
import PageHeader from "@/components/ui/page-header";
import SearchBar from "@/components/ui/search-bar";

interface Instruction {
  id: string;
  code: string;
  title: string;
  createdAt: string;
  departments: Array<{
    department: {
      name: string;
    };
  }>;
}

export default function InstructionListPage() {
  const { activeTenant } = useTenant();
  const [instructions, setInstructions] = useState<Instruction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    if (activeTenant) {
      fetchInstructions();
    }
  }, [activeTenant]);

  const fetchInstructions = async () => {
    try {
      const response = await fetch(`/api/instructions?tenantId=${activeTenant?.id}`);
      if (response.ok) {
        const data = await response.json();
        setInstructions(data);
      }
    } catch (error) {
      console.error('Failed to fetch instructions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInstructions = instructions.filter(instruction =>
    instruction.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    instruction.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    instruction.departments.some(dept => 
      dept.department.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (!activeTenant) {
    return (
      <main className="min-h-screen bg-slate-100">
        <PageHeader
          title="Talimatlar"
          subtitle="Lütfen işlem yapmak için bir firma seçin."
        />
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100">
        <PageHeader
          title="Talimatlar"
          subtitle="Talimatlar yükleniyor..."
          ctaHref="/dashboard/instructions/new"
          ctaText="Yeni Talimat"
        />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <PageHeader
          title="Talimatlar"
          subtitle={`${filteredInstructions.length} talimat bulundu`}
          ctaHref="/dashboard/instructions/new"
          ctaText="Yeni Talimat"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Talimat kodu, başlık veya departman ara..."
            />
          </div>
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm p-1 rounded-lg border border-slate-200/50">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-8"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-8"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {filteredInstructions.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/50">
            <CardContent className="text-center py-8">
              <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {searchTerm ? "Aramanıza uygun talimat bulunamadı" : "Henüz talimat eklenmemiş."}
              </h3>
              <p className="text-slate-600 mb-6">
                {searchTerm ? "Farklı bir arama terimi deneyin." : "İlk talimatınızı oluşturarak başlayın."}
              </p>
              {!searchTerm && (
                <Link 
                  href="/dashboard/instructions/new"
                  className={cn(buttonVariants({ variant: "default" }))}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  İlk Talimatı Oluştur
                </Link>
              )}
            </CardContent>
          </Card>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredInstructions.map((ins) => (
              <InstructionCard
                key={ins.id}
                id={ins.id}
                code={ins.code}
                date={new Date(ins.createdAt).toLocaleDateString("tr-TR")}
                title={ins.title}
                category={ins.departments.length === 0
                  ? "Genel"
                  : ins.departments
                      .map((d) => d.department?.name)
                      .filter(Boolean)
                      .join(", ")}
                href={`/dashboard/instructions/${ins.id}`}
              />
            ))}
          </div>
        ) : (
          <InstructionsTable instructions={filteredInstructions} />
        )}
      </div>
    </main>
  );
}
