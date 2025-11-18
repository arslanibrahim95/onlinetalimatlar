'use client';

import { useState } from 'react';
import { validateTCKimlikNo } from '@/lib/validation';

interface TCInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
}

export default function TCInput({ value, onChange, placeholder = "TC Kimlik No", className = "", required = false }: TCInputProps) {
  const [error, setError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    const digitsOnly = input.replace(/\D/g, '');
    
    // Limit to 11 digits
    if (digitsOnly.length <= 11) {
      onChange(digitsOnly);
      
      // Validate if we have 11 digits
      if (digitsOnly.length === 11) {
        if (validateTCKimlikNo(digitsOnly)) {
          setError('');
        } else {
          setError('Geçersiz TC Kimlik No');
        }
      } else if (digitsOnly.length > 0) {
        setError('TC Kimlik No 11 haneli olmalıdır');
      } else {
        setError('');
      }
    }
  };

  return (
    <div className="space-y-1">
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={className}
        required={required}
        maxLength={11}
      />
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}