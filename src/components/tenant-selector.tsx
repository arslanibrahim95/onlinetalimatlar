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
    router.push('/dashboard');
  };

  const handleManageTenants = () => {
    router.push('/dashboard/tenants');
  };

  const handleNewTenant = () => {
    router.push('/dashboard/tenants/new');
  };

  if (loading) {
    return (
      <Button variant="outline" disabled className="w-full md:w-56 justify-between bg-white">
        <div className="flex items-center space-x-2">
          <Building2 className="h-4 w-4 animate-pulse" />
          <span className="text-gray-500">Firmalar yükleniyor...</span>
        </div>
        <ChevronDown className="h-4 w-4" />
      </Button>
    );
  }

  if (tenants.length === 0) {
    return (
      <Button variant="outline" onClick={handleNewTenant} className="w-full md:w-56 justify-between bg-white hover:bg-blue-50 border-dashed">
        <div className="flex items-center space-x-2">
          <Building2 className="h-4 w-4 text-blue-600" />
          <span className="text-blue-600 font-medium">Firma Oluştur</span>
        </div>
        <Plus className="h-4 w-4 text-blue-600" />
      </Button>
    );
  }

  if (tenants.length === 1 && !activeTenant) {
    return (
      <Button variant="outline" disabled className="w-full md:w-56 justify-between bg-white">
        <div className="flex items-center space-x-2">
          <Building2 className="h-4 w-4 text-gray-600" />
          <span className="truncate">{tenants[0].name}</span>
        </div>
      </Button>
    );
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className="w-full md:w-56 justify-between bg-white hover:bg-gray-50 transition-all duration-200"
          aria-label="Firma seçin veya değiştirin"
        >
          <div className="flex items-center space-x-2">
            <Building2 className="h-4 w-4 text-gray-600" />
            <span className="truncate font-medium">
              {activeTenant ? activeTenant.name : 'Firma Seçin'}
            </span>
          </div>
          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 max-h-80 overflow-y-auto">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Firma Seçimi</span>
          <span className="text-xs font-normal text-gray-500">{tenants.length} firma</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {tenants.map((tenant) => (
          <DropdownMenuItem
            key={tenant.id}
            onClick={() => handleTenantSelect(tenant)}
            className={`cursor-pointer ${activeTenant?.id === tenant.id ? 'bg-blue-50 text-blue-700' : ''}`}
          >
            <div className="flex items-center space-x-3 w-full">
              <Building2 className={`h-4 w-4 ${activeTenant?.id === tenant.id ? 'text-blue-600' : 'text-gray-500'}`} />
              <div className="flex-1 min-w-0">
                <div className="truncate font-medium">{tenant.name}</div>
                <div className="text-xs text-gray-500 truncate">{tenant.slug}</div>
              </div>
              {activeTenant?.id === tenant.id && (
                <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0" />
              )}
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleNewTenant} className="cursor-pointer text-blue-600">
          <Plus className="h-4 w-4 mr-2" />
          Yeni Firma Oluştur
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleManageTenants} className="cursor-pointer">
          <Settings className="h-4 w-4 mr-2" />
          Tüm Firmaları Yönet
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}