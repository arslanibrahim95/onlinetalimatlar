'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings2 } from 'lucide-react';

export default function SystemSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Settings2 className='h-5 w-5' /> Sistem Ayarları
        </CardTitle>
        <CardDescription>Sistem genelindeki ayarları ve yapılandırmaları yönetin (Sadece Super Admin).</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed h-64">
          <p className="text-muted-foreground">Bu özellik yakında eklenecektir.</p>
        </div>
      </CardContent>
    </Card>
  );
}