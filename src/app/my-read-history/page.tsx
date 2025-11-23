'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReadLog, Instruction } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

interface ReadLogWithInstruction extends ReadLog {
  instruction: {
    title: string;
    code: string;
    version: string;
  };
  device: string;
  completionPercentage: number;
}

export default function MyReadHistoryPage() {
  const [readHistory, setReadHistory] = useState<ReadLogWithInstruction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReadHistory() {
      try {
        const response = await fetch('/api/my-read-history');
        if (!response.ok) {
          throw new Error('Okuma geçmişi yüklenemedi.');
        }
        const data = await response.json();
        setReadHistory(data);
      } catch (error) {
        console.error(error);
        toast.error('Okuma geçmişi yüklenirken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    }

    fetchReadHistory();
  }, []);
  
  const handleExport = () => {
    const headers = [
      'Talimat Kodu',
      'Talimat Adı',
      'Versiyon',
      'Okuma Tarihi',
      'Tamamlanma Yüzdesi',
      'Cihaz',
    ];
    const csvContent = [
      headers.join(','),
      ...readHistory.map(log => [
        log.instruction.code,
        log.instruction.title,
        log.instruction.version,
        new Date(log.readAt).toLocaleString('tr-TR'),
        `%${log.completionPercentage}`,
        log.device,
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'okuma_gecmisi.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };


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
        <h2 className="text-2xl font-bold">Okuma Geçmişim</h2>
        <Button onClick={handleExport} variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          CSV Aktar
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Tamamlanan Talimatlar</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Talimat Kodu</TableHead>
                <TableHead>Talimat Adı</TableHead>
                <TableHead>Versiyon</TableHead>
                <TableHead>Okuma Tarihi</TableHead>
                <TableHead>Tamamlanma</TableHead>
                <TableHead>Cihaz</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {readHistory.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{log.instruction.code}</TableCell>
                  <TableCell>{log.instruction.title}</TableCell>
                  <TableCell>{log.instruction.version}</TableCell>
                  <TableCell>{new Date(log.readAt).toLocaleDateString()}</TableCell>
                  <TableCell>%{log.completionPercentage}</TableCell>
                  <TableCell>{log.device}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

