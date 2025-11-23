"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"

interface ReviewItem {
  id: string
  code: string
  title: string
  updatedAt: string
}

export default function ReviewList({ items, selectedId, onSelect }: { items: ReviewItem[]; selectedId?: string | null; onSelect: (id: string) => void }) {
  const ordered = useMemo(() => {
    return [...items].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [items])

  return (
    <div className="space-y-2">
      {ordered.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.id)}
          className={`w-full text-left rounded-md border transition-colors ${selectedId === item.id ? "bg-indigo-50 border-indigo-300" : "bg-card hover:bg-muted"}`}
        >
          <Card className="p-3">
            <div className="flex items-center justify-between">
              <div className="truncate">
                <div className="text-sm font-medium text-foreground truncate">{item.title}</div>
                <div className="text-xs text-muted-foreground">{item.code}</div>
              </div>
              <span className="text-xs text-muted-foreground">{new Date(item.updatedAt).toLocaleDateString()}</span>
            </div>
          </Card>
        </button>
      ))}
      {ordered.length === 0 && (
        <div className="text-sm text-muted-foreground">İnceleme bekleyen talimat bulunmuyor</div>
      )}
    </div>
  )
}

