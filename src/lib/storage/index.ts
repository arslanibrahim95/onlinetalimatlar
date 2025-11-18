import { FileStorageService } from './file-storage';
import { LocalFileStorageService } from './local-file-storage';

let storageService: FileStorageService | null = null;

export function getFileStorageService(): FileStorageService {
  if (!storageService) {
    // Geliştirme için local storage
    // Üretimde S3 veya başka bir servis kullanılabilir
    storageService = new LocalFileStorageService();
  }
  return storageService;
}

export function setFileStorageService(service: FileStorageService): void {
  storageService = service;
}