/**
 * Next.js 16+ Proxy Implementation (replaces middleware.ts)
 * 
 * In Next.js 16, middleware.ts has been renamed to proxy.ts.
 * This file demonstrates the new proxy.ts convention with full authentication,
 * token validation, refresh, and role-based access control.
 * 
 * Migration:
 * - Rename middleware.ts → proxy.ts
 * - Rename export function middleware → export function proxy
 * - All other logic remains the same
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define public routes that don't require authentication
const publicRoutes = ['/login', '/otp', '/']

// Define protected routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/transactions',
  '/users',
  '/offers',
  '/financials',
  '/disputes',
  '/conversations',
  '/analytics',
  '/settings',
]

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

interface User {
  id: string
  email: string
  name: string
  role: 'SUPER_ADMIN' | 'ADMIN' | string
}

/**
 * Refresh token by calling the refresh-token API route
 * Returns new tokens or null if refresh fails
 */
async function refreshToken(refreshTokenValue: string): Promise<{ accessToken: string; refreshToken: string } | null> {
  try {
    console.log("refreshing token")
    const response = await fetch(`${APP_URL}/api/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: refreshTokenValue }),
      cache: 'no-store',
    })

    if (!response.ok) {
      return null
    }
    // console.log("response from refreshToken from server", response)
    const data = await response.json()
    return {
      accessToken: data.tokens.accessToken,
      refreshToken: data.tokens.refreshToken,
    }
  } catch (error) {
    console.error('Error refreshing token in proxy:', error)
    return null
  }
}

/**
 * Get user data by validating token with API
 * Returns user data or null if validation fails
 */
async function validateTokenAndGetUser(accessToken: string, refreshTokenValue?: string): Promise<{ user: User; newAccessToken?: string } | null> {
  try {
    // First attempt with current access token
    let response = await fetch(`${API_BASE}/admin/profile/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    })
    // console.log("response from validateTokenAndGetUser from server", response)
    // If 401 and refresh token available, try to refresh
    if (response.status === 401 && refreshTokenValue) {
      const newTokens = await refreshToken(refreshTokenValue)
      if (newTokens) {
        // Retry with new access token
        response = await fetch(`${API_BASE}/admin/profile/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${newTokens.accessToken}`,
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        })

        if (response.ok) {
          const data = await response.json()
          return {
            user: data.admin,
            newAccessToken: newTokens.accessToken, // Return new token to update cookie
          }
        }
      }
      return null
    }

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    // console.log("data from validateTokenAndGetUser from server", data)
    return { user: data.admin }
  } catch (error) {
    console.error('Error validating token in proxy:', error)
    return null
  }
}

/**
 * Next.js 16+ Proxy function (replaces middleware)
 * Runs on Edge Runtime before route matching
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  console.log("pathname", pathname)
  // Check if the route is public
  const isPublicRoute = publicRoutes.some((route) => pathname === route || pathname.startsWith(route + '/'))

  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))

  // Get tokens from cookies
  const accessToken = request.cookies.get('access_token')?.value
  const refreshTokenValue = request.cookies.get('refresh_token')?.value

  // If accessing a protected route, validate token and check role
  if (isProtectedRoute) {
    if (!accessToken) {
      // No token, redirect to login
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // Validate token and get user (will auto-refresh if expired)
    const authResult = await validateTokenAndGetUser(accessToken, refreshTokenValue)

    if (!authResult) {
      // Token invalid or refresh failed, redirect to login
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // Check if user has admin role
    if (authResult.user.role !== 'ADMIN' && authResult.user.role !== 'SUPER_ADMIN') {
      // Not an admin, redirect to login with error
      return NextResponse.redirect(new URL('/login?error=unauthorized', request.url))
    }

    // If token was refreshed, update the cookie
    if (authResult.newAccessToken) {
      const response = NextResponse.next()
      response.cookies.set('access_token', authResult.newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      })
      return response
    }
  }

  // If accessing login or OTP page while already authenticated, redirect to dashboard
  if ((pathname === '/login' || pathname === '/otp') && accessToken) {
    // Quick check - if token exists and is likely valid, redirect
    // (Full validation already done by proxy for protected routes)
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // If accessing root path, redirect to login (or dashboard if authenticated)
  if (pathname === '/') {
    if (accessToken) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

/**
 * Configure which routes the proxy should run on
 * Matcher uses regex to exclude static assets and API routes
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
