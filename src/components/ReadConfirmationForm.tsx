'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Eye } from 'lucide-react';

interface ReadConfirmationFormProps {
  instructionId: string;
  onSuccess: (readLogId: string) => void;
}

export default function ReadConfirmationForm({ instructionId, onSuccess }: ReadConfirmationFormProps) {
  const [formData, setFormData] = useState({
    readerName: '',
    readerPhone: '',
    readerDepartment: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formDataObj = new FormData();
      formDataObj.append('readerName', formData.readerName.trim());
      formDataObj.append('readerPhone', formData.readerPhone.replace(/\D/g, ''));
      formDataObj.append('readerDepartment', formData.readerDepartment.trim());

      const response = await fetch(`/api/read/${instructionId}`, {
        method: 'POST',
        body: formDataObj,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'İşlem başarısız');
      }

      onSuccess(data.readLogId);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const phone = e.target.value.replace(/\D/g, '');
    if (phone.length <= 10) {
      setFormData(prev => ({
        ...prev,
        readerPhone: phone
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="readerName">Adınız Soyadınız *</Label>
          <Input
            id="readerName"
            name="readerName"
            type="text"
            required
            value={formData.readerName}
            onChange={handleInputChange}
            placeholder="Örn: Ahmet Yılmaz"
            disabled={loading}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="readerPhone">Telefon Numaranız *</Label>
          <Input
            id="readerPhone"
            name="readerPhone"
            type="tel"
            required
            value={formData.readerPhone}
            onChange={handlePhoneChange}
            placeholder="5551234567"
            disabled={loading}
            className="mt-1"
          />
          <p className="text-xs text-gray-500 mt-1">Telefon numaranıza SMS doğrulama kodu gönderilecektir.</p>
        </div>
      </div>
      <div>
        <Label htmlFor="readerDepartment">Departmanınız</Label>
        <Input
          id="readerDepartment"
          name="readerDepartment"
          type="text"
          value={formData.readerDepartment}
          onChange={handleInputChange}
          placeholder="Örn: Üretim"
          disabled={loading}
          className="mt-1"
        />
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button 
        type="submit" 
        className="w-full md:w-auto bg-blue-600 hover:bg-blue-700"
        size="lg"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Gönderiliyor...
          </>
        ) : (
          <>
            <Eye className="h-4 w-4 mr-2" />
            Okudumu Onayla
          </>
        )}
      </Button>
    </form>
  );
}