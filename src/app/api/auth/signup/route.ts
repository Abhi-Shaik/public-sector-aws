// src/app/api/auth/signup/route.ts

import { NextRequest, NextResponse } from 'next/server';
import {
  CognitoIdentityProviderClient,
  SignUpCommand,
} from '@aws-sdk/client-cognito-identity-provider';

// Initialize the Cognito Client using environment variables
// Make sure you have NEXT_PUBLIC_COGNITO_REGION and NEXT_PUBLIC_COGNITO_CLIENT_ID in your .env.local file
const cognitoClient = new CognitoIdentityProviderClient({
  region: process.env.NEXT_PUBLIC_COGNITO_REGION,
});

export async function POST(request: NextRequest) {
  try {
    // 1. Get the email and password from the request body
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // 2. Prepare the command to send to AWS Cognito
    const command = new SignUpCommand({
      ClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
      Username: email,
      Password: password,
      // Pass the email as a user attribute as well, as required by Cognito
      UserAttributes: [{ Name: 'email', Value: email }],
    });

    // 3. Send the command to Cognito to create the user
    await cognitoClient.send(command);

    // 4. Return a success response
    return NextResponse.json(
      {
        success: true,
        message:
          'Sign up successful. Please check your email to confirm your account.',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    // 5. Handle any errors from Cognito (e.g., user already exists, weak password)
    console.error('Cognito signup error:', error);
    const message =
      typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message?: unknown }).message)
        : 'An unknown error occurred during sign up.';
    return NextResponse.json(
      { success: false, message },
      { status: 400 }
    );
  }
}
