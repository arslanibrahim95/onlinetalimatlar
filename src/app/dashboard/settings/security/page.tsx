'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock } from 'lucide-react';

export default function SecuritySettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Lock className='h-5 w-5' /> Güvenlik Ayarları
        </CardTitle>
        <CardDescription>Oturum açma, iki faktörlü kimlik doğrulama ve erişim güvenliği ayarlarını yönetin.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed h-64">
          <p className="text-muted-foreground">Bu özellik yakında eklenecektir.</p>
        </div>
      </CardContent>
    </Card>
  );
}