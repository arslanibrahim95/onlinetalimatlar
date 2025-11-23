'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';
import { useUser } from '@/contexts/user-context';
import { toast } from 'sonner';

export default function ProfileSettingsPage() {
  const { user, fetchUser } = useUser();
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isProfileSubmitting, setIsProfileSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setUserName(user.name);
      setUserEmail(user.email);
    }
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userEmail.trim()) {
      toast.error('Ad ve e-posta boş olamaz.');
      return;
    }
    setIsProfileSubmitting(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: userName, email: userEmail })
      });
      if (!response.ok) throw new Error('Profil bilgileri güncellenemedi.');
      await fetchUser?.();
      toast.success('Profil bilgileri başarıyla güncellendi.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Bir hata oluştu.");
    } finally {
      setIsProfileSubmitting(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleProfileSubmit}>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <User className='h-5 w-5' /> Profil Bilgileri
          </CardTitle>
          <CardDescription>Adınızı ve e-posta adresinizi güncelleyin.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="userName">Adınız</Label>
            <Input id="userName" value={userName} onChange={(e) => setUserName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="userEmail">E-posta Adresiniz</Label>
            <Input id="userEmail" type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} required />
          </div>
        </CardContent>
        <CardContent>
          <Button type="submit" disabled={isProfileSubmitting}>
            {isProfileSubmitting ? 'Kaydediliyor...' : 'Profili Güncelle'}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
