'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell } from 'lucide-react';

export default function NotificationSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Bell className='h-5 w-5' /> Bildirim Ayarları
        </CardTitle>
        <CardDescription>E-posta, SMS ve panel içi bildirim tercihlerinizi yönetin.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed h-64">
          <p className="text-muted-foreground">Bu özellik yakında eklenecektir.</p>
        </div>
      </CardContent>
    </Card>
  );
}