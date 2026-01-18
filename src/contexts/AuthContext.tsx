'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { User, logout as logoutAPI, storeAuthData, getCurrentUser, isAdmin } from '@/api/auth'

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  isUserAdmin: boolean
  signInEmail: string | null
  setSignInEmail: (email: string | null) => void
  logout: () => Promise<void>
  refreshAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [signInEmail, setSignInEmail] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUserAdmin, setIsUserAdmin] = useState(false)
  const router = useRouter()

  // console.log("user ", user)

  // Initialize auth state from token and fetch user from API
  useEffect(() => {
    refreshAuth()
  }, [])

  // Check admin status when user changes
  useEffect(() => {
    const checkAdmin = async () => {
      if (user) {
        const adminStatus = await isAdmin()
        setIsUserAdmin(adminStatus)
      } else {
        setIsUserAdmin(false)
      }
    }
    checkAdmin()
  }, [user])

  const refreshAuth = async () => {
    console.log('refreshAuth')
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('access_token')
      if (storedToken) {
        setToken(storedToken)
        // Fetch user data from API
        try {
          const userData = await getCurrentUser()
          // console.log('userData', userData)
          setUser(userData)
        } catch (error) {
          console.error('Error fetching user data:', error)
          // If fetching user fails, clear token (might be expired)
          // localStorage.removeItem('access_token')
          // localStorage.removeItem('refresh_token')
          // setToken(null)
          // setUser(null)
        }
      } else {
        setToken(null)
        setUser(null)
      }

      setIsLoading(false)
    }
  }

  const logout = async () => {
    await logoutAPI()
    setToken(null)
    setUser(null)
    router.push('/login')
  }

  // Compute isAuthenticated from token state (not from localStorage directly)
  const isAuthenticatedValue = !!token

  const value: AuthContextType = {
    user,
    signInEmail,
    token,
    isLoading,
    isAuthenticated: isAuthenticatedValue,
    isUserAdmin,
    setSignInEmail,
    logout,
    refreshAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
