'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

export interface QuizQuestion {
  id: string
  text: string
  order: number
  options: { id: string; text: string; isCorrect?: boolean }[]
}

export default function QuizSection({ questions, onPassed }: { questions: QuizQuestion[]; onPassed: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  const allAnswered = questions.every((q) => answers[q.id])

  const checkAnswers = () => {
    setChecked(true)
    const allCorrect = questions.every((q) => {
      const selected = answers[q.id]
      const opt = q.options.find((o) => o.id === selected)
      return Boolean(opt?.isCorrect)
    })
    if (allCorrect) {
      setError(null)
      onPassed()
    } else {
      setError('Lütfen talimatı tekrar okuyunuz. Bazı cevaplar yanlış.')
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 mb-4">
      <div className="rounded-lg border bg-background p-4">
        <div className="text-sm font-medium mb-2">Zorunlu Anlama Testi</div>
        <div className="space-y-4">
          {questions.map((q, qi) => (
            <div key={q.id} className="border rounded-md p-3">
              <div className="font-medium text-sm mb-2">{qi + 1}. {q.text}</div>
              <div className="space-y-2">
                {q.options.map((o) => (
                  <label key={o.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      value={o.id}
                      checked={answers[q.id] === o.id}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    />
                    <span>{o.text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Button onClick={checkAnswers} disabled={!allAnswered}>Cevapları Kontrol Et</Button>
          {checked && !error && <div className="text-green-600 text-sm">Tebrikler, test başarılı!</div>}
          {error && <div className="text-red-600 text-sm">{error}</div>}
        </div>
      </div>
    </div>
  )
}

