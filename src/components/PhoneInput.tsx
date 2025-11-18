'use client';

import { useState } from 'react';
import { formatPhoneNumber, unformatPhoneNumber } from '@/lib/validation';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
}

export default function PhoneInput({ value, onChange, placeholder = "05XX XXX XX XX", className = "", required = false }: PhoneInputProps) {
  const [rawValue, setRawValue] = useState(unformatPhoneNumber(value));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    const digitsOnly = input.replace(/\D/g, '');
    
    // Limit to 10 digits (without the leading 0)
    if (digitsOnly.length <= 10) {
      setRawValue(digitsOnly);
      onChange(digitsOnly);
    }
  };

  const displayValue = formatPhoneNumber(rawValue);

  return (
    <input
      type="tel"
      value={displayValue}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
      required={required}
      maxLength={13} // 05XX XXX XX XX format
    />
  );
}