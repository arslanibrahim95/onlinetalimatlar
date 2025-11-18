import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get session from cookie
    const sessionCookie = request.cookies.get('session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    try {
      const sessionData = JSON.parse(sessionCookie.value);
      
      // Return user data from session
      return NextResponse.json({
        user: sessionData
      });
    } catch (error) {
      return NextResponse.json(
        { message: 'Invalid session' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Me route error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}