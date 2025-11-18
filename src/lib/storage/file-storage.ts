export interface SaveInstructionFileParams {
  tenantId: string;
  batchId: string;
  file: Buffer;
  originalName: string;
  mimeType: string;
}

export interface FileStorageService {
  saveInstructionFile(params: SaveInstructionFileParams): Promise<{ storageKey: string }>;
  getPublicUrl(storageKey: string): string;
  readFile(storageKey: string): Promise<Buffer>;
}