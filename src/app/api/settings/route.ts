import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Get tenant settings
export async function GET(request: NextRequest) {
  try {
    const authDisabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';

    if (authDisabled) {
      const devUser = await prisma.user.findFirst({ include: { tenant: true } });
      if (devUser?.tenant) {
        return NextResponse.json({ tenant: devUser.tenant });
      }
      const anyTenant = await prisma.tenant.findFirst();
      if (anyTenant) {
        return NextResponse.json({ tenant: anyTenant });
      }
      return NextResponse.json({ message: 'Tenant not found' }, { status: 404 });
    }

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
    const authDisabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';

    let tenantId: string | undefined;
    let currentUserRole: string | undefined;

    if (authDisabled) {
      const devUser = await prisma.user.findFirst({ include: { tenant: true } });
      tenantId = devUser?.tenantId;
      currentUserRole = devUser?.role || 'TENANT_ADMIN';
    } else {
      const sessionCookie = request.cookies.get('session');
      
      if (!sessionCookie) {
        return NextResponse.json(
          { message: 'Not authenticated' },
          { status: 401 }
        );
      }

      try {
        const sessionData = JSON.parse(sessionCookie.value);
        tenantId = sessionData.tenantId;
        currentUserRole = sessionData.role;
      } catch (error) {
        return NextResponse.json(
          { message: 'Invalid session' },
          { status: 401 }
        );
      }
    }

      // Only admins can update tenant settings
      if (currentUserRole !== 'TENANT_ADMIN' && currentUserRole !== 'SUPER_ADMIN') {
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

      if (!tenantId) {
        return NextResponse.json(
          { message: 'Tenant not found' },
          { status: 404 }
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
    console.error('Settings update error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Update user profile settings
export async function PATCH(request: NextRequest) {
  try {
    const authDisabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';

    let userId: string | undefined;
    if (authDisabled) {
      const devUser = await prisma.user.findFirst();
      userId = devUser?.id;
    } else {
      const sessionCookie = request.cookies.get('session');
      
      if (!sessionCookie) {
        return NextResponse.json(
          { message: 'Not authenticated' },
          { status: 401 }
        );
      }

      try {
        const sessionData = JSON.parse(sessionCookie.value);
        userId = sessionData.userId;
      } catch (error) {
        return NextResponse.json(
          { message: 'Invalid session or request' },
          { status: 401 }
        );
      }
    }

      const { name, email } = await request.json();

      if (!name || name.trim().length === 0 || !email || email.trim().length === 0) {
        return NextResponse.json(
          { message: 'Name and email are required' },
          { status: 400 }
        );
      }

      if (!userId) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { 
          name: name.trim(),
          email: email.trim(),
        }
      });

      // Exclude password from the returned user object
      const { password: _, ...userWithoutPassword } = updatedUser;

      return NextResponse.json({ 
        user: userWithoutPassword,
        message: 'Profile updated successfully' 
      });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
