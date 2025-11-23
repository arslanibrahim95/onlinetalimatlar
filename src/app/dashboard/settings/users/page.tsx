'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';

export default function UserRoleSettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Users className='h-5 w-5' /> Kullanıcılar & Roller
        </CardTitle>
        <CardDescription>Kuruluşunuzdaki kullanıcıları, rolleri ve erişim izinlerini yönetin.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed h-64">
          <p className="text-muted-foreground">Bu özellik yakında eklenecektir.</p>
        </div>
      </CardContent>
    </Card>
  );
}