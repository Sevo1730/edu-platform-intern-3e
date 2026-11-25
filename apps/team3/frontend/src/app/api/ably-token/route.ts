import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import Ably from 'ably';

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const client = new Ably.Rest(process.env.ABLY_API_KEY!);

    const tokenRequest = await client.auth.createTokenRequest({
      clientId: userId,
    });

    return NextResponse.json(tokenRequest);
  } catch (error) {
    console.error('Ably token error:', error);

    return NextResponse.json(
      { error: 'Failed to create token' },
      { status: 500 }
    );
  }
}