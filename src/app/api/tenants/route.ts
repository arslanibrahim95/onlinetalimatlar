import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    await prisma.$connect();
    const body = await request.json();
    const { name, slug } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { error: 'Firma adı zorunludur.' },
        { status: 400 }
      );
    }

    if (!slug?.trim()) {
      return NextResponse.json(
        { error: 'Firma slug\'ı zorunludur.' },
        { status: 400 }
      );
    }

    // Validate slug format
    if (!/^[a-z0-9-]+$/.test(slug)) {
      return NextResponse.json(
        { error: 'Slug sadece küçük harf, rakam ve tire içerebilir.' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { slug: slug.toLowerCase() }
    });

    if (existingTenant) {
      return NextResponse.json(
        { error: 'Bu slug ile bir firma zaten var.' },
        { status: 400 }
      );
    }

    // Create new tenant
    let tenant;
    try {
      tenant = await prisma.tenant.create({
        data: {
          name: name.trim(),
          slug: slug.toLowerCase(),
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('Unique constraint') || message.includes('P2002')) {
        return NextResponse.json(
          { error: 'Bu slug ile firma zaten mevcut.' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'Veritabanı hatası: ' + message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, tenant });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Tenant creation error:', message);
    return NextResponse.json(
      { error: message || 'Firma oluşturulurken bir hata oluştu.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await prisma.$connect();
    const tenants = await prisma.tenant.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({ tenants });
  } catch (error) {
    console.error('Tenants fetch error:', error);
    return NextResponse.json(
      { error: 'Firmalar getirilirken bir hata oluştu.' },
      { status: 500 }
    );
  }
}
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';