'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/tenant-context';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Building2, ChevronDown, Plus, Settings } from 'lucide-react';

interface Tenant {
  id: string;
  name: string;
  slug: string;
}

export default function TenantSelector() {
  const router = useRouter();
  const { activeTenant, setActiveTenant } = useTenant();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const fetchTenants = useCallback(async () => {
    try {
      const response = await fetch('/api/tenants');
      if (response.ok) {
        const data = await response.json();
        const tenantsData = data.tenants || data;
        setTenants(tenantsData);
        
        // If no active tenant and only one tenant exists, set it as active
        if (!activeTenant && tenantsData.length === 1) {
          setActiveTenant(tenantsData[0]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch tenants:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTenant, setActiveTenant]);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  const handleTenantSelect = (tenant: Tenant) => {
    setActiveTenant(tenant);
    setIsOpen(false);
  };

  const handleManageTenants = () => {
    router.push('/dashboard/tenants');
  };

  const handleNewTenant = () => {
    router.push('/dashboard/tenants/new');
  };

  if (loading) {
    return (
      <Button variant="outline" disabled className="w-full justify-between bg-card text-muted-foreground hover:bg-card">
        <div className="flex items-center space-x-2">
          <Building2 className="h-4 w-4 animate-pulse text-muted-foreground" />
          <span>Firmalar yükleniyor...</span>
        </div>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </Button>
    );
  }

  if (tenants.length === 0) {
    return (
      <div className="w-full justify-between bg-card border border-border rounded-md px-4 py-2 flex items-center space-x-2 text-muted-foreground">
        <Building2 className="h-4 w-4" />
        <span>Firma bulunamadı</span>
      </div>
    );
  }

  if (tenants.length === 1 && !activeTenant) {
    setActiveTenant(tenants[0]);
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className="w-full justify-between bg-card hover:bg-accent hover:text-accent-foreground"
          aria-label="Firma seçin veya değiştirin"
        >
          <div className="flex items-center space-x-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="truncate font-medium text-foreground">
              {activeTenant ? activeTenant.name : 'Firma Seçin'}
            </span>
          </div>
          <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 max-h-80 overflow-y-auto">
        <DropdownMenuLabel className="flex items-center justify-between text-foreground">
          <span>Firma Seçimi</span>
          <span className="text-xs font-normal text-muted-foreground">{tenants.length} firma</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {tenants.map((tenant) => (
          <DropdownMenuItem
            key={tenant.id}
            onClick={() => handleTenantSelect(tenant)}
            className={`cursor-pointer ${activeTenant?.id === tenant.id ? 'bg-primary/10 text-primary' : ''}`}
          >
            <div className="flex items-center space-x-3 w-full">
              <Building2 className={`h-4 w-4 ${activeTenant?.id === tenant.id ? 'text-primary' : 'text-muted-foreground'}`} />
              <div className="flex-1 min-w-0">
                <div className="truncate font-medium text-foreground">{tenant.name}</div>
                <div className="text-xs text-muted-foreground truncate">{tenant.slug}</div>
              </div>
              {activeTenant?.id === tenant.id && (
                <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
              )}
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleNewTenant} className="cursor-pointer text-primary">
          <Plus className="h-4 w-4 mr-2" />
          Yeni Firma Oluştur
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleManageTenants} className="cursor-pointer text-foreground">
          <Settings className="h-4 w-4 mr-2" />
          Tüm Firmaları Yönet
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}