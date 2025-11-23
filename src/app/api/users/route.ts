import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as bcrypt from 'bcrypt';
import type { AppRole } from '@/config/roles';
import { ASSIGNABLE_ROLES } from '@/config/roles';

// Get all users for the current tenant
export async function GET(request: NextRequest) {
  try {
    // Get session from cookie to identify current user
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

      // Get all users for the current tenant
      const users = await prisma.user.findMany({
        where: { tenantId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json({ users });
    } catch (error) {
      return NextResponse.json(
        { message: 'Invalid session' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Users fetch error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create a new user
export async function POST(request: NextRequest) {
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
      const currentUserRole = sessionData.role as AppRole;

      // Only tenant admins or super admins can create users
      if (!['TENANT_ADMIN', 'SUPER_ADMIN'].includes(currentUserRole)) {
        return NextResponse.json(
          { message: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      const { email, password, name, role } = await request.json();

      if (!email || !password || !name) {
        return NextResponse.json(
          { message: 'Email, password, and name are required' },
          { status: 400 }
        );
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        return NextResponse.json(
          { message: 'User already exists' },
          { status: 409 }
        );
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      const normalizedRole: AppRole = (role as AppRole) || 'EMPLOYEE';
      if (!ASSIGNABLE_ROLES.includes(normalizedRole)) {
        return NextResponse.json(
          { message: 'Invalid role selection' },
          { status: 400 }
        );
      }

      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          role: normalizedRole,
          tenantId
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      });

      return NextResponse.json({ user, message: 'User created successfully' });
    } catch (error) {
      return NextResponse.json(
        { message: 'Invalid session' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('User creation error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
