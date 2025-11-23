'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/contexts/tenant-context';
import { createLogger } from '@/lib/logger';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Upload, 
  FileText, 
  FileSpreadsheet,
  File,
  AlertCircle, 
  CheckCircle,
  Download,
  Eye,
  Save,
  X,
  Trash2,
  Plus,
  Settings
} from 'lucide-react';

interface ImportItemPreview {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  suggestedTitle: string;
  status: string;
  title?: string;
  departmentId?: string;
  category?: string;
  version?: string;
  effectiveDate?: string;
}

interface ImportBatchState {
  id: string;
  items: ImportItemPreview[];
}

type DepartmentDto = {
  id: string;
  name: string;
};

export default function InstructionImportPage() {
  const router = useRouter();
  const { activeTenant } = useTenant();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logger = createLogger('ImportPage');
  
  const [batch, setBatch] = useState<ImportBatchState | null>(null);
  const [importItems, setImportItems] = useState<ImportItemPreview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'mapping' | 'confirming' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [globalDepartment, setGlobalDepartment] = useState<string>('');
  const [globalCategory, setGlobalCategory] = useState<string>('');

  // Departmanları yükle
  const loadDepartments = async () => {
    if (!activeTenant) return;
    
    try {
      const response = await fetch(`/api/departments?tenantId=${activeTenant.id}`);
      if (response.ok) {
        const data = await response.json();
        setDepartments(data);
      }
    } catch (error) {
      logger.error('Departmanlar yüklenirken hata:', error);
    }
  };

  // Sayfa yüklendiğinde departmanları yükle
  useEffect(() => {
    loadDepartments();
  }, [activeTenant?.id]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      uploadFiles(Array.from(selectedFiles));
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const droppedFiles = Array.from(event.dataTransfer.files);
    if (droppedFiles.length > 0) {
      uploadFiles(droppedFiles);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const uploadFiles = async (files: File[]) => {
    if (!activeTenant) return;

    setIsLoading(true);
    setUploadStatus('uploading');
      setError('');
      setProgress(25); // Start at 25%

    try {
      // Dosya türü kontrolü
      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel' // .xls
      ];

      const validFiles = files.filter(file => allowedTypes.includes(file.type));
      
      if (validFiles.length === 0) {
        throw new Error('Geçerli dosya türü seçilmedi. Lütfen Word (.docx), PDF (.pdf) veya Excel (.xlsx, .xls) formatında dosyalar yükleyin.');
      }

      if (validFiles.length !== files.length) {
        setError('Bazı dosyalar desteklenmeyen formatta olduğu için atlandı. Sadece Word, PDF ve Excel dosyaları kabul edilir.');
      }

      setProgress(50); // 50% after validation

      const formData = new FormData();
      validFiles.forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch('/api/instructions/import/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        logger.error('Upload failed:', errorData);
        throw new Error(errorData.error || errorData.details || 'Dosya yüklenirken bir hata oluştu');
      }

      setProgress(75); // 75% after successful upload

      const data = await response.json();
      // Normalize the response to match our ImportBatchState type
      const normalizedItems = data.items.map((item: {
        id: string;
        fileName: string;
        mimeType: string;
        size: number;
        suggestedTitle: string;
        status: string;
        title?: string;
      }) => ({
        ...item,
        // Initialize title with suggestedTitle for better UX
        title: item.title ?? item.suggestedTitle ?? '',
      }));
      
      setBatch({
        id: data.batchId,
        items: normalizedItems,
      });
      setImportItems(normalizedItems);
      setProgress(100); // 100% after data processing
      setUploadStatus('mapping');

    } catch (error) {
      logger.error('Upload error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Dosya işlenirken bir sorun oluştu. Lütfen Word/PDF/Excel formatında geçerli bir dosya yüklediğinizden emin olun.';
      setError(errorMessage);
      setUploadStatus('error');
    } finally {
      setIsLoading(false);
      setProgress(0);
    }
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'xlsx':
      case 'xls':
        return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
      case 'docx':
        return <FileText className="h-5 w-5 text-blue-600" />;
      case 'pdf':
        return <FileText className="h-5 w-5 text-red-600" />;
      default:
        return <File className="h-5 w-5 text-gray-600" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const updateItem = (id: string, field: keyof ImportItemPreview, value: string) => {
    setImportItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const removeItem = (id: string) => {
    setImportItems(prev => prev.filter(item => item.id !== id));
  };

  const applyGlobalSettings = () => {
    setImportItems(prev => prev.map(item => ({
      ...item,
      departmentId: globalDepartment || item.departmentId,
      category: globalCategory || item.category
    })));
  };

  const confirmImport = async () => {
    if (!batch || importItems.length === 0) return;

    setIsLoading(true);
    setUploadStatus('confirming');
    setError('');

    try {
      // Normalize items with title fallback to suggestedTitle
      const normalizedItems = importItems.map((item) => {
        const finalTitle = (item.title ?? '').trim() || (item.suggestedTitle ?? '').trim();
        return {
          ...item,
          title: finalTitle,
        };
      });

      // Boş başlıkları kontrol et (title veya suggestedTitle var mı?)
      const invalidItems = normalizedItems.filter(item => !item.title?.trim() && !item.suggestedTitle?.trim());
      if (invalidItems.length > 0) {
        throw new Error('Lütfen tüm talimatlar için başlık girin');
      }

      const response = await fetch(`/api/instructions/import/${batch.id}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: normalizedItems.map(item => ({
            id: item.id,
            title: item.title,
            departmentId: item.departmentId,
            category: item.category,
            version: item.version,
            effectiveDate: item.effectiveDate
          }))
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'İçe aktarma sırasında bir hata oluştu');
      }

      const result = await response.json();
      setUploadStatus('success');

      // 3 saniye sonra talimat listesine yönlendir
      setTimeout(() => {
        router.push('/dashboard/instructions');
      }, 3000);

    } catch (error) {
      setError(error instanceof Error ? error.message : 'İçe aktarma sırasında bir hata oluştu. Lütfen girdiğiniz bilgileri kontrol edip tekrar deneyin.');
      setUploadStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setBatch(null);
    setImportItems([]);
    setUploadStatus('idle');
    setError('');
    setProgress(0);
    setGlobalDepartment('');
    setGlobalCategory('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground">Toplu İçe Aktarma</h1>
              <p className="mt-2 text-muted-foreground text-lg">
                Word, PDF veya Excel formatındaki dosyalarınızı yükleyerek talimatları içeri aktarın
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard/instructions')}
              className="flex items-center space-x-2 border-border hover:bg-accent hover:text-accent-foreground"
            >
              <Eye className="h-4 w-4" />
              <span>Talimatları Görüntüle</span>
            </Button>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                uploadStatus === 'idle' || uploadStatus === 'uploading' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground'
              }`}>
                <span className="font-semibold">1</span>
              </div>
              <div className="text-left">
                <h3 className={`font-semibold transition-colors duration-300 ${
                  uploadStatus === 'idle' || uploadStatus === 'uploading' ? 'text-primary' : 'text-muted-foreground'
                }`}>Dosya Yükle</h3>
                <p className="text-sm text-muted-foreground">Word, PDF veya Excel dosyaları</p>
              </div>
            </div>
            
            <div className="flex-1 h-px bg-border mx-6"></div>
            
            <div className="flex items-center space-x-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                uploadStatus === 'mapping' || uploadStatus === 'confirming' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground'
              }`}>
                <span className="font-semibold">2</span>
              </div>
              <div className="text-left">
                <h3 className={`font-semibold transition-colors duration-300 ${
                  uploadStatus === 'mapping' || uploadStatus === 'confirming' ? 'text-primary' : 'text-muted-foreground'
                }`}>Ayarları Yap</h3>
                <p className="text-sm text-muted-foreground">Departman ve detaylar</p>
              </div>
            </div>
            
            <div className="flex-1 h-px bg-border mx-6"></div>
            
            <div className="flex items-center space-x-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                uploadStatus === 'success' ? 'bg-green-600 text-white shadow-sm' : 'bg-muted text-muted-foreground'
              }`}>
                <span className="font-semibold">3</span>
              </div>
              <div className="text-left">
                <h3 className={`font-semibold transition-colors duration-300 ${
                  uploadStatus === 'success' ? 'text-green-600' : 'text-muted-foreground'
                }`}>Onayla</h3>
                <p className="text-sm text-muted-foreground">Talimatları oluştur</p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 border-destructive bg-destructive/10">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-destructive">{error}</AlertDescription>
          </Alert>
        )}

      {uploadStatus === 'idle' && (
        <Card className="border-border shadow-sm">
          <CardHeader className="bg-card rounded-t-xl">
            <CardTitle className="text-xl text-foreground">Adım 1: Dosya Yükle</CardTitle>
            <CardDescription className="text-muted-foreground">
              Word (.docx), PDF (.pdf) veya Excel (.xlsx, .xls) dosyalarınızı seçin veya sürükleyip bırakın
            </CardDescription>
          </CardHeader>
          <CardContent className="bg-card rounded-b-xl">
            <div 
              className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary hover:bg-accent/50 transition-all duration-300 cursor-pointer group"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mx-auto h-16 w-16 text-muted-foreground group-hover:text-primary mb-6 transition-colors" />
              <div className="space-y-3">
                <p className="text-xl font-semibold text-foreground group-hover:text-primary">Talimat dosyalarınızı buraya sürükleyin</p>
                <p className="text-base text-muted-foreground">
                  veya <span className="text-primary font-medium">tıklayarak seçin</span>
                </p>
                <p className="text-sm text-muted-foreground/70 mt-4">
                  Desteklenen formatlar: Word, PDF, Excel (maksimum 10MB)
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".docx,.pdf,.xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {uploadStatus === 'uploading' && (
        <Card className="border-border shadow-sm">
          <CardHeader className="bg-card rounded-t-xl">
            <CardTitle className="text-xl text-foreground">Yükleniyor...</CardTitle>
            <CardDescription className="text-muted-foreground">
              Dosyalar işleniyor, lütfen bekleyin
            </CardDescription>
          </CardHeader>
          <CardContent className="bg-card rounded-b-xl">
            <div className="space-y-6">
              <div className="relative">
                <Progress value={progress} className="w-full h-3 bg-muted" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-medium text-foreground">%{Math.round(progress)}</span>
                </div>
              </div>
              <div className="flex items-center justify-center space-x-2 text-muted-foreground">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                <span className="text-sm">Dosyalar analiz ediliyor...</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {(uploadStatus === 'mapping' || uploadStatus === 'confirming') && batch && (
        <>
          {/* Step 2: Global Settings */}
          <Card className="border-border shadow-sm mb-6">
            <CardHeader className="bg-card rounded-t-xl border-b border-border">
              <CardTitle className="text-xl text-foreground">Adım 2: Genel Ayarlar</CardTitle>
              <CardDescription className="text-muted-foreground">
                Tüm talimatlar için varsayılan ayarları uygulayın
              </CardDescription>
            </CardHeader>
            <CardContent className="bg-card rounded-b-xl">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="globalDepartment" className="text-foreground font-medium">Departman</Label>
                  <Select value={globalDepartment} onValueChange={setGlobalDepartment}>
                    <SelectTrigger id="globalDepartment" className="border-border">
                      <SelectValue placeholder="Departman seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map(dept => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="globalCategory" className="text-foreground font-medium">Kategori</Label>
                  <Input
                    id="globalCategory"
                    value={globalCategory}
                    onChange={(e) => setGlobalCategory(e.target.value)}
                    placeholder="Kategori girin"
                    className="border-border"
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={applyGlobalSettings} className="w-full bg-primary hover:bg-primary/90">
                    <Settings className="h-4 w-4 mr-2" />
                    Tümüne Uygula
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Step 3: Instruction List */}
          <Card className="border-border shadow-sm">
            <CardHeader className="bg-card rounded-t-xl border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl text-foreground">Adım 3: Talimat Listesi ({importItems.length})</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Her talimat için başlık ve detayları düzenleyin
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={resetForm}
                  disabled={isLoading}
                  className="border-border text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  <X className="h-4 w-4 mr-2" />
                  İptal
                </Button>
              </div>
            </CardHeader>
            <CardContent className="bg-card rounded-b-xl">
              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {importItems.map((item) => (
                  <div key={item.id} className="p-6 border border-border rounded-xl hover:border-primary/50 hover:shadow-sm transition-all duration-200">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        {getFileIcon(item.fileName)}
                        <div>
                          <p className="font-semibold text-foreground">{item.fileName}</p>
                          <p className="text-sm text-muted-foreground">{formatFileSize(item.size)}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor={`title-${item.id}`} className="text-foreground font-medium">Talimat Başlığı *</Label>
                        <Input
                          id={`title-${item.id}`}
                          value={item.title}
                          onChange={(e) => updateItem(item.id, 'title', e.target.value)}
                          placeholder={item.suggestedTitle || "Talimat başlığı girin"}
                          className={!item.title?.trim() && !item.suggestedTitle ? 'border-destructive focus:ring-destructive' : 'border-border'}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor={`department-${item.id}`} className="text-foreground font-medium">Departman</Label>
                        <Select 
                          value={item.departmentId || undefined} 
                          onValueChange={(value) => updateItem(item.id, 'departmentId', value)}
                        >
                          <SelectTrigger id={`department-${item.id}`} className="border-border">
                            <SelectValue placeholder="Departman seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map(dept => (
                              <SelectItem key={dept.id} value={dept.id}>
                                {dept.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor={`category-${item.id}`} className="text-foreground font-medium">Kategori</Label>
                        <Input
                          id={`category-${item.id}`}
                          value={item.category || ''}
                          onChange={(e) => updateItem(item.id, 'category', e.target.value)}
                          placeholder="Kategori girin"
                          className="border-border"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor={`version-${item.id}`} className="text-foreground font-medium">Versiyon</Label>
                        <Input
                          id={`version-${item.id}`}
                          value={item.version || ''}
                          onChange={(e) => updateItem(item.id, 'version', e.target.value)}
                          placeholder="1.0"
                          className="border-border"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 flex space-x-4">
                <Button
                  onClick={confirmImport}
                  disabled={isLoading || importItems.length === 0}
                  className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3"
                >
                  <Save className="h-5 w-5" />
                  <span className="font-semibold">Talimatları Oluştur</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={resetForm}
                  disabled={isLoading}
                  className="border-border text-foreground hover:bg-accent hover:text-accent-foreground px-6 py-3"
                >
                  <X className="h-4 w-4 mr-2" />
                  İptal
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {uploadStatus === 'success' && (
        <Card className="border-green-200 shadow-sm">
          <CardHeader className="bg-green-50 rounded-t-xl border-b border-green-100">
            <CardTitle className="text-green-700 flex items-center space-x-3 text-xl">
              <CheckCircle className="h-6 w-6" />
              <span>İçe Aktarma Tamamlandı!</span>
            </CardTitle>
            <CardDescription className="text-green-600">
              Talimatlar başarıyla içe aktarıldı. 3 saniye sonra talimat listesine yönlendirileceksiniz.
            </CardDescription>
          </CardHeader>
          <CardContent className="bg-green-50 rounded-b-xl">
            <div className="flex space-x-4">
              <Button
                onClick={() => router.push('/dashboard/instructions')}
                className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3"
              >
                <Eye className="h-5 w-5" />
                <span className="font-semibold">Şimdi Görüntüle</span>
              </Button>
              <Button
                variant="outline"
                onClick={resetForm}
                className="border-green-300 text-green-700 hover:bg-green-100 px-6 py-3"
              >
                Yeni İçe Aktarma
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      </div>
    </div>
  );
}