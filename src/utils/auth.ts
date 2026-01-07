// Auth utility functions for client-side use

export const setAuthToken = (token: string) => {
  if (typeof window !== 'undefined') {
    document.cookie = `auth-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax` // 7 days
  }
}

export const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    const cookies = document.cookie.split(';')
    const tokenCookie = cookies.find((cookie) => cookie.trim().startsWith('auth-token='))
    return tokenCookie ? tokenCookie.split('=')[1] : null
  }
  return null
}

export const removeAuthToken = () => {
  if (typeof window !== 'undefined') {
    document.cookie = 'auth-token=; path=/; max-age=0'
  }
}

export const isAuthenticated = (): boolean => {
  return getAuthToken() !== null
}

