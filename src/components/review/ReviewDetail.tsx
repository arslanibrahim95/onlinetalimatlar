"use client"

import { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

interface InstructionDetail {
  id: string
  code: string
  title: string
  rawContent: string
  departments: string[]
  updatedAt: string
}

export default function ReviewDetail({ item, onApprove, onReject }: { item: InstructionDetail | null; onApprove: () => void; onReject: () => void }) {
  const [feedbacks, setFeedbacks] = useState<{ id: string; message: string; category: string; createdAt: string; user?: { id: string; name: string | null; email: string | null } }[]>([])
  useEffect(() => {
    if (!item) return
    const run = async () => {
      try {
        const res = await fetch(`/api/feedback?instructionId=${encodeURIComponent(item.id)}`)
        if (!res.ok) return
        const data = await res.json()
        Promise.resolve().then(() => setFeedbacks(data))
      } catch {}
    }
    run()
  }, [item])
  if (!item) {
    return <div className="text-sm text-muted-foreground">Soldan bir talimat seçin</div>
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{item.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">Kod: {item.code}</div>
          <div className="text-sm text-muted-foreground mt-1">Departmanlar: {Array.isArray(item.departments) ? item.departments.join(", ") : ""}</div>
          <div className="mt-4 h-[340px] overflow-y-auto rounded-md border p-3 text-sm whitespace-pre-wrap">
            {item.rawContent}
          </div>
          <div className="mt-6">
            <h3 className="text-sm font-semibold mb-2">Geri Bildirimler</h3>
            {feedbacks.length === 0 && (
              <div className="text-sm text-muted-foreground">Bu talimat için geri bildirim yok</div>
            )}
            <div className="space-y-2">
              {feedbacks.map((fb) => (
                <div key={fb.id} className="rounded-md border p-2">
                  <div className="text-xs text-muted-foreground">{new Date(fb.createdAt).toLocaleString()} • {fb.category}</div>
                  <div className="text-sm mt-1">{fb.message}</div>
                  {fb.user?.name && <div className="text-xs mt-1 text-muted-foreground">Bildiren: {fb.user.name}</div>}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={onApprove}
              className="inline-flex items-center justify-center rounded-md border border-indigo-300 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
            >
              Onayla
            </button>
            <button
              onClick={onReject}
              className="inline-flex items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Reddet
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
