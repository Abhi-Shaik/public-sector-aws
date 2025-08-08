// src/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  InitiateAuthCommandOutput,
} from '@aws-sdk/client-cognito-identity-provider';

const cognitoClient = new CognitoIdentityProviderClient({
  region: process.env.NEXT_PUBLIC_COGNITO_REGION,
});

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const command = new InitiateAuthCommand({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password,
      },
    });

    const result: InitiateAuthCommandOutput = await cognitoClient.send(command);
    const auth = result.AuthenticationResult;

    if (!auth?.AccessToken || !auth.IdToken) {
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ message: 'Login successful' }, { status: 200 });

    // Mark authenticated for middleware
    response.cookies.set('auth-tokens', '1', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: auth.ExpiresIn ?? 60 * 60, // seconds
    });

    // Store Cognito tokens (httpOnly)
    response.cookies.set('cognito-id-token', auth.IdToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: auth.ExpiresIn ?? 60 * 60,
    });

    response.cookies.set('cognito-access-token', auth.AccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: auth.ExpiresIn ?? 60 * 60,
    });

    if (auth.RefreshToken) {
      // Cognito typically issues refresh tokens with long expiry (e.g., 30d)
      response.cookies.set('cognito-refresh-token', auth.RefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return response;
  } catch (error: unknown) {
    console.error('Error logging in:', error);
    // Handle common Cognito errors
    let status = 401;
    let message = 'An error occurred during login.';
    let code: string | undefined;
    if (typeof error === 'object' && error !== null) {
      const name = (error as { name?: unknown }).name;
      const msg = (error as { message?: unknown }).message;
      if (typeof name === 'string') {
        code = name;
        if (name === 'UserNotConfirmedException') {
          status = 403;
          message = 'Account not confirmed. Please enter your verification code.';
        } else if (name === 'NotAuthorizedException') {
          status = 401;
          message = 'Incorrect username or password.';
        } else if (name === 'UserNotFoundException') {
          status = 401;
          message = 'User not found.';
        } else if (typeof msg === 'string' && msg) {
          message = msg;
        }
      }
    }
    return NextResponse.json({ error: message, code }, { status });
  }
}