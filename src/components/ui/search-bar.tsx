import { Input } from "@/components/ui/input";
import { Search, Filter, X, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onFilterClick?: () => void;
  showClear?: boolean;
}

export default function SearchBar({ value, onChange, placeholder, onFilterClick, showClear = true }: Props) {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onChange("");
  };

  return (
    <div className="relative">
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 bg-slate-50 rounded-lg border border-slate-200">
          <Search className="h-4 w-4 text-slate-500" />
        </div>
        <Input
          type="text"
          placeholder={placeholder || "Talimat ara..."}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`
            w-full border border-slate-200 rounded-lg px-4 py-3 pl-12 text-sm 
            focus:ring-2 focus:ring-indigo-500 focus:outline-none focus:border-indigo-500
            transition-all duration-200 bg-white
            ${isFocused ? 'shadow-md border-indigo-300' : 'hover:border-slate-300'}
          `}
          aria-label="Talimat arama"
        />
        {value && showClear && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-slate-100 rounded-lg"
            aria-label="Aramayı temizle"
          >
            <X className="h-4 w-4 text-slate-500 hover:text-slate-700" />
          </Button>
        )}
      </div>
      {onFilterClick && (
        <Button
          variant="outline"
          size="sm"
          onClick={onFilterClick}
          className="absolute -right-12 top-0 h-11 px-3 bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
          aria-label="Filtrele"
        >
          <SlidersHorizontal className="h-4 w-4 text-slate-600" />
        </Button>
      )}
    </div>
  );
}