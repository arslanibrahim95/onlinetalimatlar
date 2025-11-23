import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/otp/oztek/callback/route';
import { prisma } from '@/lib/prisma';

vi.mock('@/lib/prisma', () => {
  const prismaMock = {
    smsDeliveryReport: { create: vi.fn().mockResolvedValue({}) },
    readLog: { updateMany: vi.fn().mockResolvedValue({}) },
  };
  return { prisma: prismaMock };
});

describe('OZTEK push callback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('persists valid payload', async () => {
    const body = 'data=<rapor><sistemid>1</sistemid><sonuc>1</sonuc><sonucaciklama>iletildi</sonucaciklama><sonuctarih>2024-11-11 10:00:00</sonuctarih><ekbilgi>905051111111</ekbilgi></rapor>';
    const req = new NextRequest(new Request('http://localhost', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body }));
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(prisma.smsDeliveryReport.create).toHaveBeenCalled();
    expect(prisma.readLog.updateMany).toHaveBeenCalled();
  });

  it('returns 400 for invalid XML', async () => {
    const req = new NextRequest(new Request('http://localhost', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'invalid' }));
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
