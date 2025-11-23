import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { UserRole } from './config/SidebarMenuConfig';
import { ROLE_ALLOWED_PATHS, ROLE_ALLOWED_API, ROLE_HOME_PATH } from './config/roleAccess';

const publicRoutes = ['/login', '/signup', '/403', '/read', '/api/otp/oztek/callback'];

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true') {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');

  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  if (!sessionCookie) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  try {
    const sessionData = JSON.parse(sessionCookie.value);
    const userRole = sessionData.role as UserRole;

    if (!userRole) throw new Error('User role not found in session');

    if (userRole !== 'SUPER_ADMIN' && !sessionData.tenantId && !pathname.startsWith('/tenant/select')) {
      return NextResponse.redirect(new URL('/tenant/select', request.url));
    }

    if (pathname === '/') {
        const home = ROLE_HOME_PATH[userRole] || '/dashboard';
        return NextResponse.redirect(new URL(home, request.url));
    }

    const allowedPaths = ROLE_ALLOWED_PATHS[userRole] || [];
    const isAllowedPath = allowedPaths.some((prefix) => pathname.startsWith(prefix));

    if (!isAllowedPath && pathname.startsWith('/dashboard')) {
      return NextResponse.redirect(new URL('/403', request.url));
    }

    if (userRole === 'VISITOR' && !pathname.startsWith('/read')) {
      return NextResponse.redirect(new URL('/read', request.url));
    }

    if (pathname.startsWith('/superadmin') && userRole !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/403', request.url));
    }
    
    if (pathname.startsWith('/api/')) {
        const allowedApiRoutes = ROLE_ALLOWED_API[userRole] || [];
        if (!allowedApiRoutes.some(p => pathname.startsWith(p))) {
            return new NextResponse(null, { status: 403 }); // Forbidden
        }
    }

  } catch (error) {
    console.error('Invalid session cookie:', error);
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.set('session', '', { maxAge: -1 });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
