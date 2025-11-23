'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Save } from 'lucide-react';
import { toast } from 'sonner';

interface Tenant {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export default function CompanyInfoSettingsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [isCompanySubmitting, setIsCompanySubmitting] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/settings');
        if (!response.ok) throw new Error('Firma ayarları yüklenemedi.');
        const data = await response.json();
        setTenant(data.tenant);
        setCompanyName(data.tenant.name);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
        toast.error(error instanceof Error ? error.message : "Bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      toast.error('Firma adı boş olamaz.');
      return;
    }
    setIsCompanySubmitting(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: companyName })
      });
      if (!response.ok) throw new Error('Firma ayarları güncellenemedi.');
      const data = await response.json();
      setTenant(data.tenant);
      toast.success('Firma ayarları başarıyla güncellendi.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Bir hata oluştu.");
    } finally {
      setIsCompanySubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg border h-[400px]">
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  if (!tenant) {
    return (
       <div className="flex items-center justify-center rounded-lg border h-[400px]">
        <p className="text-destructive-foreground">Firma bilgileri yüklenemedi.</p>
      </div>
    )
  }

  return (
    <Card>
      <form onSubmit={handleCompanySubmit}>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Building2 className='h-5 w-5' /> Firma Bilgileri
          </CardTitle>
          <CardDescription>Firma adınızı ve temel bilgilerinizi düzenleyin.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Firma Adı</Label>
            <Input id="companyName" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>Firma Alan Adı</Label>
            <div className="flex items-center space-x-2">
              <Input value={`${tenant.slug}.onlinetalimatlar.com`} disabled className="bg-muted" />
              <Button variant='outline' size='sm' type="button" onClick={() => navigator.clipboard.writeText(`${tenant.slug}.onlinetalimatlar.com`)}>
                Kopyala
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">Bu alan adı, talimat paylaşım linkleriniz için kullanılır ve değiştirilemez.</p>
          </div>
        </CardContent>
        <CardContent>
          <Button type="submit" disabled={isCompanySubmitting}>
            <Save className="h-4 w-4 mr-2" />
            {isCompanySubmitting ? 'Güncelleniyor...' : 'Firma Bilgilerini Kaydet'}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
