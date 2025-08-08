// src/app/api/auth/logout/route.ts
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const response = NextResponse.json({ message: 'Logout successful' }, { status: 200 });

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
      maxAge: 0,
    };

    // Clear all auth cookies
    response.cookies.set('auth-tokens', '', cookieOptions);
    response.cookies.set('cognito-id-token', '', cookieOptions);
    response.cookies.set('cognito-access-token', '', cookieOptions);
    response.cookies.set('cognito-refresh-token', '', cookieOptions);

    return response;
  } catch (error) {
    console.error('Error logging out:', error);
    return NextResponse.json({ error: 'An error occurred during logout.' }, { status: 500 });
  }
}