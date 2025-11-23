'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap } from 'lucide-react';

export default function IntegrationSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Zap className='h-5 w-5' /> Entegrasyonlar
        </CardTitle>
        <CardDescription>Uygulama entegrasyonlarını ve API anahtarlarını yönetin.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed h-64">
          <p className="text-muted-foreground">Bu özellik yakında eklenecektir.</p>
        </div>
      </CardContent>
    </Card>
  );
}