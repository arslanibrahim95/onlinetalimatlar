import { randomUUID } from 'crypto';
import { mkdir, writeFile, readFile } from 'fs/promises';
import { join } from 'path';
import { SaveInstructionFileParams, FileStorageService } from './file-storage';

export class LocalFileStorageService implements FileStorageService {
  private readonly basePath: string;

  constructor(basePath: string = 'public/uploads') {
    this.basePath = basePath;
  }

  async saveInstructionFile(params: SaveInstructionFileParams): Promise<{ storageKey: string }> {
    const { tenantId, batchId, file, originalName, mimeType } = params;
    
    // Dosya uzantısını koru
    const ext = originalName.split('.').pop() || '';
    const fileName = `${randomUUID()}.${ext}`;
    
    // Klasör yapısı: /instructions/{tenantId}/{batchId}/{fileName}
    const folderPath = join(this.basePath, 'instructions', tenantId, batchId);
    const storageKey = `instructions/${tenantId}/${batchId}/${fileName}`;
    const fullPath = join(folderPath, fileName);

    try {
      // Klasörü oluştur
      await mkdir(folderPath, { recursive: true });
      
      // Dosyayı kaydet
      await writeFile(fullPath, file);
      
      return { storageKey };
    } catch (error) {
      console.error('Dosya kaydetme hatası:', error);
      throw new Error('Dosya kaydedilemedi');
    }
  }

  getPublicUrl(storageKey: string): string {
    // Local development için URL
    return `/uploads/${storageKey}`;
  }

  async readFile(storageKey: string): Promise<Buffer> {
    const fullPath = join(this.basePath, storageKey);
    
    try {
      const buffer = await readFile(fullPath);
      return buffer;
    } catch (error) {
      console.error('Dosya okuma hatası:', error);
      throw new Error('Dosya okunamadı');
    }
  }
}