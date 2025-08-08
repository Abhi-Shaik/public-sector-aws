// src/app/api/auth/confirm-signup/route.ts

import { NextRequest, NextResponse } from 'next/server';
import {
  CognitoIdentityProviderClient,
  ConfirmSignUpCommand,
} from '@aws-sdk/client-cognito-identity-provider';

// Initialize the Cognito Client
const cognitoClient = new CognitoIdentityProviderClient({
  region: process.env.NEXT_PUBLIC_COGNITO_REGION,
});

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { success: false, message: 'Email and confirmation code are required' },
        { status: 400 }
      );
    }

    // Prepare the command to send to AWS Cognito
    const command = new ConfirmSignUpCommand({
      ClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
      Username: email,
      ConfirmationCode: code,
    });

    // Send the command to confirm the user's account
    await cognitoClient.send(command);

    // Return a success response
    return NextResponse.json(
      {
        success: true,
        message: 'Account confirmed successfully! You can now log in.',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Cognito confirmation error:', error);
    // Handle specific errors, like an incorrect code
    let errorMessage = 'An unknown error occurred.';
    if (typeof error === 'object' && error !== null) {
      const name = (error as { name?: unknown }).name;
      const message = (error as { message?: unknown }).message;
      if (name === 'CodeMismatchException') {
        errorMessage = 'Invalid verification code. Please try again.';
      } else if (typeof message === 'string' && message) {
        errorMessage = message;
      }
    }

    return NextResponse.json(
      { success: false, message: errorMessage },
      { status: 400 }
    );
  }
}
