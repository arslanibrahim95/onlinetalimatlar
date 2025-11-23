'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/user-context';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Sun, Moon, Bell, Lock } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function MyProfilePage() {
  const { user, fetchUser } = useUser();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
  });

  useEffect(() => {
    if (user) {
      setProfileData({ name: user.name, email: user.email });
      setLoading(false);
    } else {
      fetchUser?.().finally(() => setLoading(false));
    }
  }, [user, fetchUser]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleNotificationChange = (field: string, value: boolean) => {
    setNotificationSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.info('Profil güncelleme özelliği henüz geliştirilmedi.');
    // Here you would typically send a request to your API to update the user profile
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Yeni şifreler eşleşmiyor.');
      return;
    }
    toast.info('Parola değiştirme özelliği henüz geliştirilmedi.');
    // Here you would typically send a request to your API to change the password
  };

  const handleUpdateNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.info('Bildirim tercihleri güncelleme özelliği henüz geliştirilmedi.');
    // Here you would typically send a request to your API to update notification settings
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Yükleniyor...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Profil bilgileri yüklenemedi.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4">
      <h2 className="text-3xl font-bold">Profilim</h2>
      <Card>
        <CardHeader>
          <CardTitle>Genel Bilgiler</CardTitle>
          <CardDescription>Hesap bilgilerinizi güncelleyin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Ad Soyad</Label>
              <Input
                id="name"
                name="name"
                value={profileData.name}
                onChange={handleProfileChange}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={profileData.email}
                disabled
              />
            </div>
            <Button type="submit">Profili Güncelle</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tema Tercihi</CardTitle>
          <CardDescription>Uygulama temasını seçin.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select onValueChange={setTheme} value={theme}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Tema Seç" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Aydınlık</SelectItem>
              <SelectItem value="dark">Karanlık</SelectItem>
              <SelectItem value="system">Sistem</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Parola Değiştir</CardTitle>
          <CardDescription>Parolanızı güncelleyin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="currentPassword">Mevcut Parola</Label>
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="newPassword">Yeni Parola</Label>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">Yeni Parola (Tekrar)</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
              />
            </div>
            <Button type="submit">Parolayı Değiştir</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bildirim Tercihleri</CardTitle>
          <CardDescription>Bildirim ayarlarınızı yönetin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateNotifications} className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="emailNotifications"
                checked={notificationSettings.emailNotifications}
                onChange={(e) => handleNotificationChange('emailNotifications', e.target.checked)}
              />
              <Label htmlFor="emailNotifications">E-posta Bildirimleri</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="smsNotifications"
                checked={notificationSettings.smsNotifications}
                onChange={(e) => handleNotificationChange('smsNotifications', e.target.checked)}
              />
              <Label htmlFor="smsNotifications">SMS Bildirimleri</Label>
            </div>
            <Button type="submit">Bildirimleri Güncelle</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
