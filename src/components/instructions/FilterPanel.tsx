"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, X, RotateCcw, Check } from "lucide-react";

interface FilterOptions {
  department: string;
  dateRange: string;
  code: string;
}

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onFilterChange: (filters: FilterOptions) => void;
  departments: string[];
}

export default function FilterPanel({ isOpen, onClose, onFilterChange, departments }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterOptions>({
    department: "",
    dateRange: "",
    code: ""
  });

  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleClear = () => {
    const clearedFilters = { department: "", dateRange: "", code: "" };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl p-6 overflow-y-auto border-l border-slate-200 transform transition-transform duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: 'slideInRight 0.3s ease-out' }}
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-bold flex items-center gap-3 text-slate-900">
            <div className="p-2.5 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-xl border border-indigo-200 shadow-sm">
              <Filter className="h-5 w-5 text-indigo-600" />
            </div>
            Filtrele
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl transition-all duration-200"
          >
            <X className="h-4 w-4 text-slate-500" />
          </Button>
        </div>

        <div className="space-y-8">
          {/* Department Filter */}
          <div>
            <Label htmlFor="department" className="mb-3 block font-semibold text-slate-800">
              Departman
            </Label>
            <Select
              value={filters.department}
              onValueChange={(value) => handleFilterChange("department", value)}
            >
              <SelectTrigger id="department" className="bg-white border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded-xl shadow-sm">
                <SelectValue placeholder="Tüm departmanlar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tüm departmanlar</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Range Filter */}
          <div>
            <Label htmlFor="dateRange" className="mb-3 block font-semibold text-slate-800">
              Tarih Aralığı
            </Label>
            <Select
              value={filters.dateRange}
              onValueChange={(value) => handleFilterChange("dateRange", value)}
            >
              <SelectTrigger id="dateRange" className="bg-white border-slate-200 focus:ring-2 focus:ring-indigo-500 rounded-xl shadow-sm">
                <SelectValue placeholder="Tüm zamanlar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tüm zamanlar</SelectItem>
                <SelectItem value="today">Bugün</SelectItem>
                <SelectItem value="week">Bu hafta</SelectItem>
                <SelectItem value="month">Bu ay</SelectItem>
                <SelectItem value="year">Bu yıl</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Code Filter */}
          <div>
            <Label htmlFor="code" className="mb-3 block font-semibold text-slate-800">
              Talimat Kodu
            </Label>
            <input
              id="code"
              type="text"
              placeholder="örn: TLM-001"
              value={filters.code}
              onChange={(e) => handleFilterChange("code", e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition-all shadow-sm hover:border-slate-300"
            />
          </div>

          {/* Active Filters Summary */}
          {(filters.department || filters.dateRange || filters.code) && (
            <div className="p-4 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <Check className="h-4 w-4 text-indigo-600" />
                Aktif Filtreler
              </h4>
              <div className="space-y-2 text-xs text-slate-600">
                {filters.department && (
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
                    <Check className="h-3 w-3 text-indigo-600" />
                    <span className="font-medium">Departman: {filters.department}</span>
                  </div>
                )}
                {filters.dateRange && (
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
                    <Check className="h-3 w-3 text-indigo-600" />
                    <span className="font-medium">Tarih: {filters.dateRange}</span>
                  </div>
                )}
                {filters.code && (
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
                    <Check className="h-3 w-3 text-indigo-600" />
                    <span className="font-medium">Kod: {filters.code}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-6 border-t border-slate-200">
            <Button
              variant="outline"
              onClick={handleClear}
              className="flex-1 border-slate-200 hover:bg-slate-50 rounded-xl font-medium transition-all duration-200"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Temizle
            </Button>
            <Button
              onClick={onClose}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Check className="h-4 w-4 mr-2" />
              Uygula
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}