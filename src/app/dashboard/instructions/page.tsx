"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTenant } from "@/contexts/tenant-context";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Plus, FileText, Grid, List, ArrowUpDown, Calendar, RotateCcw } from "lucide-react";
import InstructionCard from "@/components/instructions/InstructionCard";
import InstructionsTable from "@/components/instructions/InstructionsTable";
import FilterPanel from "@/components/instructions/FilterPanel";
import PageHeader from "@/components/ui/page-header";
import SearchBar from "@/components/ui/search-bar";

interface Instruction {
  id: string;
  code: string;
  title: string;
  createdAt: string;
  departments: string[];
}

export default function InstructionListPage() {
  const { activeTenant } = useTenant();
  const [instructions, setInstructions] = useState<Instruction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<"title" | "date" | "code">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    department: "",
    dateRange: "",
    code: ""
  });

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

  const handleSort = (field: "title" | "date" | "code") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
  };

  const getDepartments = () => {
    const departments = new Set<string>();
    instructions.forEach(instruction => {
      instruction.departments.forEach(dept => {
        if (dept) {
          departments.add(dept);
        }
      });
    });
    return Array.from(departments).sort();
  };

  const filteredAndSortedInstructions = instructions
    .filter(instruction => {
      const matchesSearch = 
        instruction.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        instruction.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        instruction.departments.some(dept => 
          dept.toLowerCase().includes(searchTerm.toLowerCase())
        );
      
      const matchesDepartment = !filters.department || 
        instruction.departments.includes(filters.department);
      
      const matchesCode = !filters.code || 
        instruction.code.toLowerCase().includes(filters.code.toLowerCase());
      
      return matchesSearch && matchesDepartment && matchesCode;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case "title":
          comparison = a.title.localeCompare(b.title, "tr");
          break;
        case "date":
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "code":
          comparison = a.code.localeCompare(b.code, "tr");
          break;
      }
      
      return sortOrder === "asc" ? comparison : -comparison;
    });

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
        <div className="max-w-screen-xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 rounded-xl overflow-hidden">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-slate-200 rounded-xl animate-pulse"></div>
                        <div>
                          <div className="h-4 w-16 bg-slate-200 rounded animate-pulse mb-2"></div>
                          <div className="h-3 w-12 bg-slate-200 rounded animate-pulse"></div>
                        </div>
                      </div>
                      <div className="h-6 w-6 bg-slate-200 rounded-full animate-pulse"></div>
                    </div>
                    <div className="h-5 w-full bg-slate-200 rounded animate-pulse"></div>
                    <div className="h-4 w-3/4 bg-slate-200 rounded animate-pulse"></div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="h-4 w-20 bg-slate-200 rounded animate-pulse"></div>
                      <div className="h-6 w-6 bg-slate-200 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="max-w-screen-xl mx-auto px-6 py-6">
        <PageHeader
          title="Talimatlar"
          subtitle={`${filteredAndSortedInstructions.length} talimat bulundu`}
        />
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <Link
            href="/dashboard/instructions/new"
            className={cn(buttonVariants({ variant: "default" }), "h-10 px-4")}
          >
            <Plus className="h-4 w-4 mr-2" />
            Yeni Talimat
          </Link>
          <Link
            href="/dashboard/instructions/import"
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            <Upload className="h-4 w-4 mr-2" />
            Toplu Yükle
          </Link>
          <Link
            href="/dashboard/instructions/upload" // Assuming this is the new consolidated upload center
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            <FileText className="h-4 w-4 mr-2" />
            Talimat Yükle
          </Link>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 pb-8">
        {/* Search and Controls Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6 hover:shadow-md transition-all duration-300">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Talimat kodu, başlık veya departman ara..."
                onFilterClick={() => setIsFilterOpen(true)}
              />
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSort("date")}
                className={cn(
                  "h-10 px-4 transition-all duration-200 font-medium",
                  sortBy === "date" && "bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm"
                )}
                aria-label="Tarihe göre sırala"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Tarih
                <ArrowUpDown className="h-3 w-3 ml-1" />
              </Button>
              <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-200 shadow-sm">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="h-8 data-[state=on]:bg-indigo-600 data-[state=on]:text-white transition-all duration-200"
                  aria-label="Grid görünümü"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="h-8 data-[state=on]:bg-indigo-600 data-[state=on]:text-white transition-all duration-200"
                  aria-label="Liste görünümü"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {filteredAndSortedInstructions.length === 0 ? (
          <Card className="bg-white border border-slate-200 shadow-sm rounded-xl hover:shadow-md transition-all duration-300">
            <CardContent className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                <FileText className="h-10 w-10 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">
                {searchTerm || filters.department || filters.code ? "Aramanıza uygun talimat bulunamadı" : "Henüz talimat eklenmemiş"}
              </h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
                {searchTerm || filters.department || filters.code ? "Filtreleri temizlemeyi veya arama terimlerinizi değiştirmeyi deneyin." : "İlk talimatınızı oluşturarak başlayın."}
              </p>
              {!searchTerm && !filters.department && !filters.code && (
                <Link 
                  href="/dashboard/instructions/new"
                  className={cn(buttonVariants({ variant: "default" }), "bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all duration-200 px-6 py-3 rounded-xl font-medium")}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  İlk Talimatı Oluştur
                </Link>
              )}
              {(searchTerm || filters.department || filters.code) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setFilters({ department: "", dateRange: "", code: "" });
                  }}
                  className="px-6 py-3 rounded-xl font-medium hover:bg-slate-50 transition-all duration-200"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Filtreleri Temizle
                </Button>
              )}
            </CardContent>
          </Card>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedInstructions.map((ins) => (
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
          <InstructionsTable instructions={filteredAndSortedInstructions} />
        )}
      </div>

      {/* Filter Panel */}
      <FilterPanel
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onFilterChange={handleFilterChange}
        departments={getDepartments()}
      />
    </main>
  );
}
