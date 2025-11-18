"use client";

import { useTenant } from "@/contexts/tenant-context";
import { useEffect, useState } from "react";
import NewEmployeeClient from "./NewEmployeeClient";

interface Department {
  id: string;
  name: string;
}

export default function NewEmployeePage() {
  const { activeTenant } = useTenant();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTenant) {
      fetchDepartments();
    }
  }, [activeTenant]);

  const fetchDepartments = async () => {
    try {
      const response = await fetch(`/api/departments?tenantId=${activeTenant?.id}`);
      if (response.ok) {
        const data = await response.json();
        setDepartments(data);
      }
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!activeTenant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-2xl">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Yeni Çalışan Ekle</h1>
            <p className="mt-2 text-sm text-gray-600">
              Lütfen aktif bir firma seçin.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-2xl">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Yeni Çalışan Ekle</h1>
            <p className="mt-2 text-sm text-gray-600">
              Departmanlar yükleniyor...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <NewEmployeeClient departments={departments} tenantId={activeTenant.id} />;
}