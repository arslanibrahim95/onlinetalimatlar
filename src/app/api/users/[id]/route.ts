import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { AppRole } from '@/config/roles';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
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
      const currentUserRole = sessionData.role as AppRole;
      const currentUserId = sessionData.userId;

      // Only admins can delete users
      if (!['TENANT_ADMIN', 'SUPER_ADMIN'].includes(currentUserRole)) {
        return NextResponse.json(
          { message: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      // Prevent users from deleting themselves
      if (userId === currentUserId) {
        return NextResponse.json(
          { message: 'Cannot delete your own account' },
          { status: 400 }
        );
      }

      // Check if user exists and belongs to the same tenant
      const userToDelete = await prisma.user.findFirst({
        where: { id: userId, tenantId }
      });

      if (!userToDelete) {
        return NextResponse.json(
          { message: 'User not found' },
          { status: 404 }
        );
      }

      // Delete the user
      await prisma.user.delete({
        where: { id: userId }
      });

      return NextResponse.json({ message: 'User deleted successfully' });
    } catch (error) {
      return NextResponse.json(
        { message: 'Invalid session' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('User deletion error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
