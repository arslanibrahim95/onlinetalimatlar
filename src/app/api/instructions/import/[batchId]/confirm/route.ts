import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ImportBatchStatus, ImportItemStatus } from '@prisma/client';
import { parseInstructionFile } from '@/lib/instruction-parser';
import { generateInstructionHtmlWithAI, isAIFormatterEnabled } from '@/lib/ai/instruction-formatter';
import { getFileStorageService } from '@/lib/storage';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ batchId: string }> }
) {
  try {
    // Auth bypass kontrolü - only in development mode
    const authDisabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';
    
    let user, sessionData;
    
    if (authDisabled) {
      // Development modu - varsayılan kullanıcı ve tenant
      user = await prisma.user.findFirst({
        include: { tenant: true }
      });
      
      if (!user) {
        return NextResponse.json({ error: 'Hiçbir kullanıcı bulunamadı' }, { status: 404 });
      }
      
      sessionData = {
        email: user.email,
        name: user.name,
        role: user.role,
        tenantId: user.tenantId
      };
    } else {
      // Normal auth kontrolü
      const sessionCookie = request.cookies.get('session');
      
      if (!sessionCookie) {
        return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
      }

      try {
        sessionData = JSON.parse(sessionCookie.value);
      } catch (error) {
        return NextResponse.json({ error: 'Geçersiz oturum' }, { status: 401 });
      }

      if (!sessionData.email) {
        return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
      }

      user = await prisma.user.findUnique({
        where: { email: sessionData.email },
        include: { tenant: true }
      });

      if (!user || !user.tenantId) {
        return NextResponse.json({ error: 'Kullanıcı veya firma bulunamadı' }, { status: 404 });
      }
    }

    const { batchId } = await params;
    
    // Batch'i kontrol et
    const batch = await prisma.instructionImportBatch.findFirst({
      where: { 
        id: batchId,
        tenantId: user.tenantId
      },
      include: {
        items: {
          include: {
            fileAsset: true
          }
        }
      }
    });

    if (!batch) {
      return NextResponse.json({ error: 'Toplu içe aktarma bulunamadı' }, { status: 404 });
    }

    if (batch.status !== ImportBatchStatus.PENDING) {
      return NextResponse.json({ error: 'Bu toplu içe aktarma zaten işlemde veya tamamlandı' }, { status: 400 });
    }

    const body = await request.json();
    const { items } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Geçersiz veri formatı' }, { status: 400 });
    }

    // Batch'i işlemde durumuna getir
    await prisma.instructionImportBatch.update({
      where: { id: batchId },
      data: { status: ImportBatchStatus.PROCESSING }
    });

    let successCount = 0;
    let failedCount = 0;
    const results = [];

    // Her item için işlem yap
    for (const itemData of items) {
      const { id, title, departmentId, category, version, effectiveDate } = itemData;

      try {
        // Import item'ı bul
        const importItem = batch.items.find(item => item.id === id);
        if (!importItem) {
          throw new Error('Import item bulunamadı');
        }

        // Başlık kontrolü
        if (!title || title.trim().length === 0) {
          throw new Error('Talimat başlığı gereklidir');
        }

        // Kod oluştur (otomatik)
        const code = await generateInstructionCode(user.tenantId);

        // Dosyayı oku ve HTML içerik üret
        let htmlBody = '';
        let contentHtml = null;
        let parseError = null;

        try {
          // File storage servisini al
          const storageService = getFileStorageService();
          
          // Dosyayı oku
          const fileBuffer = await storageService.readFile(importItem.fileAsset.storageKey);
          
          // Dosya tipini belirle
          const fileType = importItem.fileAsset.mimeType || 'application/octet-stream';
          const fileName = importItem.fileAsset.originalName;
          
          // Dosyayı parse et ve HTML üret
          const parseResult = await parseInstructionFile({
            buffer: fileBuffer,
            mimeType: fileType,
            originalName: fileName
          });
          
          if (parseResult.htmlContent) {
            // AI ile HTML'yi zenginleştir (eğer aktifse)
            const aiEnabled = isAIFormatterEnabled();
            
            if (aiEnabled) {
              try {
                // Departman bilgisini al (eğer varsa)
                let departmentName = 'Genel';
                if (departmentId) {
                  const department = await prisma.department.findFirst({
                    where: { 
                      id: departmentId,
                      tenantId: user.tenantId
                    },
                    select: { name: true }
                  });
                  if (department) {
                    departmentName = department.name;
                  }
                }

                const enhancedHtml = await generateInstructionHtmlWithAI(parseResult.plainText, {
                  title,
                  category: category || 'Talimat',
                  departmentName: departmentName
                });
                htmlBody = enhancedHtml;
                contentHtml = enhancedHtml;
              } catch (aiError) {
                console.warn('AI enhancement failed, using original HTML:', aiError);
                htmlBody = parseResult.htmlContent;
                contentHtml = parseResult.htmlContent;
              }
            } else {
              htmlBody = parseResult.htmlContent;
              contentHtml = parseResult.htmlContent;
            }
          } else {
            throw new Error('Dosya parse edilemedi');
          }
        } catch (error) {
          console.error('Dosya parse hatası:', error);
          parseError = error instanceof Error ? error.message : 'Dosya işleme hatası';
          
          // Hata durumunda varsayılan HTML oluştur
          htmlBody = `<h2>${title}</h2><p>İçerik dosyadan alınamadı.</p>`;
          contentHtml = htmlBody;
        }

        // Transaction içinde tüm işlemleri yap
        const transactionResult = await prisma.$transaction(async (tx) => {
          // Instruction oluştur
          const instruction = await tx.instruction.create({
            data: {
              title: title.trim(),
              code,
              htmlBody,
              contentHtml,
              tenantId: user.tenantId
            }
          });

          // InstructionFile bağlantısı oluştur
          await tx.instructionFile.create({
            data: {
              tenantId: user.tenantId,
              instructionId: instruction.id,
              fileAssetId: importItem.fileAssetId,
              isPrimary: true
            }
          });

          // InstructionDepartment bağlantısı oluştur (eğer departman seçildiyse)
          if (departmentId) {
            await tx.instructionDepartment.create({
              data: {
                instructionId: instruction.id,
                departmentId: departmentId
              }
            });
          }

          // Import item'ı güncelle
          await tx.instructionImportItem.update({
            where: { id: importItem.id },
            data: {
              title: title.trim(),
              departmentId,
              category,
              version,
              effectiveDate: effectiveDate ? new Date(effectiveDate) : null,
              status: ImportItemStatus.SUCCESS,
              createdInstructionId: instruction.id,
              errorMessage: parseError // Parse hatası varsa kaydet
            }
          });

          return instruction;
        });

        results.push({
          id: importItem.id,
          status: 'success',
          instructionId: transactionResult.id,
          code: transactionResult.code
        });

        successCount++;

      } catch (error) {
        console.error(`Item işleme hatası: ${id}`, error);
        
        // Hatalı item'ı güncelle
        await prisma.instructionImportItem.update({
          where: { id },
          data: {
            title,
            departmentId,
            category,
            version,
            effectiveDate: effectiveDate ? new Date(effectiveDate) : null,
            status: ImportItemStatus.FAILED,
            errorMessage: error instanceof Error ? error.message : 'Bilinmeyen hata'
          }
        });

        results.push({
          id,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Bilinmeyen hata'
        });

        failedCount++;
      }
    }

    // Batch durumunu güncelle - transaction içinde
    const finalStatus = failedCount === 0 
      ? ImportBatchStatus.COMPLETED 
      : successCount === 0 
        ? ImportBatchStatus.FAILED 
        : ImportBatchStatus.PARTIAL;

    await prisma.$transaction(async (tx) => {
      await tx.instructionImportBatch.update({
        where: { id: batchId },
        data: {
          status: finalStatus,
          processed: successCount + failedCount,
          failed: failedCount
        }
      });
    });

    return NextResponse.json({
      batchId,
      status: finalStatus,
      successCount,
      failedCount,
      results
    });

  } catch (error) {
    console.error('İçe aktarma hatası:', error);
    return NextResponse.json(
      { error: 'İçe aktarma sırasında bir hata oluştu' },
      { status: 500 }
    );
  }
}

// Otomatik kod oluşturma fonksiyonu
async function generateInstructionCode(tenantId: string): Promise<string> {
  // Son talimatı bul
  const lastInstruction = await prisma.instruction.findFirst({
    where: { tenantId },
    orderBy: { createdAt: 'desc' }
  });

  let nextNumber = 1;
  
  if (lastInstruction && lastInstruction.code) {
    // TAL-001 formatındaki kodu parse et
    const match = lastInstruction.code.match(/TAL-(\d+)/);
    if (match) {
      nextNumber = parseInt(match[1], 10) + 1;
    }
  }

  return `TAL-${nextNumber.toString().padStart(3, '0')}`;
}