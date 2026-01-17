import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Track if token refresh is in progress
let isRefreshing = false
let failedQueue: {
  resolve: (value?: any) => void
  reject: (reason?: any) => void
}[] = []

// Process queued requests after token refresh
const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

/**
 * Refresh token function
 */
const refreshToken = async (): Promise<string | null> => {
  try {
    const currentToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
    const refreshTokenValue = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null
    //  console.log('refreshTokenValue', refreshTokenValue)
    //  console.log('currentToken', currentToken)
    // If no refresh token exists, can't refresh
    if (!refreshTokenValue) {
      console.log('no refresh token found')
      return null
    }

    const refreshResponse = await axios.post(
      `${API_BASE_URL}/admin/auth/refresh`,
      {
        refresh_token: refreshTokenValue,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(currentToken && { Authorization: `Bearer ${currentToken}` }),
        },
        timeout: 10000,
      }
    )

    const newToken = refreshResponse.data?.tokens?.accessToken
    const newRefreshToken = refreshResponse.data?.tokens?.refreshToken

    if (newToken) {
      // console.log("newToken", newToken);
      // console.log("newRefreshToken", newRefreshToken);
      // Update tokens in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', newToken)
        localStorage.setItem('refresh_token', newRefreshToken)
      }

      // Update tokens in cookies
      try {
        const newRefreshToken = refreshResponse.data?.tokens?.refreshToken || refreshTokenValue
        await fetch('/api/auth/store-tokens', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            accessToken: newToken,
            refreshToken: newRefreshToken,
          }),
        })
      } catch (cookieError) {
        console.error('Error storing refreshed tokens in cookies:', cookieError)
      }

      return newToken
    }

    return null
  } catch (error: any) {
    console.error('❌ Token refresh failed:', error?.response?.status || error?.message)
    return null
  }
}

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    // Handle 401 Unauthorized - Try to refresh token
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // console.log('401 Unauthorized - Try to refresh token', error.response)
      if (isRefreshing) {
        // If refresh is already in progress, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            return apiClient(originalRequest)
          })
          .catch((err) => {
            return Promise.reject(err)
          })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const newToken = await refreshToken()

        if (newToken) {
          // Update the original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
          }
          // Process queued requests with new token
          processQueue(null, newToken)
          // Retry the original request
          return apiClient(originalRequest)
        } else {
          // Refresh failed, process queue with error and logout
          processQueue(error, null)
          
          // Clear authentication data
          if (typeof window !== 'undefined') {
            localStorage.removeItem('access_token')
            localStorage.removeItem('refresh_token')

            // Clear cookies
            try {
              await fetch('/api/auth/clear-cookies', {
                method: 'POST',
              })
            } catch (cookieError) {
              console.error('Error clearing auth cookies:', cookieError)
            }

            // Navigate to login page
            setTimeout(() => {
              window.location.href = '/login'
            }, 100)
          }

          return Promise.reject(error)
        }
      } catch (refreshError) {
        // Refresh error occurred, process queue with error and logout
        processQueue(refreshError as AxiosError, null)
        
        // Clear authentication data
        if (typeof window !== 'undefined') {
          // localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')

          // Clear cookies
          try {
            await fetch('/api/auth/clear-cookies', {
              method: 'POST',
            })
          } catch (cookieError) {
            console.error('Error clearing auth cookies:', cookieError)
          }

          // Navigate to login page
          setTimeout(() => {
            window.location.href = '/login'
          }, 100)
        }

        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient
