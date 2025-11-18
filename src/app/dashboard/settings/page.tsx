'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, Users, FileText, BarChart3, Save } from 'lucide-react';
import { useUser } from '@/contexts/user-context';

interface TenantStats {
  users: number;
  instructions: number;
  departments: number;
  employees: number;
}

interface Tenant {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  _count: TenantStats;
}

export default function SettingsPage() {
  const { user } = useUser();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setTenant(data.tenant);
        setFormData({ name: data.tenant.name });
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to fetch settings');
      }
    } catch (error) {
      setError('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    if (!formData.name.trim()) {
      setError('Firma adı boş olamaz');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name })
      });

      if (response.ok) {
        const data = await response.json();
        setTenant(data.tenant);
        setSuccess('Firma ayarları başarıyla güncellendi');
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to update settings');
      }
    } catch (error) {
      setError('Failed to update settings');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Ayarlar yükleniyor...</div>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-red-500">Firma bilgileri yüklenemedi</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Firma Ayarları"
        subtitle="Firma bilgilerinizi ve istatistiklerinizi görüntüleyin"
      />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Company Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Firma Bilgileri</CardTitle>
          <CardDescription>
            Firma adınızı ve temel bilgilerinizi düzenleyin
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Firma Adı</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Firma adınızı girin"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Firma Slug</Label>
              <Input
                value={tenant.slug}
                disabled
                className="bg-gray-50"
              />
              <p className="text-sm text-gray-500">
                Firma slug&#39;ı otomatik olarak oluşturulur ve değiştirilemez
              </p>
            </div>
            <div className="space-y-2">
              <Label>Oluşturulma Tarihi</Label>
              <Input
                value={new Date(tenant.createdAt).toLocaleDateString('tr-TR')}
                disabled
                className="bg-gray-50"
              />
            </div>
          </CardContent>
          <CardContent>
            <Button type="submit" disabled={isSubmitting}>
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Güncelleniyor...' : 'Değişiklikleri Kaydet'}
            </Button>
          </CardContent>
        </form>
      </Card>

      {/* Statistics Card */}
      <Card>
        <CardHeader>
          <CardTitle>Firma İstatistikleri</CardTitle>
          <CardDescription>
            Firmanızın genel kullanım istatistikleri
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-900">{tenant._count.users}</div>
              <div className="text-sm text-blue-700">Kullanıcı</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-900">{tenant._count.instructions}</div>
              <div className="text-sm text-green-700">Talimat</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Building2 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-900">{tenant._count.departments}</div>
              <div className="text-sm text-purple-700">Departman</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <BarChart3 className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-orange-900">{tenant._count.employees}</div>
              <div className="text-sm text-orange-700">Çalışan</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Kullanıcı Bilgileriniz</CardTitle>
          <CardDescription>
            Mevcut oturum açmış kullanıcı bilgileriniz
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Adınız</Label>
            <Input
              value={user?.name || ''}
              disabled
              className="bg-gray-50"
            />
          </div>
          <div className="space-y-2">
            <Label>E-posta</Label>
            <Input
              value={user?.email || ''}
              disabled
              className="bg-gray-50"
            />
          </div>
          <div className="space-y-2">
            <Label>Rol</Label>
            <Input
              value={user?.role === 'ADMIN' ? 'Yönetici' : 'Görüntüleyici'}
              disabled
              className="bg-gray-50"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
import PageHeader from '@/components/ui/page-header';