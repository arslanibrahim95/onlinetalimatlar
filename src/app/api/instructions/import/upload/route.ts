import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getFileStorageService } from '@/lib/storage';
import { FileAssetSourceType, ImportBatchStatus, ImportItemStatus } from '@prisma/client';
import { createLogger } from '@/lib/logger';
import { parseFile } from '@/lib/file-parser'; // Import parseFile
import { InstructionSection } from '@/lib/instruction-parser'; // Import InstructionSection type

const logger = createLogger('UploadAPI');

export async function POST(request: NextRequest) {
  try {
    logger.info('Request received');
    
    // 👇 DEV BYPASS (only in development mode)
    const authDisabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';

    let tenantId: string;
    let userId: string;

    if (authDisabled) {
      // Geliştirme için herhangi bir tenant + user kullan
      const anyUser = await prisma.user.findFirst({
        include: { tenant: true }
      });

      if (!anyUser || !anyUser.tenantId) {
        logger.error('DEV BYPASS: tenant veya user bulunamadı');
        return NextResponse.json(
          { error: 'DEV modunda kullanılacak bir kullanıcı/tenant bulunamadı' },
          { status: 500 }
        );
      }

      tenantId = anyUser.tenantId;
      userId = anyUser.id;
      logger.debug('DEV BYPASS: Using tenantId:', { tenantId, userId });
    } else {
      // 🔒 Normal auth yolu
      const sessionCookie = request.cookies.get('session');
      
      if (!sessionCookie) {
        logger.error('No session cookie');
        return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
      }

      let sessionData;
      try {
        sessionData = JSON.parse(sessionCookie.value);
      } catch (error) {
        logger.error('Invalid session cookie', error);
        return NextResponse.json({ error: 'Geçersiz oturum' }, { status: 401 });
      }

      if (!sessionData.email) {
        logger.error('No email in session');
        return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
      }

      const user = await prisma.user.findUnique({
        where: { email: sessionData.email },
        include: { tenant: true }
      });

      if (!user || !user.tenantId) {
        logger.error('User or tenant not found');
        return NextResponse.json({ error: 'Kullanıcı veya firma bulunamadı' }, { status: 404 });
      }

      tenantId = user.tenantId;
      userId = user.id;
    }

    logger.debug('Processing form data...');
    let formData;
    try {
      formData = await request.formData();
      logger.debug('Form data parsed successfully');
    } catch (error) {
      logger.error('Form data parsing failed', error);
      return NextResponse.json({ 
        error: 'Form verisi işlenemedi', 
        details: error instanceof Error ? error.message : 'Bilinmeyen hata',
        stack: process.env.NODE_ENV === 'development' && error instanceof Error ? error.stack : undefined
      }, { status: 400 });
    }
    
    const files = formData.getAll('files') as File[];
    logger.debug('Files found:', { count: files.length });

    if (!files || files.length === 0) {
      logger.error('No files in form data');
      return NextResponse.json({ error: 'Dosya seçilmedi' }, { status: 400 });
    }

    // Dosya boyutu kontrolü (10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: `Dosya boyutu 10MB'dan büyük olamaz: ${file.name}` }, { status: 400 });
      }
    }

    // Desteklenen dosya türleri
    const ALLOWED_MIME_TYPES = [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel' // .xls
    ];

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json({ error: `Desteklenmeyen dosya türü: ${file.name}` }, { status: 400 });
      }
    }

    // Batch oluştur
    const batch = await prisma.instructionImportBatch.create({
      data: {
        tenantId,
        createdById: userId,
        status: ImportBatchStatus.PENDING,
        totalFiles: files.length
      }
    });

interface UploadedItem {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  suggestedTitle: string;
  rawContent: string;
  sections: InstructionSection[];
  status: ImportItemStatus;
}

    const storageService = getFileStorageService();
    const items: UploadedItem[] = [];

    logger.info(`Starting file processing for ${files.length} files`);

    // Her dosya için işlem yap
    for (const file of files) {
      logger.debug(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`);
      
      try {
        // Dosyayı buffer'a çevir
        logger.debug('Converting file to buffer');
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        logger.debug(`Buffer created, size: ${buffer.length}`);

        // Parse file content
        const fileParseResult = await parseFile({ buffer, mimeType: file.type });
        logger.debug('File parsed successfully', { 
          fileName: file.name, 
          title: fileParseResult.metadata.title,
          sectionsCount: fileParseResult.sectionsPreview.length 
        });

        // Dosyayı storage'a kaydet
        logger.debug('Saving file to storage');
        const { storageKey } = await storageService.saveInstructionFile({
          tenantId,
          batchId: batch.id,
          file: buffer,
          originalName: file.name,
          mimeType: file.type
        });
        logger.debug(`File saved with storage key: ${storageKey}`);

        // FileAsset kaydı oluştur
        logger.debug('Creating file asset record');
        const fileAsset = await prisma.fileAsset.create({
          data: {
            tenantId,
            uploadedById: userId,
            originalName: file.name,
            storageKey,
            mimeType: file.type,
            size: file.size,
            sourceType: FileAssetSourceType.INSTRUCTION
          }
        });
        logger.debug('File asset created', { fileAssetId: fileAsset.id });

        // ImportItem kaydı oluştur
        logger.debug('Creating import item record...');
        const importItem = await prisma.instructionImportItem.create({
          data: {
            batchId: batch.id,
            fileAssetId: fileAsset.id,
            status: ImportItemStatus.PENDING,
            title: fileParseResult.metadata.title, // Use inferred title
            rawContent: fileParseResult.rawContent, // Store raw content
            sections: fileParseResult.sectionsPreview as any, // Store sections as JSON
          },
          include: {
            fileAsset: true
          }
        });
        logger.debug('Import item created', { importItemId: importItem.id });

        items.push({
          id: importItem.id,
          fileName: file.name,
          mimeType: file.type,
          size: file.size,
          suggestedTitle: fileParseResult.metadata.title || file.name, // Use inferred title or filename
          rawContent: fileParseResult.rawContent,
          sections: fileParseResult.sectionsPreview,
          status: importItem.status
        });

        logger.debug('File processed successfully', { fileName: file.name });

      } catch (err) {
        logger.error('Single file processing failed', { fileName: file.name, error: err });
        // Şimdilik atlıyoruz; istersen burada FAILED importItem da oluşturabilirsin
        continue;
      }
    }

    logger.info('Processing complete', { itemsCreated: items.length });

    return NextResponse.json({
      batchId: batch.id,
      items
    });

  } catch (error) {
    logger.error('General error', error);
    return NextResponse.json(
      { error: 'Dosya yüklenirken bir hata oluştu', details: error instanceof Error ? error.message : 'Bilinmeyen hata' },
      { status: 500 }
    );
  }
}