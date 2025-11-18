'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface Tenant {
  id: string;
  name: string;
  slug: string;
}

interface TenantContextType {
  activeTenant: Tenant | null;
  setActiveTenant: (tenant: Tenant | null) => void;
  clearActiveTenant: () => void;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [activeTenant, setActiveTenantState] = useState<Tenant | null>(null);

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
      clearActiveTenant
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