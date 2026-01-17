import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''

export interface User {
  id: string
  email: string
  name: string
  role: 'SUPER_ADMIN' | 'ADMIN' | string
  status: 'ACTIVE' | 'INACTIVE' | string
  failed_login_attempts: number
  last_failed_login_at: string | null
  last_login_at: string | null
  created_at: string
  updated_at: string
}

export interface GetUserResponse {
  admin: User
}

/**
 * Get auth token from http-only cookie (server-side)
 */
export async function getServerToken(): Promise<string | null> {
  const cookieStore = await cookies()
  // console.log("cookieStore from getServerToken", cookieStore);
  const token = cookieStore.get('access_token')?.value
  return token || null
}

/**
 * Get refresh token from http-only cookie (server-side)
 */
export async function getServerRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('refresh_token')?.value
  return token || null
}

/**
 * Refresh access token using refresh token (server-side)
 * Calls the refresh-token route handler which handles cookie setting
 */
async function refreshServerToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string } | null> {
  try {
    console.log("refreshToken from refreshServerToken", refreshToken)
    
    // Call the refresh-token route handler
    // The route handler will handle the API call and cookie setting
    // Pass refresh token in body for server-side calls
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    return {
      accessToken: data.tokens.accessToken,
      refreshToken: data.tokens.refreshToken,
    }
  } catch (error) {
    console.error('Error refreshing token:', error)
    return null
  }
}

/**
 * Get current user from API (server-side)
 * Automatically refreshes token if access token is expired
 */
export async function getServerUser(): Promise<User | null> {
  try {
    let token = await getServerToken()
    if (!token || !API_BASE) {
      return null
    }
    
    // Make API call to get user using fetch (server-side)
    let response = await fetch(`${API_BASE}/admin/profile/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    })


    // If 401, try to refresh token
    if (response.status === 401) {
      const refreshToken = await getServerRefreshToken()
      if (refreshToken) {
        const newTokens = await refreshServerToken(refreshToken)
        if (newTokens) {
          // Cookies are already set by the route handler, just retry with new token
          response = await fetch(`${API_BASE}/admin/profile/me`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${newTokens.accessToken}`,
              'Content-Type': 'application/json',
            },
            cache: 'no-store',
          })
        } else {
          // Refresh token also expired, return null
          return null
        }
      } else {
        return null
      }
    }

    if (!response.ok) {
      return null
    }

    const data: GetUserResponse = await response.json()
    return data.admin
  } catch (error) {
    console.error('Error fetching user from API:', error)
    return null
  }
}

/**
 * Require admin role - redirects to login if not admin
 * Handles token refresh automatically if access token is expired
 */
export async function requireAdmin(): Promise<{ token: string; user: User }> {
  // getServerUser already handles token refresh automatically
  console.log("requireAdmin");
  const user = await getServerUser()
  const token = await getServerToken()
  // console.log("server user", user);

  if (!token || !user) {
    redirect('/login')
  }

  if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
    // Redirect to login - cookies will be cleared on client-side logout
    redirect('/login?error=unauthorized')
  }

  return { token, user }
}
