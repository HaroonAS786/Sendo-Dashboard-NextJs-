import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { accessToken, refreshToken } = await request.json()

    if (!accessToken || !refreshToken) {
      return NextResponse.json(
        { error: 'Tokens are required' },
        { status: 400 }
      )
    }

    // Create response
    const response = NextResponse.json({ success: true })

    // Set http-only cookies (no expiration)
    response.cookies.set('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })

    response.cookies.set('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Error storing tokens:', error)
    return NextResponse.json(
      { error: 'Failed to store tokens' },
      { status: 500 }
    )
  }
}
