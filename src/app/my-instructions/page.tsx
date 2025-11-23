'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Grid, List, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { Instruction } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type InstructionWithStatus = Instruction & { status: 'not started' | 'in progress' | 'completed' };

export default function MyInstructionsPage() {
  const [instructions, setInstructions] = useState<InstructionWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    async function fetchInstructions() {
      try {
        const response = await fetch('/api/my-instructions');
        if (!response.ok) {
          throw new Error('Talimatlar yüklenemedi.');
        }
        const data = await response.json();
        setInstructions(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchInstructions();
  }, []);

  const filteredInstructions = useMemo(() => {
    if (filter === 'all') return instructions;
    if (filter === 'mandatory') return instructions.filter(i => i.isMandatory);
    return instructions.filter(i => i.status === filter);
  }, [instructions, filter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Bana Atanan Talimatlar</h2>
        <div className="flex items-center gap-2">
          <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" onClick={() => setViewMode('grid')}>
            <Grid className="h-5 w-5" />
          </Button>
          <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" onClick={() => setViewMode('list')}>
            <List className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant={filter === 'all' ? 'secondary' : 'outline'} onClick={() => setFilter('all')}>Tümü</Button>
        <Button variant={filter === 'mandatory' ? 'secondary' : 'outline'} onClick={() => setFilter('mandatory')}>Zorunlu</Button>
        <Button variant={filter === 'not started' ? 'secondary' : 'outline'} onClick={() => setFilter('not started')}>Başlamadım</Button>
        <Button variant={filter === 'in progress' ? 'secondary' : 'outline'} onClick={() => setFilter('in progress')}>Devam Eden</Button>
        <Button variant={filter === 'completed' ? 'secondary' : 'outline'} onClick={() => setFilter('completed')}>Tamamladım</Button>
      </div>
      {filteredInstructions.length > 0 ? (
        <div className={cn('gap-4', viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3' : 'space-y-4')}>
          {filteredInstructions.map((instruction) => (
            <InstructionCard key={instruction.id} instruction={instruction} viewMode={viewMode} />
          ))}
        </div>
      ) : (
        <p>Bu filtre ile eşleşen talimat bulunmamaktadır.</p>
      )}
    </div>
  );
}

function InstructionCard({ instruction, viewMode }: { instruction: InstructionWithStatus, viewMode: 'grid' | 'list' }) {
  const progress = instruction.status === 'completed' ? 100 : (instruction.status === 'in progress' ? 50 : 0);
  
  return (
    <Link href={`/read/${instruction.id}`} key={instruction.id}>
      <Card className="hover:shadow-lg transition-shadow h-full">
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-primary" />
              {instruction.title}
            </CardTitle>
            {instruction.isMandatory && <Badge variant="destructive">Zorunlu</Badge>}
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            {instruction.description}
          </p>
          <div className="space-y-2">
            <Progress value={progress} />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{instruction.status === 'completed' ? 'Tamamlandı' : (instruction.status === 'in progress' ? 'Devam Ediyor' : 'Başlanmadı')}</span>
              <span>{new Date(instruction.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
