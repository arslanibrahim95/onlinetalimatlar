'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from "next/link";
import { validateTCKimlikNo, formatPhoneNumber, unformatPhoneNumber } from "@/lib/validation";
import PhoneInput from '@/components/PhoneInput';
import TCInput from '@/components/TCInput';

interface Department {
  id: string;
  name: string;
}

interface NewEmployeeClientProps {
  departments: Department[];
  tenantId: string;
}

export default function NewEmployeeClient({ departments, tenantId }: NewEmployeeClientProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    tcKimlikNo: '',
    position: '',
    departmentId: ''
  });
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!formData.fullName.trim()) throw new Error("Ad soyad zorunludur.");
      if (!formData.phone.trim()) throw new Error("Telefon zorunludur.");
      if (!formData.tcKimlikNo.trim()) throw new Error("TC Kimlik No zorunludur.");
      if (!formData.position.trim()) throw new Error("Görev/Ünvan zorunludur.");

      // Validate TC Kimlik No
      if (!validateTCKimlikNo(formData.tcKimlikNo)) {
        throw new Error("Geçerli bir TC Kimlik No giriniz.");
      }

      // Validate phone number
      const phoneClean = unformatPhoneNumber(formData.phone);
      const phoneRegex = /^0?5\d{9}$/;

      if (!phoneRegex.test(phoneClean)) {
        throw new Error("Geçerli bir Türk GSM numarası giriniz (05XXXXXXXXX).");
      }

      const normalizedPhone = phoneClean.startsWith("0") ? phoneClean : `0${phoneClean}`;

      // Create FormData for server action
      const submitData = new FormData();
      submitData.append('fullName', formData.fullName.trim());
      submitData.append('phone', normalizedPhone);
      submitData.append('tcKimlikNo', formData.tcKimlikNo.replace(/\s/g, ''));
      submitData.append('position', formData.position.trim());
      submitData.append('departmentId', formData.departmentId);
      submitData.append('tenantId', tenantId);

      const response = await fetch('/api/employees', {
        method: 'POST',
        body: submitData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Çalışan kaydı oluşturulamadı.');
      }

      router.push('/dashboard/employees');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Yeni Çalışan Ekle</h1>
          <p className="mt-2 text-sm text-gray-600">
            Yeni bir çalışan kaydı oluşturun.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Hata</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-6 shadow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-gray-700">
                Ad Soyad *
              </label>
              <input
                type="text"
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                placeholder="Ahmet Yılmaz"
              />
            </div>

            <div>
              <label htmlFor="position" className="mb-2 block text-sm font-medium text-gray-700">
                Görev/Ünvan *
              </label>
              <input
                type="text"
                id="position"
                value={formData.position}
                onChange={(e) => handleInputChange('position', e.target.value)}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                placeholder="İş Güvenliği Uzmanı"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="tcKimlikNo" className="mb-2 block text-sm font-medium text-gray-700">
                TC Kimlik No *
              </label>
              <TCInput
                value={formData.tcKimlikNo}
                onChange={(value) => handleInputChange('tcKimlikNo', value)}
                placeholder="12345678901"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                11 haneli TC Kimlik Numaranızı giriniz
              </p>
            </div>

            <div>
              <label htmlFor="phone" className="mb-2 block text-sm font-medium text-gray-700">
                Telefon *
              </label>
              <PhoneInput
                value={formData.phone}
                onChange={(value) => handleInputChange('phone', value)}
                placeholder="05XX XXX XX XX"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                Türk GSM numarası formatında giriniz (örn: 0532 123 45 67)
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="departmentId" className="mb-2 block text-sm font-medium text-gray-700">
              Departman
            </label>
            <select
              id="departmentId"
              value={formData.departmentId}
              onChange={(e) => handleInputChange('departmentId', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            >
              <option value="">Seçiniz...</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end space-x-4">
            <Link
              href="/dashboard/employees"
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
            >
              İptal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}