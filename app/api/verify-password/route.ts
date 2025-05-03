import { NextResponse } from 'next/server';

// Store password in server environment instead of client-side code
const PORTFOLIO_PASSWORD = 'L%2@wUwhL4kkniR6rg';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = body;

    const isCorrect = password === PORTFOLIO_PASSWORD;

    return NextResponse.json({
      success: isCorrect
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid request' },
      { status: 400 }
    );
  }
}
