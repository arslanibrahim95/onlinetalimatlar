import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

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

    // For signup, we need to create a tenant first if it doesn't exist
    // In a real application, you might want to handle tenant creation separately
    let tenant;
    
    // Check if there's already a tenant for this email domain
    const emailDomain = email.split('@')[1];
    const existingTenant = await prisma.tenant.findFirst({
      where: { slug: emailDomain.replace(/\./g, '-') }
    });

    if (existingTenant) {
      tenant = existingTenant;
    } else {
      // Create a new tenant
      tenant = await prisma.tenant.create({
        data: {
          name: `${name}'s Company`,
          slug: emailDomain.replace(/\./g, '-')
        }
      });
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'ADMIN', // First user is always admin
        tenantId: tenant.id
      },
      include: { tenant: true }
    });

    // Create session data
    const sessionData = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId,
      tenantName: user.tenant.name
    };

    const response = NextResponse.json({
      user: sessionData,
      message: 'Signup successful'
    });

    // Set HTTP-only cookie with session data
    response.cookies.set('session', JSON.stringify(sessionData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}