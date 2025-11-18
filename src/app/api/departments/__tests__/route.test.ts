/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/departments/route'

// Mock prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    department: {
      findMany: vi.fn()
    },
    $disconnect: vi.fn()
  }
}))

// Mock NextRequest
const createMockRequest = (url: string) => {
  return new NextRequest(new Request(url))
}

describe('Departments API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /api/departments', () => {
    it('should return departments when tenantId is provided', async () => {
      const mockDepartments = [
        { id: '1', name: 'Production' },
        { id: '2', name: 'Quality Control' }
      ];

      const { prisma } = await import('@/lib/prisma');
      ((prisma.department.findMany as any) as Mock).mockResolvedValue(mockDepartments);

      const request = createMockRequest('http://localhost:3000/api/departments?tenantId=test-tenant-id');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual(mockDepartments);
      expect(prisma.department.findMany).toHaveBeenCalledWith({
        where: { tenantId: 'test-tenant-id' },
        orderBy: { name: 'asc' },
        select: { id: true, name: true }
      });
    });

    it('should return 400 when tenantId is missing', async () => {
      const request = createMockRequest('http://localhost:3000/api/departments');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'Tenant ID is required' });
    });

    it('should return empty array when no departments found', async () => {
      const { prisma } = await import('@/lib/prisma');
      ((prisma.department.findMany as any) as Mock).mockResolvedValue([]);

      const request = createMockRequest('http://localhost:3000/api/departments?tenantId=test-tenant-id');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual([]);
    });

    it('should handle database errors gracefully', async () => {
      const { prisma } = await import('@/lib/prisma');
      ((prisma.department.findMany as any) as Mock).mockRejectedValue(new Error('Database error'));

      const request = createMockRequest('http://localhost:3000/api/departments?tenantId=test-tenant-id');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({ error: 'Internal server error' });
    });
  })
})