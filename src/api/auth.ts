import apiClient from './client'

// Types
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

export interface LoginResponse {
  message: string
}

export interface VerifyOTPResponse {
  message: string
  admin: User
  tokens: {
    accessToken: string
    refreshToken: string
    expiresIn: number
  }
}

export interface GetUserResponse {
  admin: User
}

// Store tokens in localStorage and http-only cookies
export async function storeAuthData(accessToken: string, refreshToken: string): Promise<void> {
  if (typeof window !== 'undefined') {
    console.log('storing auth data', accessToken, refreshToken)
    localStorage.setItem('access_token', accessToken)
    localStorage.setItem('refresh_token', refreshToken)

    // Store tokens in http-only cookies via API route
    try {
      await fetch('/api/auth/store-tokens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accessToken, refreshToken }),
      })
    } catch (error) {
      console.error('Error storing tokens in cookies:', error)
    }
  }
}

// Login API (using fetch as requested - only for login)
export async function login(email: string, password: string): Promise<LoginResponse> {

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''

  try {
    const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      console.log('response from login', response)
    
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Login failed' }))
        throw new Error(errorData.message || 'Login failed')
      }
    
      return response.json()
  } catch (error) {
    console.error('Login error:', error)
    throw new Error('Login failed')
  }
 
}

// Verify OTP API
export async function verifyOTP(email: string, code: string): Promise<VerifyOTPResponse> {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
  const response = await fetch(`${API_BASE_URL}/admin/auth/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, code }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'OTP verification failed' }))
    throw new Error(errorData.message || 'OTP verification failed')
  }

  return response.json()
}

// Get current user from API
export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<GetUserResponse>('/admin/profile/me')
  // console.log('response from getCurrentUser', response)
  return response.data.admin
}

// Logout API
export async function logout(): Promise<void> {
  try {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null
    
    if (refreshToken) {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
      await fetch(`${API_BASE_URL}/admin/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })
    }
  } catch (error) {
    console.error('Logout error:', error)
  } finally {
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      
      // Clear cookies via API route
      try {
        await fetch('/api/auth/clear-cookies', {
          method: 'POST',
        })
      } catch (error) {
        console.error('Error clearing auth cookies:', error)
      }
    }
  }
}

// Check if user is admin
export async function isAdmin(): Promise<boolean> {
  try {
    const user = await getCurrentUser()
    return user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
  } catch (error) {
    return false
  }
}
