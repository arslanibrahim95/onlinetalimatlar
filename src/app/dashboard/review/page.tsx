"use client"

import { useEffect, useMemo, useState, useCallback } from "react"
import { useTenant } from "@/contexts/tenant-context"
import ReviewList from "@/components/review/ReviewList"
import ReviewDetail from "@/components/review/ReviewDetail"
import RejectModal from "@/components/review/RejectModal"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface InstructionItem {
  id: string
  code: string
  title: string
  rawContent: string
  departments: string[]
  updatedAt: string
}

export default function ReviewDashboardPage() {
  const { activeTenant } = useTenant()
  const [items, setItems] = useState<InstructionItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [rejectOpen, setRejectOpen] = useState(false)

  const selectedItem = useMemo(() => items.find((i) => i.id === selectedId) || null, [items, selectedId])

  const fetchItems = useCallback(async () => {
    if (!activeTenant?.id) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/instructions?tenantId=${encodeURIComponent(activeTenant.id)}&status=PENDING_REVIEW`)
      if (!res.ok) throw new Error("Liste alınamadı")
      const data = await res.json()
      setItems(data)
      if (!selectedId && data.length > 0) setSelectedId(data[0].id)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Hata oluştu"
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [activeTenant?.id, selectedId])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  const approve = async () => {
    if (!selectedId) return
    const res = await fetch(`/api/instructions/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PUBLISHED" }),
    })
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== selectedId))
      setSelectedId((prev) => {
        const remaining = items.filter((i) => i.id !== prev)
        return remaining[0]?.id || null
      })
    }
  }

  const reject = async (reason: string) => {
    if (!selectedId) return
    const res = await fetch(`/api/instructions/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "NEEDS_REVISION", rejectionReason: reason }),
    })
    if (res.ok) {
      setRejectOpen(false)
      setItems((prev) => prev.filter((i) => i.id !== selectedId))
      setSelectedId((prev) => {
        const remaining = items.filter((i) => i.id !== prev)
        return remaining[0]?.id || null
      })
    }
  }

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold">Talimat Onay Paneli</h1>
      {error && (
        <div className="mt-4">
          <Alert>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1 border rounded-lg p-3 h-[70vh] overflow-y-auto">
          {loading ? (
            <div className="text-sm text-muted-foreground">Yükleniyor...</div>
          ) : (
            <ReviewList items={items} selectedId={selectedId} onSelect={setSelectedId} />
          )}
        </div>
        <div className="md:col-span-2 h-[70vh] overflow-y-auto">
          <ReviewDetail
            item={selectedItem || null}
            onApprove={approve}
            onReject={() => setRejectOpen(true)}
          />
        </div>
      </div>

      <RejectModal open={rejectOpen} onOpenChange={setRejectOpen} onSubmit={reject} />
    </div>
  )
}
