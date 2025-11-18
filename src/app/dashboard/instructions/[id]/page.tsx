"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ArrowLeft, RefreshCw, Eye, EyeOff, Download, Share2, Printer, FileText, Calendar, Building2, Tag, Settings, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { generateInstructionHtmlWithAI } from "@/lib/ai/instruction-formatter";

interface Instruction {
  id: string;
  code: string;
  title: string;
  htmlBody: string;
  contentHtml: string | null;
  createdAt: string;
  departments: Array<{
    department: {
      name: string;
    };
  }>;
  instructionFiles: Array<{
    fileAsset: {
      originalName: string;
      mimeType: string;
    };
  }>;
}

export default function InstructionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [instruction, setInstruction] = useState<Instruction | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiEnhancing, setAiEnhancing] = useState(false);
  const [showHtml, setShowHtml] = useState(false);
  const [isPrintMode, setIsPrintMode] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchInstruction();
    }
  }, [params.id]);

  const fetchInstruction = async () => {
    try {
      const response = await fetch(`/api/instructions/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setInstruction(data);
      } else {
        toast.error("Talimat bulunamadı.");
        router.push("/dashboard/instructions");
      }
    } catch (error) {
      console.error("Failed to fetch instruction:", error);
      toast.error("Talimat yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleAIEnhance = async () => {
    if (!instruction) return;

    setAiEnhancing(true);
    try {
      const plainText = instruction.htmlBody.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const enhancedHtml = await generateInstructionHtmlWithAI(plainText, {
        title: instruction.title,
        category: "Talimat",
        departmentName: instruction.departments[0]?.department?.name
      });

      const response = await fetch(`/api/instructions/${params.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          htmlBody: enhancedHtml,
          contentHtml: enhancedHtml,
        }),
      });

      if (response.ok) {
        setInstruction({ ...instruction, htmlBody: enhancedHtml, contentHtml: enhancedHtml });
        toast.success("Talimat AI ile yeniden biçimlendirildi.");
      } else {
        throw new Error("Güncelleme başarısız");
      }
    } catch (error) {
      console.error("AI enhancement failed:", error);
      toast.error("AI biçimlendirme sırasında bir hata oluştu.");
    } finally {
      setAiEnhancing(false);
    }
  };

  const getAIStatusBadge = () => {
    if (!instruction?.htmlBody) return null;
    
    const hasComplexFormatting = instruction.htmlBody.includes('<table') || 
                                instruction.htmlBody.includes('<div class="warning') ||
                                instruction.htmlBody.includes('<div class="info');
    
    if (hasComplexFormatting) {
      return <Badge variant="secondary" className="ml-2 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-200">AI ile zenginleştirildi</Badge>;
    }
    return <Badge variant="outline" className="ml-2">Temel HTML</Badge>;
  };

  const handlePrint = () => {
    setIsPrintMode(true);
    setTimeout(() => {
      window.print();
      setIsPrintMode(false);
    }, 100);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: instruction?.title || 'Talimat',
          text: `Talimat Kodu: ${instruction?.code}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Paylaşım iptal edildi');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Bağlantı kopyalandı');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!instruction) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-slate-600 mb-4">Talimat bulunamadı.</p>
        <Link href="/dashboard/instructions">
          <Button>Geri Dön</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 ${isPrintMode ? 'print:bg-white' : ''}`}>
      {/* Modern Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/50 sticky top-0 z-10 print:hidden">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard/instructions">
                <Button variant="ghost" size="sm" className="hover:bg-slate-100/50">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Geri
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-slate-900 to-slate-700 rounded-xl flex items-center justify-center">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">{instruction.title}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="font-mono text-xs">
                      {instruction.code}
                    </Badge>
                    {getAIStatusBadge()}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="hover:bg-slate-100/50"
              >
                <Share2 className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="hover:bg-slate-100/50"
              >
                <Printer className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHtml(!showHtml)}
                className="hover:bg-slate-100/50"
              >
                {showHtml ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                {showHtml ? "Gizle" : "HTML"}
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={handleAIEnhance}
                disabled={aiEnhancing}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {aiEnhancing ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 mr-2" />
                )}
                AI ile Güçlendir
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Print Header */}
      {isPrintMode && (
        <div className="hidden print:block print:text-center print:mb-8 print:py-4 print:border-b print:border-slate-300">
          <h1 className="text-2xl font-bold text-slate-900">{instruction.title}</h1>
          <p className="text-sm text-slate-600 mt-1">Talimat Kodu: {instruction.code}</p>
        </div>
      )}

      <div className="max-w-6xl mx-auto p-6">
        {/* Meta Information */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 print:mb-4">
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/50 print:bg-white print:border-slate-300">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-500" />
                Oluşturma Tarihi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 font-medium">
                {new Date(instruction.createdAt).toLocaleDateString("tr-TR", {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/50 print:bg-white print:border-slate-300">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Building2 className="h-4 w-4 text-slate-500" />
                İlgili Departmanlar
              </CardTitle>
            </CardHeader>
            <CardContent>
              {instruction.departments.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {instruction.departments.map((dept, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {dept.department.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <Badge variant="outline" className="text-xs">Genel</Badge>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/50 print:bg-white print:border-slate-300">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Tag className="h-4 w-4 text-slate-500" />
                Kaynak Dosya
              </CardTitle>
            </CardHeader>
            <CardContent>
              {instruction.instructionFiles.length > 0 ? (
                <div className="space-y-2">
                  {instruction.instructionFiles.map((file, index) => (
                    <Badge key={index} variant="outline" className="text-xs block w-fit">
                      {file.fileAsset.originalName}
                    </Badge>
                  ))}
                </div>
              ) : (
                <Badge variant="outline" className="text-xs">Yok</Badge>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200/50 print:bg-white print:border-slate-300 print:shadow-none">
          <CardHeader className="flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-slate-500" />
              Talimat İçeriği
            </CardTitle>
            {!showHtml && (
              <Badge variant="secondary" className="text-xs">
                Görünüm Modu
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {instruction.htmlBody ? (
              <>
                {!showHtml ? (
                  <div 
                    className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-p:text-slate-700 prose-li:text-slate-700 print:prose-black"
                    dangerouslySetInnerHTML={{ __html: instruction.htmlBody }}
                  />
                ) : (
                  <div className="space-y-4">
                    <Alert className="bg-blue-50/50 border-blue-200/50">
                      <AlertDescription className="text-blue-800">
                        <Settings className="h-4 w-4 inline mr-2" />
                        HTML kaynak kodu görünümü
                      </AlertDescription>
                    </Alert>
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-auto max-h-96 text-sm font-mono">
                      <code>{instruction.htmlBody}</code>
                    </pre>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Henüz içerik eklenmemiş</h3>
                <p className="text-slate-600 mb-6">
                  Bu talimat için içerik henüz yüklenmedi veya oluşturulmadı.
                </p>
                <Button
                  variant="default"
                  onClick={handleAIEnhance}
                  disabled={aiEnhancing}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {aiEnhancing ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  AI ile İçerik Oluştur
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}