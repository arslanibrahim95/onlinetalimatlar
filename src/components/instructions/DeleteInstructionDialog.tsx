// src/components/instructions/DeleteInstructionDialog.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface DeleteInstructionDialogProps {
  instructionId: string;
  instructionCode: string;
  instructionTitle: string;
  onDeleted?: () => void;
}

export function DeleteInstructionDialog({
  instructionId,
  instructionCode,
  instructionTitle,
  onDeleted,
}: DeleteInstructionDialogProps) {
  const normalizedCode = instructionCode.toUpperCase();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/instructions/${instructionId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Talimat silinemedi");
      }

      toast.success("Talimat silindi");
      setOpen(false);
      setConfirmation("");
      if (onDeleted) {
        onDeleted();
      } else {
        router.push("/dashboard/instructions");
        router.refresh();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Silme sırasında hata oluştu");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-2">
          <Trash2 className="h-4 w-4" />
          Sil
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Talimatı Sil</DialogTitle>
          <DialogDescription>
            <span className="font-semibold text-foreground">{instructionTitle}</span> kalıcı
            olarak silinecek. Bu işlem geri alınamaz. Bu talimatın okuma geçmişi silinmeyecek.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Onaylamak için talimat kodunu yazın: <span className="font-semibold">{instructionCode}</span>
          </p>
          <input
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value.toUpperCase())}
            placeholder={instructionCode}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm uppercase outline-none focus:ring-2 focus:ring-rose-200"
          />
        </div>

        <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Vazgeç
          </Button>
          <Button
            variant="destructive"
            disabled={confirmation !== normalizedCode || isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? "Siliniyor..." : "Evet, sil"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
