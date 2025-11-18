import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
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

      let sessionData;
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
    
    // Batch'i ve ilişkili verileri getir
    const batch = await prisma.instructionImportBatch.findFirst({
      where: { 
        id: batchId,
        tenantId: user.tenantId
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        items: {
          include: {
            fileAsset: true
          },
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    });

    if (!batch) {
      return NextResponse.json({ error: 'Toplu içe aktarma bulunamadı' }, { status: 404 });
    }

    // Response'ı formatla
    const response = {
      id: batch.id,
      status: batch.status,
      totalFiles: batch.totalFiles,
      processed: batch.processed,
      failed: batch.failed,
      createdAt: batch.createdAt,
      updatedAt: batch.updatedAt,
      createdBy: batch.createdBy,
      items: batch.items.map(item => ({
        id: item.id,
        title: item.title,
        departmentId: item.departmentId,
        category: item.category,
        version: item.version,
        effectiveDate: item.effectiveDate,
        status: item.status,
        errorMessage: item.errorMessage,
        createdInstructionId: item.createdInstructionId,
        fileAsset: {
          id: item.fileAsset.id,
          originalName: item.fileAsset.originalName,
          mimeType: item.fileAsset.mimeType,
          size: item.fileAsset.size,
          storageKey: item.fileAsset.storageKey,
          createdAt: item.fileAsset.createdAt
        },
        createdAt: item.createdAt,
        updatedAt: item.updatedAt
      }))
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Batch detay hatası:', error);
    return NextResponse.json(
      { error: 'Batch detayları alınırken bir hata oluştu' },
      { status: 500 }
    );
  }
}