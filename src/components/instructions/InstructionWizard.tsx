// src/components/instructions/InstructionWizard.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Upload, CheckCircle2, RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type WizardStep = 1 | 2 | 3 | 4 | 5;

interface UploadResult {
  rows: RawWizardRow[];
  columns: string[];
  detectedMapping: WizardMapping;
  meta: {
    totalRows: number;
    fileName: string;
    suggestedTitle?: string;
  };
}

interface RawWizardRow {
  [key: string]: string;
}

interface WizardMapping {
  code?: string;
  title?: string;
  rawContent?: string;
  departments?: string;
}

interface WizardInstructionDraft {
  tempId: string;
  code: string;
  title: string;
  rawContent: string;
  departments: string[];
  sourceFile?: string;
}

interface ValidationResult {
  ok: boolean;
  errors: Array<{ index: number; code?: string; message: string }>;
  total: number;
}

interface InstructionWizardProps {
  tenantId: string;
}

export function InstructionWizard({ tenantId }: InstructionWizardProps) {
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [mapping, setMapping] = useState<WizardMapping>({});
  const [mappedInstructions, setMappedInstructions] = useState<WizardInstructionDraft[]>([]);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [commitState, setCommitState] = useState<"idle" | "committing" | "success">("idle");
  const [committed, setCommitted] = useState<Array<{ id: string; code: string; title: string }>>(
    [],
  );
  const [isUploading, setIsUploading] = useState(false);

  const stepLabel = (step: WizardStep) => {
    switch (step) {
      case 1:
        return "Dosya Yükle";
      case 2:
        return "Alanları Eşle";
      case 3:
        return "Önizleme";
      case 4:
        return "Doğrula";
      case 5:
        return "Tamamlandı";
    }
  };

  const handleUpload = async (file: File) => {
    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/instructions/wizard/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || "Dosya işlenemedi");
      }
      const data = (await response.json()) as UploadResult;
      setUploadResult(data);
      setMapping(data.detectedMapping || {});
      setCurrentStep(2);
      toast.success("Dosya analiz edildi", {
        description: `${data.meta.totalRows} satır bulundu`,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Dosya yüklenemedi");
    } finally {
      setIsUploading(false);
    }
  };

  const handleMapRows = async () => {
    if (!uploadResult) return;
    try {
      const response = await fetch("/api/instructions/wizard/map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: uploadResult.rows,
          mapping,
        }),
      });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || "Satırlar dönüştürülemedi");
      }
      const data = await response.json();
      setMappedInstructions(data.instructions);
      setCurrentStep(3);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Satırlar işlenemedi");
    }
  };

  const handleValidate = async () => {
    try {
      const response = await fetch("/api/instructions/wizard/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          instructions: mappedInstructions,
        }),
      });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || "Doğrulama başarısız");
      }
      const data = (await response.json()) as ValidationResult;
      setValidationResult(data);
      if (data.ok) {
        toast.success("Veriler doğrulandı");
        setCurrentStep(4);
      } else {
        toast.error("Bazı satırlar düzeltilmeli");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Doğrulama sırasında hata oluştu");
    }
  };

  const handleCommit = async () => {
    try {
      setCommitState("committing");
      const response = await fetch("/api/instructions/wizard/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          instructions: mappedInstructions,
        }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || "Talimatlar oluşturulamadı");
      }

      const data = await response.json();
      setCommitted(data.instructions);
      setCommitState("success");
      setCurrentStep(5);
      toast.success(`${data.count} talimat oluşturuldu`);
    } catch (error) {
      setCommitState("idle");
      toast.error(error instanceof Error ? error.message : "Oluşturma sırasında hata oluştu");
    }
  };

  const resetWizard = () => {
    setCurrentStep(1);
    setUploadResult(null);
    setMapping({});
    setMappedInstructions([]);
    setValidationResult(null);
    setCommitted([]);
    setCommitState("idle");
  };

  return (
    <Card className="border border-border bg-card/80">
      <CardHeader>
        <CardTitle>Toplu Yükleme Sihirbazı</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <StepIndicator currentStep={currentStep} />

        {currentStep === 1 && <UploadStep onUpload={handleUpload} isUploading={isUploading} />}

        {currentStep === 2 && uploadResult && (
          <MappingStep
            uploadResult={uploadResult}
            mapping={mapping}
            onChange={(next) => setMapping(next)}
            onMap={handleMapRows}
          />
        )}

        {currentStep === 3 && (
          <PreviewStep
            instructions={mappedInstructions}
            onBack={() => setCurrentStep(2)}
            onValidate={handleValidate}
          />
        )}

        {currentStep === 4 && validationResult && (
          <ValidationStep
            result={validationResult}
            onBack={() => setCurrentStep(3)}
            onCommit={handleCommit}
            commitState={commitState}
          />
        )}

        {currentStep === 5 && <SuccessStep committed={committed} onCreateAnother={resetWizard} />}
      </CardContent>
    </Card>
  );
}

function StepIndicator({ currentStep }: { currentStep: WizardStep }) {
  const steps: WizardStep[] = [1, 2, 3, 4, 5];
  const labels = ["Yükle", "Eşle", "Önizle", "Doğrula", "Tamamlandı"];
  return (
    <div className="flex flex-wrap items-center gap-3">
      {steps.map((step, index) => {
        const active = step === currentStep;
        const completed = step < currentStep;
        return (
          <div key={step} className="flex items-center gap-2 text-sm">
            <Badge
              variant={completed ? "secondary" : active ? "default" : "outline"}
              className="rounded-full px-3 py-1"
            >
              {completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : step}
            </Badge>
            <span className={completed ? "text-muted-foreground line-through" : ""}>
              {labels[index]}
            </span>
            {index < steps.length - 1 && <div className="h-0.5 w-6 bg-border" />}
          </div>
        );
      })}
    </div>
  );
}

function UploadStep({
  onUpload,
  isUploading,
}: {
  onUpload: (file: File) => void;
  isUploading: boolean;
}) {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onUpload(file);
  };

  return (
    <div className="rounded-xl border border-dashed border-border p-6 text-center">
      <input
        type="file"
        accept=".docx,.pdf,.xlsx,.xls"
        className="hidden"
        id="wizard-upload"
        onChange={handleFileChange}
      />
      <label
        htmlFor="wizard-upload"
        className="flex flex-col items-center gap-3 text-muted-foreground cursor-pointer"
      >
        <Upload className="h-10 w-10 text-primary" />
        <p className="text-lg font-semibold text-foreground">Dosya yükleyin</p>
        <p className="text-sm">
          Word, PDF veya Excel formatında bir talimat dosyası seçin. Sistem otomatik olarak satırları
          algılayacak.
        </p>
        <Button type="button" disabled={isUploading} className="mt-3">
          {isUploading ? "Analiz ediliyor..." : "Dosya seç"}
        </Button>
      </label>
    </div>
  );
}

function MappingStep({
  uploadResult,
  mapping,
  onChange,
  onMap,
}: {
  uploadResult: UploadResult;
  mapping: WizardMapping;
  onChange: (mapping: WizardMapping) => void;
  onMap: () => void;
}) {
  const fieldLabels: Record<keyof WizardMapping, string> = {
    code: "Talimat Kodu",
    title: "Başlık",
    rawContent: "İçerik",
    departments: "Departmanlar",
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-muted/20 p-4 text-sm">
        <p className="font-semibold text-foreground">{uploadResult.meta.fileName}</p>
        <p className="text-muted-foreground">
          {uploadResult.meta.totalRows} satır tespit edildi. Hangi sütunun hangi alana denk geldiğini
          seçin.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {(Object.keys(fieldLabels) as Array<keyof WizardMapping>).map((field) => (
          <div key={field} className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {fieldLabels[field]}
            </p>
            <select
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              value={mapping[field] ?? ""}
              onChange={(event) => onChange({ ...mapping, [field]: event.target.value || undefined })}
            >
              <option value="">Seçim yapın</option>
              {uploadResult.columns.map((column) => (
                <option key={column} value={column}>
                  {column}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <Button onClick={onMap} disabled={!mapping.code || !mapping.title || !mapping.rawContent}>
        Satırları Dönüştür
      </Button>
    </div>
  );
}

function PreviewStep({
  instructions,
  onValidate,
  onBack,
}: {
  instructions: WizardInstructionDraft[];
  onValidate: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-semibold">Önizleme</p>
          <p className="text-sm text-muted-foreground">
            Toplam {instructions.length} talimat oluşturulacak.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>
            Geri
          </Button>
          <Button onClick={onValidate}>Doğrulamaya Geç</Button>
        </div>
      </div>
      <div className="max-h-[360px] space-y-3 overflow-y-auto rounded-lg border border-border bg-muted/30 p-4">
        {instructions.map((instruction) => (
          <div key={instruction.tempId} className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{instruction.code}</Badge>
                <span className="font-semibold text-foreground">{instruction.title}</span>
              </div>
              {instruction.departments.length ? (
                <span className="text-xs text-muted-foreground">
                  {instruction.departments.join(", ")}
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">Genel</span>
              )}
            </div>
            <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
              {instruction.rawContent}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ValidationStep({
  result,
  onBack,
  onCommit,
  commitState,
}: {
  result: ValidationResult;
  onBack: () => void;
  onCommit: () => void;
  commitState: "idle" | "committing" | "success";
}) {
  return (
    <div className="space-y-4">
      {result.ok ? (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-semibold">Tüm satırlar doğrulandı.</p>
          <p>{result.total} talimat oluşturulmaya hazır.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900">
          <p className="font-semibold">Bazı satırlarda sorun var.</p>
          <ul className="mt-2 list-disc pl-5">
            {result.errors.map((error) => (
              <li key={`${error.index}-${error.message}`}>
                {error.code ? `[${error.code}] ` : ""}Satır {error.index + 1}: {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          Geri
        </Button>
        <Button onClick={onCommit} disabled={!result.ok || commitState === "committing"}>
          {commitState === "committing" ? "Oluşturuluyor..." : "Talimatları Oluştur"}
        </Button>
      </div>
    </div>
  );
}

function SuccessStep({
  committed,
  onCreateAnother,
}: {
  committed: Array<{ id: string; code: string; title: string }>;
  onCreateAnother: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
        <p className="font-semibold">İşlem tamamlandı 🎉</p>
        <p>{committed.length} talimat sisteme eklendi.</p>
      </div>
      <div className="space-y-2">
        {committed.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-sm"
          >
            <div className="flex items-center gap-2">
              <Badge variant="outline">{item.code}</Badge>
              <span className="font-semibold">{item.title}</span>
            </div>
            <Button asChild variant="link" className="px-0 text-primary">
              <a href={`/dashboard/instructions/${item.id}`} target="_blank" rel="noreferrer">
                Görüntüle
              </a>
            </Button>
          </div>
        ))}
      </div>
      <Button variant="outline" onClick={onCreateAnother} className="mt-4 gap-2">
        <RefreshCcw className="h-4 w-4" />
        Yeni Yükleme Başlat
      </Button>
    </div>
  );
}
