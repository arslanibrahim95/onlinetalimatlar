'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface Tenant {
  id: string;
  name: string;
  slug: string;
}

interface TenantContextType {
  activeTenant: Tenant | null;
  setActiveTenant: (tenant: Tenant | null) => void;
  clearActiveTenant: () => void;
  availableTenants: Tenant[];
  fetchAvailableTenants: () => Promise<void>;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [activeTenant, setActiveTenantState] = useState<Tenant | null>(null);
  const [availableTenants, setAvailableTenants] = useState<Tenant[]>([]);

  useEffect(() => {
    // Load active tenant from sessionStorage on mount
    const stored = sessionStorage.getItem('activeTenant');
    if (stored) {
      try {
        const tenant = JSON.parse(stored);
        // Use a microtask to avoid synchronous setState in effect
        Promise.resolve().then(() => setActiveTenantState(tenant));
      } catch (error) {
        console.error('Failed to parse stored tenant:', error);
        sessionStorage.removeItem('activeTenant');
      }
    }
  }, []);
  
  const fetchAvailableTenants = useCallback(async () => {
    try {
      const response = await fetch('/api/tenants');
      if (!response.ok) {
        throw new Error('Failed to fetch tenants');
      }
      const data = await response.json();
      setAvailableTenants(data.tenants || data);
    } catch (error) {
      console.error(error);
      setAvailableTenants([]);
    }
  }, []);

  const setActiveTenant = (tenant: Tenant | null) => {
    setActiveTenantState(tenant);
    if (tenant) {
      sessionStorage.setItem('activeTenant', JSON.stringify(tenant));
    } else {
      sessionStorage.removeItem('activeTenant');
    }
  };

  const clearActiveTenant = () => {
    setActiveTenantState(null);
    sessionStorage.removeItem('activeTenant');
  };

  return (
    <TenantContext.Provider value={{
      activeTenant,
      setActiveTenant,
      clearActiveTenant,
      availableTenants,
      fetchAvailableTenants
    }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
}