// src/app/api/auth/session/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Read Cognito ID token from cookie and decode basic claims for UI usage
    const idToken = request.cookies.get('cognito-id-token')?.value;
    if (!idToken) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    try {
      // Decode JWT payload without verifying signature (for basic UI state only)
      const payloadBase64 = idToken.split('.')[1];
      const json = Buffer.from(payloadBase64, 'base64').toString('utf8');
      const decoded = JSON.parse(json) as { email?: string; sub?: string; name?: string };

      return NextResponse.json(
        {
          user: {
            id: decoded.sub || 'unknown',
            email: decoded.email || 'unknown@example.com',
            name: decoded.name || decoded.email || 'User',
          },
        },
        { status: 200 }
      );
    } catch {
      return NextResponse.json({ user: null }, { status: 200 });
    }
  } catch {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}