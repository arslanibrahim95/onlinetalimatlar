'use client';

import { useTenant } from '@/contexts/tenant-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface Tenant {
  id: string;
  name: string;
  slug: string;
}

export default function SelectTenantPage() {
  const { setActiveTenant, availableTenants, fetchAvailableTenants } = useTenant();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAvailableTenants().finally(() => setLoading(false));
  }, [fetchAvailableTenants]);

  const handleTenantSelect = (tenant: Tenant) => {
    setActiveTenant(tenant);
    router.push('/dashboard');
    toast.success(`${tenant.name} firmasına geçiş yapıldı.`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Firma Seçin</CardTitle>
          <CardDescription>Lütfen devam etmek için bir firma seçin.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {availableTenants.length > 0 ? (
            availableTenants.map((tenant) => (
              <Button
                key={tenant.id}
                variant="outline"
                className="w-full justify-start p-4 h-auto"
                onClick={() => handleTenantSelect(tenant)}
              >
                <div className="text-left">
                  <p className="font-semibold">{tenant.name}</p>
                  <p className="text-xs text-muted-foreground">{tenant.slug}.onlinetalimatlar.com</p>
                </div>
              </Button>
            ))
          ) : (
            <p className="text-center text-sm text-muted-foreground">
              Erişebileceğiniz bir firma bulunamadı.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
