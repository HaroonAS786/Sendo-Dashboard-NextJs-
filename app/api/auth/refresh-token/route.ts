import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''

/**
 * Route Handler for refreshing access token
 * This handles token refresh and sets new tokens in cookies
 */
export async function POST(request: NextRequest) {
  try {
    // Try to get refresh token from request body first (for server-side calls)
    // Otherwise, get it from cookies (for client-side calls)
    let refreshToken: string | undefined
    
    try {
      const body = await request.json()
      refreshToken = body.refreshToken
    } catch {
      // If no body, try cookies
      const cookieStore = await cookies()
      refreshToken = cookieStore.get('refresh_token')?.value
    }

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token not found' },
        { status: 401 }
      )
    }

    if (!API_BASE) {
      return NextResponse.json(
        { error: 'API base URL not configured' },
        { status: 500 }
      )
    }
    console.log("refresh token", refreshToken)
    // Call the refresh endpoint
    const response = await fetch(`${API_BASE}/admin/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to refresh token' },
        { status: response.status }
      )
    }

    const data = await response.json()
    const newAccessToken = data.tokens.accessToken
    const newRefreshToken = data.tokens.refreshToken

    // Create response with new tokens
    const nextResponse = NextResponse.json({
      success: true,
      tokens: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    })

    // Set new tokens in http-only cookies
    nextResponse.cookies.set('access_token', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })

    nextResponse.cookies.set('refresh_token', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })

    return nextResponse
  } catch (error) {
    console.error('Error refreshing token:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
