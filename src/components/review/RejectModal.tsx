"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export default function RejectModal({ open, onOpenChange, onSubmit }: { open: boolean; onOpenChange: (v: boolean) => void; onSubmit: (reason: string) => void }) {
  const [reason, setReason] = useState("")
  const handleOpenChange = (v: boolean) => {
    if (!v) setReason("")
    onOpenChange(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Red Sebebi</DialogTitle>
        </DialogHeader>
        <div>
          <textarea
            className="w-full min-h-[140px] rounded-md border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Revizyon gerekçesini yazınız"
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>İptal</Button>
          <Button disabled={!reason.trim()} onClick={() => onSubmit(reason.trim())}>Gönder</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
