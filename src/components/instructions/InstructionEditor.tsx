import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, RefreshCcw, Save, AlertTriangle, PanelsLeft, LayoutPanelLeft, LayoutPanelRight } from "lucide-react";

import { InstructionReaderLazy } from "@/components/features/instruction-reader/lazy";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { parseInstructionSections, type InstructionSection } from "@/lib/instruction-parser";
import { cleanText } from "@/lib/text-utils";

import Editor from "react-simple-code-editor";
import { highlight, languages } from "prismjs";
import "prismjs/themes/prism.css"; //Example style, you can use another
import "prismjs/components/prism-markdown";

type EditorMode = "create" | "edit";
type SplitViewMode = "editor" | "split" | "preview";

interface InstructionEditorProps {
  mode: EditorMode;
  tenantId: string;
  availableDepartments: Array<{ id: string; name: string }>;
  instruction?: {
    id: string;
    code: string;
    title: string;
    rawContent: string;
    sections?: Array<{ id: string; order: number; title: string | null; content: string }>;
    departments: string[];
    version?: string;
    sourceFile?: string | null;
  };
}

interface DraftState {
  code: string;
  title: string;
  rawContent: string;
  departments: string[];
  isMandatory: boolean;
}

export function InstructionEditor({
  mode,
  tenantId,
  availableDepartments,
  instruction,
}: InstructionEditorProps) {
  const router = useRouter();
  const initialDraft: DraftState = {
    code: instruction?.code ?? "",
    title: instruction?.title ?? "",
    rawContent: instruction?.rawContent ?? "",
    departments: instruction?.departments ?? [],
    isMandatory: instruction?.isMandatory ?? false,
  };

  const initialSections =
    instruction?.sections?.map((section) => ({
      id: section.id,
      order: section.order,
      title: section.title ?? undefined,
      content: section.content,
    })) ?? parseInstructionSections(initialDraft.rawContent);

  const [draft, setDraft] = useState<DraftState>(initialDraft);
  const [previewSections, setPreviewSections] = useState<InstructionSection[]>(
    initialSections,
  );
  const [lastPreviewAt, setLastPreviewAt] = useState<Date | null>(null);
  const [savingState, setSavingState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<DraftState>(initialDraft);
  const [autoSaveError, setAutoSaveError] = useState<string | null>(null);
  const [splitViewMode, setSplitViewMode] = useState<SplitViewMode>("split");

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const isDirty =
    draft.code !== lastSavedSnapshot.code ||
    draft.title !== lastSavedSnapshot.title ||
    draft.rawContent !== lastSavedSnapshot.rawContent ||
    draft.departments.join(",") !== lastSavedSnapshot.departments.join(",");

  const refreshPreview = useCallback(() => {
    const parsed = parseInstructionSections(draft.rawContent);
    setPreviewSections(parsed);
    setLastPreviewAt(new Date());
  }, [draft.rawContent]);

  useEffect(() => {
    refreshPreview();
  }, [refreshPreview]);

  useEffect(() => {
    const timer = setTimeout(() => refreshPreview(), 600);
    return () => clearTimeout(timer);
  }, [refreshPreview]);

  useEffect(() => {
    if (mode !== "edit" || !instruction?.id) return;
    if (!isDirty) return;

    const timer = setTimeout(() => {
      void autoSaveDraft();
    }, 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, isDirty]);

  useEffect(() => {
    if (editorContainerRef.current) {
      const editor = editorContainerRef.current.querySelector('textarea');
      if (editor) {
        editor.style.minHeight = '400px'; // Initial height
        editor.style.height = 'auto';
        editor.style.height = `${editor.scrollHeight}px`; // Adjust height to content
      }
    }
  }, [draft.rawContent, splitViewMode]);


  const autoSaveDraft = async () => {
    if (mode !== "edit" || !instruction?.id) return;
    setSavingState("saving");
    try {
      const response = await fetch(`/api/instructions/${instruction.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: draft.code.trim(),
          title: draft.title.trim(),
          rawContent: cleanText(draft.rawContent),
          departments: draft.departments,
          isMandatory: draft.isMandatory,
        }),
      });

      if (!response.ok) {
        throw new Error("Otomatik kaydetme başarısız");
      }

      setSavingState("saved");
      setAutoSaveError(null);
      setLastSavedSnapshot({
        code: draft.code,
        title: draft.title,
        rawContent: draft.rawContent,
        departments: draft.departments,
      });
    } catch (error) {
      setSavingState("error");
      setAutoSaveError(error instanceof Error ? error.message : "Bilinmeyen hata");
    } finally {
      setTimeout(() => setSavingState("idle"), 1200);
    }
  };

  const handleCreate = async () => {
    setSavingState("saving");
    try {
      const response = await fetch("/api/instructions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          code: draft.code.trim(),
          title: draft.title.trim(),
          rawContent: cleanText(draft.rawContent),
          departments: draft.departments,
        }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || "Talimat oluşturulamadı");
      }

      toast.success("Talimat oluşturuldu");
      router.push("/dashboard/instructions");
      router.refresh();
    } catch (error) {
      setSavingState("error");
      toast.error(error instanceof Error ? error.message : "Talimat kaydedilemedi");
    } finally {
      setSavingState("idle");
    }
  };

  const diffChunks = useMemo(
    () => diffParagraphs(lastSavedSnapshot.rawContent, draft.rawContent),
    [lastSavedSnapshot.rawContent, draft.rawContent],
  );

  const statusLabel =
    savingState === "saving"
      ? "Kaydediliyor…"
      : savingState === "saved"
        ? "Tüm değişiklikler kaydedildi"
        : savingState === "error"
          ? "Kaydedilirken hata oluştu"
          : isDirty
            ? "Kaydedilmemiş değişiklikler var"
            : "Güncel";

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-180px)] space-y-4 lg:space-y-0 lg:space-x-4">
      <div className={cn(
        "flex-1 flex flex-col space-y-4",
        splitViewMode === "preview" && "hidden lg:flex"
      )}>
        <div className="rounded-xl border border-border bg-card/80 p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Durum</p>
              <p
                className={cn(
                  "text-sm font-medium",
                  savingState === "error" && "text-red-600",
                  savingState === "saving" && "text-blue-600",
                  !isDirty && "text-muted-foreground",
                )}
              >
                {statusLabel}
              </p>
            </div>
            {mode === "create" && (
              <Button
                onClick={handleCreate}
                disabled={
                  savingState === "saving" ||
                  !draft.code.trim() ||
                  !draft.title.trim() ||
                  !draft.rawContent.trim()
                }
              >
                {savingState === "saving" ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Talimatı Kaydet
              </Button>
            )}
          </div>
          {autoSaveError && (
            <div className="mt-2 flex items-center gap-2 text-xs text-red-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              {autoSaveError}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card/80 p-4 shadow-sm space-y-4">
          <div className="grid gap-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Talimat Kodu
            </label>
            <input
              name="code"
              value={draft.code}
              onChange={(event) => setDraft((prev) => ({ ...prev, code: event.target.value }))}
              placeholder="Örn: ISG-TLM-001"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div className="grid gap-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Başlık
            </label>
            <input
              name="title"
              value={draft.title}
              onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Forklift Kullanım Talimatı"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Hedef Departmanlar
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {availableDepartments.map((department) => {
                const checked = draft.departments.includes(department.id);
                return (
                  <label
                    key={department.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm",
                      checked && "border-indigo-400 bg-indigo-50 text-indigo-700",
                    )}
                  >
                  <input
                    type="checkbox"
                    checked={checked}
                    className="h-4 w-4 rounded border-border text-indigo-600 focus:ring-indigo-500"
                      onChange={(event) => {
                        setDraft((prev) => {
                          const departments = event.target.checked
                            ? [...prev.departments, department.id]
                            : prev.departments.filter((dep) => dep !== department.id);
                          return { ...prev, departments };
                        });
                      }}
                    />
                    {department.name}
                  </label>
                );
              })}
              {availableDepartments.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Departman tanımlanmamış. Önce departman oluşturun.
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isMandatory"
              checked={draft.isMandatory}
              onChange={(e) => setDraft((prev) => ({ ...prev, isMandatory: e.target.checked }))}
              className="h-4 w-4 rounded border-border text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="isMandatory" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Bu talimat zorunlu mu?
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card/80 p-4 shadow-sm flex flex-col flex-1">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">İçerik Editörü</p>
              <p className="text-sm text-muted-foreground">
                Talimatın ham metnini Markdown kullanarak düzenleyin.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refreshPreview()}
              className="gap-2"
            >
              <RefreshCcw className="h-4 w-4" />
              Önizlemeyi Güncelle
            </Button>
          </div>
          <div ref={editorContainerRef} className="flex-1 overflow-auto">
            <Editor
              value={draft.rawContent}
              onValueChange={(code: string) =>
                setDraft((prev) => ({ ...prev, rawContent: code }))
              }
              highlight={(code: string) => highlight(code, languages.markdown, 'markdown')}
              padding={10}
              textareaClassName="outline-none min-h-[400px] font-mono text-sm"
              className="flex-1 rounded-lg border border-border bg-background"
              style={{
                fontFamily: '"Fira code", "Fira Mono", monospace',
                fontSize: 12,
              }}
            />
          </div>
        </div>
        <DiffPreview diff={diffChunks} />
      </div>

      <div className={cn(
        "flex-1 rounded-2xl border border-border bg-card/80 p-4 shadow-sm overflow-auto",
        splitViewMode === "editor" && "hidden lg:flex"
      )}>
        <InstructionReaderLazy
          sections={previewSections}
          rawContent={draft.rawContent}
          instructionId={instruction?.id ?? "new"}
          instructionCode={draft.code || "KOD-BELIRSIZ"}
          instructionTitle={draft.title || "Önizleme Başlığı"}
          departments={resolveDepartmentNames(draft.departments, availableDepartments)}
          updatedAt={new Date().toISOString()}
          version={instruction?.version ?? "1.0"}
          sourceFile={instruction?.sourceFile ?? undefined}
          shareUrl={undefined}
        />
        {lastPreviewAt && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Önizleme {lastPreviewAt.toLocaleTimeString("tr-TR")} tarihinde güncellendi.
          </p>
        )}
      </div>

      <div className="fixed bottom-4 right-4 z-50 lg:hidden">
        <SplitViewToggle mode={splitViewMode} setMode={setSplitViewMode} />
      </div>
    </div>
  );
}

// SplitViewToggle Component
interface SplitViewToggleProps {
  mode: SplitViewMode;
  setMode: (mode: SplitViewMode) => void;
}

function SplitViewToggle({ mode, setMode }: SplitViewToggleProps) {
  const toggleOptions: { mode: SplitViewMode; icon: React.ElementType }[] = [
    { mode: "editor", icon: LayoutPanelLeft },
    { mode: "split", icon: PanelsLeft },
    { mode: "preview", icon: LayoutPanelRight },
  ];

  return (
    <div className="flex rounded-lg border bg-background shadow-md">
      {toggleOptions.map((option) => (
        <Button
          key={option.mode}
          variant={mode === option.mode ? "secondary" : "ghost"}
          size="icon"
          onClick={() => setMode(option.mode)}
          className={cn(
            "rounded-none",
            option.mode === "editor" && "rounded-l-lg",
            option.mode === "preview" && "rounded-r-lg"
          )}
        >
          <option.icon className="h-5 w-5" />
        </Button>
      ))}
    </div>
  );
}

function resolveDepartmentNames(
  selectedIds: string[],
  options: Array<{ id: string; name: string }>,
): string[] {
  if (!selectedIds.length) return [];
  const map = new Map(options.map((option) => [option.id, option.name]));
  return selectedIds.map((id) => map.get(id) ?? id);
}

type DiffChunk =
  | { type: "added"; text: string }
  | { type: "removed"; text: string }
  | { type: "unchanged"; text: string };

function diffParagraphs(oldText: string, newText: string): DiffChunk[] {
  const oldParts = splitParagraphs(oldText);
  const newParts = splitParagraphs(newText);
  const chunks: DiffChunk[] = [];
  const maxLength = Math.max(oldParts.length, newParts.length);

  for (let index = 0; index < maxLength; index++) {
    const oldParagraph = oldParts[index];
    const newParagraph = newParts[index];
    if (oldParagraph === undefined && newParagraph) {
      chunks.push({ type: "added", text: newParagraph });
    } else if (newParagraph === undefined && oldParagraph) {
      chunks.push({ type: "removed", text: oldParagraph });
    } else if (oldParagraph === newParagraph) {
      chunks.push({ type: "unchanged", text: oldParagraph });
    } else if (newParagraph && !oldParts.includes(newParagraph)) {
      chunks.push({ type: "added", text: newParagraph });
      if (oldParagraph) {
        chunks.push({ type: "removed", text: oldParagraph });
      }
    } else if (oldParagraph && !newParts.includes(oldParagraph)) {
      chunks.push({ type: "removed", text: oldParagraph });
      if (newParagraph) {
        chunks.push({ type: "added", text: newParagraph });
      }
    } else if (newParagraph && oldParagraph) {
      chunks.push({ type: "added", text: newParagraph });
      chunks.push({ type: "removed", text: oldParagraph });
      }
    }

  return chunks.slice(0, 20); // limit preview
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function DiffPreview({ diff }: { diff: DiffChunk[] }) {
  if (!diff.length) {
    return (
      <div className="rounded-xl border border-border bg-card/60 p-4 text-sm text-muted-foreground">
        Değişiklik bulunmuyor.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Değişiklik Özeti</p>
        <Badge variant="outline">{diff.length} blok</Badge>
      </div>
      <div className="space-y-2">
        {diff.map((chunk, index) => (
          <div
            key={`${chunk.type}-${index}`}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm",
              chunk.type === "added" && "border-emerald-200 bg-emerald-50 text-emerald-900",
              chunk.type === "removed" && "border-rose-200 bg-rose-50 text-rose-900 line-through",
              chunk.type === "unchanged" && "border-muted bg-muted/30 text-muted-foreground",
            )}
          >
            {chunk.text}
          </div>
        ))}
      </div>
    </div>
  );
}
