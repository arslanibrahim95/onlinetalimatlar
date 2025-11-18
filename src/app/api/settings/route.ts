import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Get tenant settings
export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    try {
      const sessionData = JSON.parse(sessionCookie.value);
      const tenantId = sessionData.tenantId;

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        include: {
          _count: {
            select: {
              users: true,
              instructions: true,
              departments: true,
              employees: true
            }
          }
        }
      });

      if (!tenant) {
        return NextResponse.json(
          { message: 'Tenant not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ tenant });
    } catch (error) {
      return NextResponse.json(
        { message: 'Invalid session' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Settings fetch error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Update tenant settings
export async function PUT(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    try {
      const sessionData = JSON.parse(sessionCookie.value);
      const tenantId = sessionData.tenantId;
      const currentUserRole = sessionData.role;

      // Only admins can update tenant settings
      if (currentUserRole !== 'ADMIN') {
        return NextResponse.json(
          { message: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      const { name } = await request.json();

      if (!name || name.trim().length === 0) {
        return NextResponse.json(
          { message: 'Company name is required' },
          { status: 400 }
        );
      }

      const updatedTenant = await prisma.tenant.update({
        where: { id: tenantId },
        data: { name: name.trim() }
      });

      return NextResponse.json({ 
        tenant: updatedTenant,
        message: 'Company settings updated successfully' 
      });
    } catch (error) {
      return NextResponse.json(
        { message: 'Invalid session' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Settings update error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}