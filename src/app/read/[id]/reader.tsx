'use client';

import { useState, useRef, createRef } from 'react';
import { useRouter } from 'next/navigation';
import { Instruction, InstructionSection as TInstructionSection, InstructionQuestion as TInstructionQuestion, InstructionOption as TInstructionOption } from '@prisma/client';

import ReaderHeader from '@/components/reader/ReaderHeader';
import ReaderProgress from '@/components/reader/ReaderProgress';
import ReaderSection from '@/components/reader/ReaderSection';
import ReaderFooter from '@/components/reader/ReaderFooter';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import ScrollSync from '@/components/reader/ScrollSync';
import SignatureCanvas from 'react-signature-canvas';
import QuizSection from '@/components/reader/QuizSection';

interface ReaderProps {
  instruction: Instruction & { sections: TInstructionSection[]; questions: (TInstructionQuestion & { options: TInstructionOption[] })[] };
}

export default function Reader({ instruction }: ReaderProps) {
  const router = useRouter();
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const sectionRefs = useRef(instruction.sections.map(() => createRef<HTMLDivElement>()));
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState<string>('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const sigRef = useRef<SignatureCanvas | null>(null);
  const [signatureData, setSignatureData] = useState('');
  const [quizPassed, setQuizPassed] = useState(false);

  const handleSectionInView = (index: number) => {
    setCurrentSectionIndex(index);
    logRead(instruction.sections[index].id);
  };

  const handleNext = () => {
    if (currentSectionIndex < instruction.sections.length - 1) {
      sectionRefs.current[currentSectionIndex + 1].current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentSectionIndex > 0) {
      sectionRefs.current[currentSectionIndex - 1].current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleComplete = async () => {
    await logRead(instruction.sections[currentSectionIndex].id, true);
    alert('Talimatı başarıyla tamamladınız!');
    router.push('/'); // Redirect to a "completed" page or back to the list
  };

  const submitFeedback = async () => {
    const versionInt = parseInt(instruction.version || '1', 10);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instructionId: instruction.id,
          category: feedbackCategory,
          message: feedbackMessage,
          instructionVersion: Number.isFinite(versionInt) ? versionInt : undefined,
        }),
      });
      if (res.ok) {
        alert('Geri bildirim gönderildi, teşekkürler!');
        setFeedbackOpen(false);
        setFeedbackCategory('');
        setFeedbackMessage('');
      } else {
        alert('Geri bildirim gönderilemedi');
      }
    } catch (error) {
      console.error('Feedback error:', error);
    }
  };

  const logRead = async (sectionId: string, completed = false) => {
    try {
      await fetch('/api/readlogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instructionId: instruction.id,
          sectionId,
          completed,
          // TODO: Get reader info from session or other means
          readerName: 'Okuyucu',
          readerPhone: '5555555555',
          signature: completed ? (signatureData || undefined) : undefined,
        }),
      });
    } catch (error) {
      console.error('Failed to log read:', error);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <ReaderHeader title={instruction.title} instructionId={instruction.id} />
      <ReaderProgress currentSection={currentSectionIndex + 1} totalSections={instruction.sections.length} />
      <main className="flex-grow">
        {instruction.sections.map((section, index) => (
          <div
            key={section.id}
            ref={(el) => {
              sectionRefs.current[index].current = el || null;
            }}
          >
            <ScrollSync onSectionInView={handleSectionInView} sectionIndex={index}>
              <ReaderSection title={section.title} content={section.content} />
            </ScrollSync>
          </div>
        ))}
      </main>
      {!quizPassed && (
        <QuizSection
          questions={instruction.questions.map((q) => ({ id: q.id, text: q.text, order: q.order, options: q.options }))}
          onPassed={() => setQuizPassed(true)}
        />
      )}
      {quizPassed && (
      <div className="mx-auto max-w-3xl px-4 mb-2">
        <div className="rounded-lg border bg-background p-3">
          <div className="text-sm font-medium mb-2">Dijital İmza</div>
          <div className="border rounded-md bg-white">
            <SignatureCanvas
              ref={(ref) => { sigRef.current = ref; }}
              penColor="#111827"
              backgroundColor="#ffffff"
              canvasProps={{ width: 800, height: 220, className: 'w-full h-[220px]' }}
              onEnd={() => {
                const dataUrl = sigRef.current?.getTrimmedCanvas().toDataURL('image/png') || '';
                setSignatureData(dataUrl);
              }}
            />
          </div>
          <div className="mt-2 flex justify-between">
            <button
              onClick={() => { sigRef.current?.clear(); setSignatureData(''); }}
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
            >
              Temizle
            </button>
            <div className="text-xs text-muted-foreground">İmza olmadan onay verilemez</div>
          </div>
        </div>
      </div>
      )}
      <ReaderFooter
        onNext={handleNext}
        onPrev={handlePrev}
        onComplete={handleComplete}
        isFirstSection={currentSectionIndex === 0}
        isLastSection={currentSectionIndex === instruction.sections.length - 1}
        completeDisabled={!quizPassed || !signatureData}
      />

      <button
        onClick={() => setFeedbackOpen(true)}
        aria-label="Sorun Bildir"
        className="fixed bottom-6 right-6 rounded-full bg-red-600 text-white px-4 py-2 shadow-lg hover:bg-red-700"
      >
        Sorun Bildir
      </button>

      <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Geri Bildirim</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Kategori</label>
              <Select value={feedbackCategory} onValueChange={setFeedbackCategory}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UNCLEAR">Anlaşılmıyor</SelectItem>
                  <SelectItem value="INACCURATE">Hatalı Bilgi</SelectItem>
                  <SelectItem value="SAFETY_HAZARD">Güvenlik Riski</SelectItem>
                  <SelectItem value="OTHER">Diğer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Mesaj</label>
              <textarea
                value={feedbackMessage}
                onChange={(e) => setFeedbackMessage(e.target.value)}
                className="mt-1 w-full min-h-[120px] rounded-md border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Sorunu veya önerinizi yazınız"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setFeedbackOpen(false)}>İptal</Button>
            <Button disabled={!feedbackCategory || !feedbackMessage.trim()} onClick={submitFeedback}>Gönder</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
