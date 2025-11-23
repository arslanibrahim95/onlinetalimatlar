'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/tenant-context';
import { createLogger } from '@/lib/logger';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  File, 
  AlertCircle, 
  CheckCircle, 
  Download,
  Eye,
  Save,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';

interface BulkInstructionData {
  code: string;
  title: string;
  content?: string;
  department?: string;
  employee?: string;
  validUntil?: string;
  priority?: string;
  status?: 'active' | 'draft' | 'archived';
  tags?: string[];
  category?: string;
}

interface ImportMapping {
  sourceField: string;
  targetField: string;
  dataType: 'text' | 'date' | 'number' | 'select' | 'boolean';
  required: boolean;
  validation?: string;
  transformation?: string;
}

interface ImportResult {
  total: number;
  success: number;
  failed: number;
  warnings: number;
  errors: ValidationError[];
  importedInstructions: BulkInstructionData[];
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

// Utility function to extract text from Word documents
async function extractTextFromWord(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/api/extract/word', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Word dosyası işlenirken bir hata oluştu');
    }

    const result = await response.json();
    return result.text;
  } catch (error) {
    const wordLogger = createLogger('ExtractWord');
    wordLogger.error('Word dosyası okunurken hata:', error);
    throw new Error('Word dosyası işlenirken bir hata oluştu');
  }
}

// Utility function to extract text from PDF documents
async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/api/extract/pdf', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('PDF dosyası işlenirken bir hata oluştu');
    }

    const result = await response.json();
    return result.text;
  } catch (error) {
    const pdfLogger = createLogger('ExtractPDF');
    pdfLogger.error('PDF dosyası okunurken hata:', error);
    throw new Error('PDF dosyası işlenirken bir hata oluştu');
  }
}

// Enhanced data mapping system with intelligent field detection
const FIELD_MAPPINGS = {
  // Turkish field names
  'kod': 'code',
  'talimat kodu': 'code',
  'talimat no': 'code',
  'no': 'code',
  'başlık': 'title',
  'konu': 'title',
  'talimat başlığı': 'title',
  'içerik': 'content',
  'açıklama': 'content',
  'detay': 'content',
  'metin': 'content',
  'departman': 'department',
  'bölüm': 'department',
  'birim': 'department',
  'çalışan': 'employee',
  'personel': 'employee',
  'sorumlu': 'employee',
  'geçerlilik tarihi': 'validUntil',
  'bitiş tarihi': 'validUntil',
  'son geçerlilik': 'validUntil',
  'öncelik': 'priority',
  'önem': 'priority',
  'aciliyet': 'priority',
  'durum': 'status',
  'statü': 'status',
  'etiketler': 'tags',
  'tag': 'tags',
  'kategori': 'category',
  'sınıf': 'category',
  'tip': 'category'
};

// Function to normalize and map field names
function normalizeFieldName(fieldName: string): string {
  if (!fieldName) return '';
  const normalized = fieldName.toLowerCase().trim();
  return FIELD_MAPPINGS[normalized as keyof typeof FIELD_MAPPINGS] || normalized;
}

// Enhanced text parsing with better pattern recognition
function parseInstructionsFromText(text: string): BulkInstructionData[] {
  const lines = text.split('\n').filter(line => line.trim());
  const instructions: BulkInstructionData[] = [];
  
  let currentInstruction: Partial<BulkInstructionData> = {};
  let inInstructionBlock = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Look for instruction code pattern with various formats
    const codePatterns = [
      /^(TAL-\d{3})[:\s-]+(.+)$/i,           // TAL-001: Title
      /^(\d{3})[:\s-]+(.+)$/i,                // 001: Title
      /^Talimat\s+(\d+)[:\s-]+(.+)$/i,        // Talimat 1: Title
      /^(.+?)\s*\((TAL-\d{3})\)$/i,          // Title (TAL-001)
      /^(TAL-\d{3})$/i                        // Just TAL-001
    ];
    
    let codeMatch = null;
    for (const pattern of codePatterns) {
      const match = line.match(pattern);
      if (match) {
        codeMatch = match;
        break;
      }
    }
    
    if (codeMatch) {
      // Save previous instruction if exists
      if (currentInstruction.code && currentInstruction.title) {
        instructions.push(currentInstruction as BulkInstructionData);
      }
      
      // Start new instruction
      currentInstruction = {
        code: codeMatch[1].startsWith('TAL-') ? codeMatch[1].toUpperCase() : `TAL-${codeMatch[1].padStart(3, '0')}`,
        title: codeMatch[2] || line.replace(codeMatch[1], '').trim() || 'Talimat'
      };
      inInstructionBlock = true;
      continue;
    }
    
    // Look for field-value pairs with various formats
    const fieldValueMatch = line.match(/^(.+?)[:\s]+(.+)$/);
    if (fieldValueMatch && inInstructionBlock) {
      const fieldName = normalizeFieldName(fieldValueMatch[1]);
      const fieldValue = fieldValueMatch[2].trim();
      
      switch (fieldName) {
        case 'content':
        case 'içerik':
          currentInstruction.content = fieldValue;
          break;
        case 'department':
        case 'departman':
          currentInstruction.department = fieldValue;
          break;
        case 'employee':
        case 'çalışan':
          currentInstruction.employee = fieldValue;
          break;
        case 'validUntil':
        case 'geçerlilik':
          currentInstruction.validUntil = normalizeDate(fieldValue);
          break;
        case 'priority':
        case 'öncelik':
          currentInstruction.priority = normalizePriority(fieldValue);
          break;
        case 'status':
        case 'durum':
          currentInstruction.status = normalizeStatus(fieldValue);
          break;
        case 'tags':
        case 'etiketler':
          currentInstruction.tags = fieldValue.split(',').map(tag => tag.trim());
          break;
        case 'category':
        case 'kategori':
          currentInstruction.category = fieldValue;
          break;
      }
      continue;
    }
    
    // Look for content continuation (paragraphs)
    if (inInstructionBlock && line.length > 20 && !line.includes(':')) {
      if (currentInstruction.content) {
        currentInstruction.content += ' ' + line;
      } else if (!currentInstruction.title || currentInstruction.title.length < 10) {
        // If title is too short, this might be part of the title
        currentInstruction.title = (currentInstruction.title || '') + ' ' + line;
      } else {
        currentInstruction.content = line;
      }
    }
    
    // Look for section separators or new instruction indicators
    if (line.match(/^[-=]{3,}/) || line.match(/^\d+\./)) {
      if (currentInstruction.code && currentInstruction.title) {
        instructions.push(currentInstruction as BulkInstructionData);
        currentInstruction = {};
        inInstructionBlock = false;
      }
    }
  }
  
  // Don't forget the last instruction
  if (currentInstruction.code && currentInstruction.title) {
    instructions.push(currentInstruction as BulkInstructionData);
  }
  
  return instructions;
}

// Helper functions for data normalization
function normalizeDate(dateStr: string): string {
  // Try to parse various date formats
  const formats = [
    /(\d{4})-(\d{2})-(\d{2})/,           // YYYY-MM-DD
    /(\d{2})\/(\d{2})\/(\d{4})/,          // DD/MM/YYYY
    /(\d{2})\.(\d{2})\.(\d{4})/,          // DD.MM.YYYY
    /(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/, // DD Month YYYY
  ];
  
  for (const format of formats) {
    const match = dateStr.match(format);
    if (match) {
      // Return ISO format
      if (match.length === 4 && match[1].length === 4) {
        return `${match[1]}-${match[2]}-${match[3]}`;
      } else if (match.length === 4) {
        return `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
      }
    }
  }
  
  return dateStr;
}

function normalizePriority(priority: string): string {
  const priorityMap: { [key: string]: string } = {
    'yüksek': 'Yüksek',
    'high': 'Yüksek',
    'orta': 'Orta',
    'medium': 'Orta',
    'normal': 'Orta',
    'düşük': 'Düşük',
    'low': 'Düşük',
    'acil': 'Yüksek',
    'critical': 'Yüksek'
  };
  
  return priorityMap[priority.toLowerCase()] || priority;
}

function normalizeStatus(status: string): 'active' | 'draft' | 'archived' {
  const statusMap: { [key: string]: 'active' | 'draft' | 'archived' } = {
    'aktif': 'active',
    'active': 'active',
    'yayında': 'active',
    'published': 'active',
    'taslak': 'draft',
    'draft': 'draft',
    'tasarım': 'draft',
    'arsiv': 'archived',
    'archived': 'archived',
    'pasif': 'archived',
    'inactive': 'archived'
  };
  
  return statusMap[status.toLowerCase()] || 'draft';
}

// Function to detect field mappings from Excel headers
function detectExcelFieldMappings(firstRow: Record<string, unknown>): { [key: string]: string } {
  const mappings: { [key: string]: string } = {};
  const headers = Object.keys(firstRow);
  
  headers.forEach(header => {
    const normalizedHeader = normalizeFieldName(header);
    if (normalizedHeader && normalizedHeader !== header.toLowerCase().trim()) {
      mappings[header] = normalizedHeader;
    }
  });
  
  // If no mappings found, try to match by similarity
  if (Object.keys(mappings).length === 0) {
    headers.forEach(header => {
      const lowerHeader = header.toLowerCase().trim();
      
      // Direct matches
      if (FIELD_MAPPINGS[lowerHeader as keyof typeof FIELD_MAPPINGS]) {
        mappings[header] = FIELD_MAPPINGS[lowerHeader as keyof typeof FIELD_MAPPINGS];
      }
      // Fuzzy matches for common variations
      else if (lowerHeader.includes('kod') || lowerHeader.includes('code')) {
        mappings[header] = 'code';
      } else if (lowerHeader.includes('başlık') || lowerHeader.includes('title') || lowerHeader.includes('konu')) {
        mappings[header] = 'title';
      } else if (lowerHeader.includes('içerik') || lowerHeader.includes('content') || lowerHeader.includes('açıklama')) {
        mappings[header] = 'content';
      } else if (lowerHeader.includes('departman') || lowerHeader.includes('department') || lowerHeader.includes('bölüm')) {
        mappings[header] = 'department';
      } else if (lowerHeader.includes('çalışan') || lowerHeader.includes('employee') || lowerHeader.includes('personel')) {
        mappings[header] = 'employee';
      } else if (lowerHeader.includes('tarih') || lowerHeader.includes('date') || lowerHeader.includes('geçerlilik')) {
        mappings[header] = 'validUntil';
      } else if (lowerHeader.includes('öncelik') || lowerHeader.includes('priority') || lowerHeader.includes('önem')) {
        mappings[header] = 'priority';
      }
    });
  }
  
  return mappings;
}

// Function to get appropriate file icon based on file extension
function getFileIcon(fileName: string) {
  const extension = fileName.split('.').pop()?.toLowerCase();
  switch (extension) {
    case 'xlsx':
    case 'xls':
      return <FileSpreadsheet className="h-8 w-8 text-green-600" />;
    case 'docx':
      return <FileText className="h-8 w-8 text-blue-600" />;
    case 'pdf':
      return <FileText className="h-8 w-8 text-red-600" />;
    default:
      return <File className="h-8 w-8 text-gray-600" />;
  }
}

export default function BulkUploadPage() {
  const router = useRouter();
  const { activeTenant } = useTenant();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logger = createLogger('BulkUploadPage');
  
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<BulkInstructionData[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'selected' | 'validating' | 'mapping' | 'preview' | 'uploading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string>('');
  const [successCount, setSuccessCount] = useState(0);
  const [fieldMappings, setFieldMappings] = useState<{ [key: string]: string }>({});
  const [detectedHeaders, setDetectedHeaders] = useState<string[]>([]);
  const [importSummary, setImportSummary] = useState<ImportResult | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setUploadStatus('selected');
      setPreviewData([]);
      setValidationErrors([]);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        'Kod': 'TAL-001',
        'Başlık': 'Güvenlik Talimatı',
        'İçerik': 'Tüm personel acil çıkışları kullanmalıdır...',
        'Departman': 'Üretim',
        'Çalışan': 'Ahmet Yılmaz',
        'Geçerlilik Tarihi': '2024-12-31',
        'Öncelik': 'Yüksek'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Talimat Şablonu');
    
    // Sütun genişliklerini ayarla
    ws['!cols'] = [
      { wch: 10 }, // Kod
      { wch: 30 }, // Başlık
      { wch: 50 }, // İçerik
      { wch: 20 }, // Departman
      { wch: 25 }, // Çalışan
      { wch: 15 }, // Geçerlilik Tarihi
      { wch: 10 }  // Öncelik
    ];

    XLSX.writeFile(wb, 'talimat-sablonu.xlsx');
  };

  const validateData = (data: BulkInstructionData[]): ValidationError[] => {
    const errors: ValidationError[] = [];
    const codeSet = new Set<string>();
    
    data.forEach((row, index) => {
      const rowNum = index + 1;
      
      // Required field validations
      if (!row.code?.trim()) {
        errors.push({ row: rowNum, field: 'Kod', message: 'Kod alanı zorunludur' });
      }
      if (!row.title?.trim()) {
        errors.push({ row: rowNum, field: 'Başlık', message: 'Başlık alanı zorunludur' });
      }
      
      // Code format validation
      if (row.code && !row.code.match(/^TAL-\d{3}$/)) {
        errors.push({ row: rowNum, field: 'Kod', message: 'Kod formatı TAL-001 şeklinde olmalıdır' });
      }
      
      // Duplicate code validation within the batch
      if (row.code && codeSet.has(row.code)) {
        errors.push({ row: rowNum, field: 'Kod', message: `Kod '${row.code}' bu toplu yüklemede tekrar ediyor` });
      }
      if (row.code) {
        codeSet.add(row.code);
      }
      
      // Title length validation
      if (row.title && row.title.length > 200) {
        errors.push({ row: rowNum, field: 'Başlık', message: 'Başlık en fazla 200 karakter olabilir' });
      }
      
      // Content length validation
      if (row.content && row.content.length > 5000) {
        errors.push({ row: rowNum, field: 'İçerik', message: 'İçerik en fazla 5000 karakter olabilir' });
      }
      
      // Date format validation
      if (row.validUntil && !isValidDate(row.validUntil)) {
        errors.push({ row: rowNum, field: 'Geçerlilik Tarihi', message: 'Geçerli bir tarih formatı girin (YYYY-AA-GG)' });
      }
      
      // Priority validation
      if (row.priority && !['Düşük', 'Orta', 'Yüksek'].includes(row.priority)) {
        errors.push({ row: rowNum, field: 'Öncelik', message: 'Öncelik Düşük, Orta veya Yüksek olmalıdır' });
      }
      
      // Status validation
      if (row.status && !['active', 'draft', 'archived'].includes(row.status)) {
        errors.push({ row: rowNum, field: 'Durum', message: 'Durum active, draft veya archived olmalıdır' });
      }
      
      // Tags validation
      if (row.tags && row.tags.length > 10) {
        errors.push({ row: rowNum, field: 'Etiketler', message: 'En fazla 10 etiket girilebilir' });
      }
      
      // Category length validation
      if (row.category && row.category.length > 50) {
        errors.push({ row: rowNum, field: 'Kategori', message: 'Kategori en fazla 50 karakter olabilir' });
      }
      
      // Department and employee validation (warnings)
      if (row.department && row.department.length > 100) {
        errors.push({ row: rowNum, field: 'Departman', message: 'Departman adı en fazla 100 karakter olabilir' });
      }
      
      if (row.employee && row.employee.length > 100) {
        errors.push({ row: rowNum, field: 'Çalışan', message: 'Çalışan adı en fazla 100 karakter olabilir' });
      }
    });

    return errors;
  };
  
  // Helper function to validate date format
  function isValidDate(dateString: string): boolean {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) return false;
    
    const date = new Date(dateString);
    const today = new Date();
    
    // Check if it's a valid date
    if (isNaN(date.getTime())) return false;
    
    // Check if date is not in the past (optional - can be removed if past dates are allowed)
    // return date >= today;
    
    return true;
  }

  const processFile = async () => {
    if (!file || !activeTenant) return;

    setIsLoading(true);
    setUploadStatus('validating');
    setError('');

    try {
      let formattedData: BulkInstructionData[] = [];
      let detectedMappings: { [key: string]: string } = {};
      let headers: string[] = [];
      const fileExtension = file.name.split('.').pop()?.toLowerCase();

      switch (fileExtension) {
        case 'xlsx':
        case 'xls':
          // Enhanced Excel processing with intelligent field mapping
          const data = await file.arrayBuffer();
          const workbook = XLSX.read(data);
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as Record<string, unknown>[];

          if (jsonData.length === 0) {
            throw new Error('Excel dosyası boş veya okunamadı');
          }

          // Detect field mappings from the first row
          detectedMappings = detectExcelFieldMappings(jsonData[0]);
          headers = Object.keys(jsonData[0]);
          
          formattedData = jsonData.map((row, index: number) => {
            const instruction: Partial<BulkInstructionData> = {};
            
            // Apply field mappings
            Object.keys(detectedMappings).forEach(sourceField => {
              const targetField = detectedMappings[sourceField];
              const value = row[sourceField];
              
              if (value !== undefined && value !== null && value !== '') {
                switch (targetField) {
                  case 'code':
                    instruction.code = String(value).trim();
                    break;
                  case 'title':
                    instruction.title = String(value).trim();
                    break;
                  case 'content':
                    instruction.content = String(value).trim();
                    break;
                  case 'department':
                    instruction.department = String(value).trim();
                    break;
                  case 'employee':
                    instruction.employee = String(value).trim();
                    break;
                  case 'validUntil':
                    instruction.validUntil = normalizeDate(String(value));
                    break;
                  case 'priority':
                    instruction.priority = normalizePriority(String(value));
                    break;
                  case 'status':
                    instruction.status = normalizeStatus(String(value));
                    break;
                  case 'tags':
                    instruction.tags = String(value).split(',').map(tag => tag.trim());
                    break;
                  case 'category':
                    instruction.category = String(value).trim();
                    break;
                }
              }
            });
            
            // Auto-generate code if not provided
            if (!instruction.code && instruction.title) {
              instruction.code = `TAL-${(index + 1).toString().padStart(3, '0')}`;
            }
            
            // Set default status if not provided
            if (!instruction.status) {
              instruction.status = 'draft';
            }
            
            return instruction as BulkInstructionData;
          });
          break;

        case 'docx':
          // Word processing
          const wordText = await extractTextFromWord(file);
          formattedData = parseInstructionsFromText(wordText);
          break;

        case 'pdf':
          // PDF processing
          const pdfText = await extractTextFromPDF(file);
          formattedData = parseInstructionsFromText(pdfText);
          break;

        default:
          throw new Error('Desteklenmeyen dosya formatı. Lütfen Excel (.xlsx, .xls), Word (.docx) veya PDF (.pdf) dosyası kullanın.');
      }

      const errors = validateData(formattedData);
      setValidationErrors(errors);
      setPreviewData(formattedData);
      setFieldMappings(detectedMappings);
      setDetectedHeaders(headers);
      
      // If Excel file with field mappings, show mapping interface
      if ((fileExtension === 'xlsx' || fileExtension === 'xls') && Object.keys(detectedMappings).length > 0) {
        setUploadStatus('mapping');
      } else if (errors.length === 0) {
        setUploadStatus('preview');
      } else {
        setUploadStatus('error');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Dosya işlenirken bir hata oluştu. Lütfen dosya formatını kontrol edin.');
      setUploadStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const uploadInstructions = async () => {
    if (!previewData.length || !activeTenant) return;

    setIsLoading(true);
    setUploadStatus('uploading');
    setError('');
    setProgress(0);

    try {
      const batchSize = 10;
      let uploaded = 0;
      const successfulInstructions: BulkInstructionData[] = [];
      const failedInstructions: { instruction: BulkInstructionData; error: string }[] = [];

      for (let i = 0; i < previewData.length; i += batchSize) {
        const batch = previewData.slice(i, i + batchSize);
        
        try {
          const response = await fetch('/api/instructions/bulk', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              instructions: batch,
              tenantId: activeTenant.id
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            batch.forEach(instruction => {
              failedInstructions.push({
                instruction,
                error: errorData.error || 'Bilinmeyen hata'
              });
            });
          } else {
            const result = await response.json();
            successfulInstructions.push(...batch);
            uploaded += batch.length;
          }
        } catch (error) {
          batch.forEach(instruction => {
            failedInstructions.push({
              instruction,
              error: 'Ağ hatası'
            });
          });
        }

        setProgress((uploaded / previewData.length) * 100);
      }

      // Create import summary
      const summary: ImportResult = {
        total: previewData.length,
        success: successfulInstructions.length,
        failed: failedInstructions.length,
        warnings: validationErrors.filter(e => !e.field.includes('zorunlu')).length,
        errors: validationErrors,
        importedInstructions: successfulInstructions
      };
      
      setImportSummary(summary);
      setSuccessCount(successfulInstructions.length);
      setUploadStatus('success');
      
      // Show detailed results
      if (failedInstructions.length > 0) {
        setError(`${failedInstructions.length} talimat yüklenemedi. Detaylar için sonuçları kontrol edin.`);
      }
    } catch (error) {
      setError('Talimatlar yüklenirken bir hata oluştu.');
      setUploadStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setPreviewData([]);
    setValidationErrors([]);
    setUploadStatus('idle');
    setError('');
    setProgress(0);
    setFieldMappings({});
    setDetectedHeaders([]);
    setImportSummary(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const applyFieldMappings = () => {
    // Re-process the data with updated field mappings
    setUploadStatus('preview');
  };

  const updateFieldMapping = (sourceField: string, targetField: string) => {
    setFieldMappings(prev => ({
      ...prev,
      [sourceField]: targetField
    }));
  };

  const generateImportSummary = (): ImportResult => {
    const total = previewData.length;
    const success = previewData.filter(row => {
      return row.code?.trim() && row.title?.trim();
    }).length;
    const failed = total - success;
    
    return {
      total,
      success,
      failed,
      warnings: validationErrors.filter(e => !e.field.includes('zorunlu')).length,
      errors: validationErrors,
      importedInstructions: previewData
    };
  };

  if (!activeTenant) {
    return (
      <div className="space-y-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Lütfen önce bir firma seçin.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Veri Yükleme Merkezi</h1>
          <p className="mt-2 text-gray-600">
            Excel veya diğer dosya formatlarını kullanarak sisteme toplu veri aktarın.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={downloadTemplate}
          className="flex items-center space-x-2"
        >
          <Download className="h-4 w-4" />
          <span>Şablon İndir</span>
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {uploadStatus === 'idle' && (
        <Card>
          <CardHeader>
            <CardTitle>Dosya Seçin</CardTitle>
            <CardDescription>
              Excel (.xlsx, .xls), Word (.docx) veya PDF (.pdf) dosyası seçin veya sürükleyip bırakın
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <div className="space-y-2">
                <p className="text-lg font-medium text-gray-900">Talimat dosyası yükleyin</p>
                <p className="text-sm text-gray-500">
                  Maksimum 1000 talimat, Excel (.xlsx, .xls), Word (.docx) veya PDF (.pdf) formatında
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.docx,.pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="mt-4"
                disabled={isLoading}
              >
                Dosya Seç
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {file && uploadStatus === 'selected' && (
        <Card>
          <CardHeader>
            <CardTitle>Seçilen Dosya</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                {getFileIcon(file.name)}
                <div>
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={resetForm}
                className="text-red-600 hover:text-red-700"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 flex space-x-3">
              <Button
                onClick={processFile}
                disabled={isLoading}
                className="flex items-center space-x-2"
              >
                <Eye className="h-4 w-4" />
                <span>Önizleme</span>
              </Button>
              <Button
                variant="outline"
                onClick={resetForm}
                disabled={isLoading}
              >
                İptal
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {uploadStatus === 'error' && validationErrors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">Doğrulama Hataları</CardTitle>
            <CardDescription>
              Lütfen aşağıdaki hataları düzeltin ve tekrar deneyin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {validationErrors.map((error, index) => (
                <div key={index} className="flex items-center space-x-2 p-2 bg-red-50 rounded">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-700">
                    Satır {error.row}: {error.field} - {error.message}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex space-x-3">
              <Button
                onClick={processFile}
                disabled={isLoading}
              >
                Tekrar Dene
              </Button>
              <Button
                variant="outline"
                onClick={resetForm}
              >
                Yeni Dosya
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {uploadStatus === 'mapping' && Object.keys(fieldMappings).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Alan Eşleştirme</CardTitle>
            <CardDescription>
              Excel dosyasındaki alanları sistem alanlarıyla eşleştirin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Bulunan Alanlar:</strong> {detectedHeaders.join(', ')}
                </p>
              </div>
              
              <div className="space-y-3">
                {Object.entries(fieldMappings).map(([sourceField, targetField]) => (
                  <div key={sourceField} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-gray-900">{sourceField}</span>
                      <span className="text-gray-500">→</span>
                      <span className="text-green-600 font-medium">{targetField}</span>
                    </div>
                    <select
                      value={targetField}
                      onChange={(e) => updateFieldMapping(sourceField, e.target.value)}
                      className="text-sm border rounded px-2 py-1"
                    >
                      <option value="code">Kod</option>
                      <option value="title">Başlık</option>
                      <option value="content">İçerik</option>
                      <option value="department">Departman</option>
                      <option value="employee">Çalışan</option>
                      <option value="validUntil">Geçerlilik Tarihi</option>
                      <option value="priority">Öncelik</option>
                      <option value="status">Durum</option>
                      <option value="tags">Etiketler</option>
                      <option value="category">Kategori</option>
                      <option value="">Atla</option>
                    </select>
                  </div>
                ))}
              </div>
              
              <div className="flex space-x-3">
                <Button onClick={applyFieldMappings} className="flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>Önizlemeye Geç</span>
                </Button>
                <Button variant="outline" onClick={resetForm}>
                  İptal
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {uploadStatus === 'preview' && previewData.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>İçe Aktarma Özeti</CardTitle>
              <CardDescription>
                Toplam {previewData.length} talimat bulundu
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {previewData.filter(row => row.code?.trim() && row.title?.trim()).length}
                  </div>
                  <div className="text-sm text-green-700">Başarılı</div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {validationErrors.length}
                  </div>
                  <div className="text-sm text-red-700">Hata</div>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {previewData.filter(row => row.department || row.employee || row.priority).length}
                  </div>
                  <div className="text-sm text-yellow-700">Ek Bilgi</div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {Object.keys(fieldMappings).length}
                  </div>
                  <div className="text-sm text-blue-700">Alan Eşleştirme</div>
                </div>
              </div>
              
              {validationErrors.length > 0 && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-medium text-red-800 mb-2">Dikkat Edilmesi Gerekenler:</h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    {validationErrors.slice(0, 5).map((error, index) => (
                      <li key={index}>• Satır {error.row}: {error.field} - {error.message}</li>
                    ))}
                    {validationErrors.length > 5 && (
                      <li>• ve {validationErrors.length - 5} hata daha...</li>
                    )}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Önizleme ({previewData.length} talimat)</CardTitle>
              <CardDescription>
                Yüklenmeye hazır talimatları gözden geçirin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {previewData.slice(0, 10).map((instruction, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            instruction.status === 'active' ? 'bg-green-100 text-green-800' :
                            instruction.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {instruction.status || 'draft'}
                          </span>
                          <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                            {instruction.code}
                          </span>
                        </div>
                        <p className="font-medium text-lg">{instruction.title}</p>
                        {instruction.content && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {instruction.content}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                          {instruction.department && (
                            <span className="bg-blue-50 px-2 py-1 rounded">
                              📁 {instruction.department}
                            </span>
                          )}
                          {instruction.employee && (
                            <span className="bg-green-50 px-2 py-1 rounded">
                              👤 {instruction.employee}
                            </span>
                          )}
                          {instruction.priority && (
                            <span className={`px-2 py-1 rounded ${
                              instruction.priority === 'Yüksek' ? 'bg-red-50 text-red-700' :
                              instruction.priority === 'Orta' ? 'bg-yellow-50 text-yellow-700' :
                              'bg-gray-50 text-gray-700'
                            }`}>
                              {instruction.priority}
                            </span>
                          )}
                          {instruction.validUntil && (
                            <span className="bg-purple-50 px-2 py-1 rounded">
                              📅 {instruction.validUntil}
                            </span>
                          )}
                          {instruction.category && (
                            <span className="bg-indigo-50 px-2 py-1 rounded">
                              🏷️ {instruction.category}
                            </span>
                          )}
                          {instruction.tags && instruction.tags.length > 0 && (
                            <span className="bg-gray-50 px-2 py-1 rounded">
                              🏷️ {instruction.tags.join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {previewData.length > 10 && (
                  <div className="text-center text-sm text-gray-500 py-2">
                    ve {previewData.length - 10} talimat daha...
                  </div>
                )}
              </div>
              <div className="mt-6 flex space-x-3">
                <Button
                  onClick={uploadInstructions}
                  disabled={isLoading || validationErrors.length > 0}
                  className="flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    Yükle ({previewData.filter(row => row.code?.trim() && row.title?.trim()).length} talimat)
                  </span>
                </Button>
                <Button
                  variant="outline"
                  onClick={resetForm}
                  disabled={isLoading}
                >
                  İptal
                </Button>
                {Object.keys(fieldMappings).length > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => setUploadStatus('mapping')}
                    disabled={isLoading}
                  >
                    Alanları Yeniden Eşleştir
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {uploadStatus === 'uploading' && (
        <Card>
          <CardHeader>
            <CardTitle>Yükleniyor...</CardTitle>
            <CardDescription>
              Talimatlar sisteme yükleniyor, lütfen bekleyin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-600 text-center">
                %{Math.round(progress)} tamamlandı
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {uploadStatus === 'success' && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-green-600 flex items-center space-x-2">
                <CheckCircle className="h-5 w-5" />
                <span>İçe Aktarma Tamamlandı!</span>
              </CardTitle>
              <CardDescription>
                {successCount} talimat başarıyla içe aktarıldı
                {importSummary && (
                  <div className="mt-2 text-sm text-gray-600">
                    Toplam: {importSummary.total} | Başarılı: {importSummary.success} | Başarısız: {importSummary.failed}
                  </div>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {importSummary && (
                <div className="space-y-4 mb-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">{importSummary.success}</div>
                      <div className="text-sm text-green-700">Başarılı</div>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-red-600">{importSummary.failed}</div>
                      <div className="text-sm text-red-700">Başarısız</div>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-yellow-600">{importSummary.warnings}</div>
                      <div className="text-sm text-yellow-700">Uyarı</div>
                    </div>
                  </div>

                  {Object.keys(fieldMappings).length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-medium text-blue-800 mb-2">Alan Eşleştirmeleri:</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {Object.entries(fieldMappings).map(([source, target]) => (
                          <div key={source} className="flex justify-between">
                            <span className="text-blue-700">{source}</span>
                            <span className="text-blue-900 font-medium">→ {target}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {importSummary.errors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="font-medium text-red-800 mb-2">İçe Aktarma Hataları:</h4>
                      <div className="max-h-32 overflow-y-auto space-y-1 text-sm">
                        {importSummary.errors.slice(0, 10).map((error, index) => (
                          <div key={index} className="text-red-700">
                            • Satır {error.row}: {error.field} - {error.message}
                          </div>
                        ))}
                        {importSummary.errors.length > 10 && (
                          <div className="text-red-600 font-medium">
                            ... ve {importSummary.errors.length - 10} hata daha
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex space-x-3">
                <Button
                  onClick={() => router.push('/dashboard/instructions')}
                  className="flex items-center space-x-2"
                >
                  <Eye className="h-4 w-4" />
                  <span>Talimatları Görüntüle</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={resetForm}
                >
                  Yeni İçe Aktarma
                </Button>
                {importSummary && importSummary.success > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Download import report
                      const report = {
                        timestamp: new Date().toISOString(),
                        summary: importSummary,
                        fieldMappings: fieldMappings,
                        tenantId: activeTenant.id
                      };
                      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `import-report-${new Date().toISOString().split('T')[0]}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="flex items-center space-x-2"
                  >
                    <Download className="h-4 w-4" />
                    <span>Rapor İndir</span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}