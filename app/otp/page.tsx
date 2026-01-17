'use client'

import React, { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { verifyOTP, storeAuthData } from '@/api/auth'
import { useAuth } from '@/contexts/AuthContext'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface FormErrors {
  otp?: string
}

function OTPForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { refreshAuth } = useAuth()
  const [otp, setOtp] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Get email and redirect URL from query params (set by login page)
  const email = searchParams.get('email') || ''
  const redirectUrl = searchParams.get('redirect') || '/dashboard'

  const validateOTP = (otp: string): string | undefined => {
    if (!otp) {
      return 'OTP code is required'
    }
    if (otp.length !== 6) {
      return 'OTP code must be 6 digits'
    }
    if (!/^\d+$/.test(otp)) {
      return 'OTP code must contain only numbers'
    }
    return undefined
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!email) {
      setErrorMessage('Email is required. Please go back to login.')
      return
    }

    const otpError = validateOTP(otp)

    if (otpError) {
      setErrors({ otp: otpError })
      return
    }

    setIsSubmitting(true)
    setErrors({})
    setErrorMessage(null)

    try {
      // Verify OTP with backend
      const response = await verifyOTP(email, otp)
      
      // Store tokens in localStorage and http-only cookies
      await storeAuthData(response.tokens.accessToken, response.tokens.refreshToken)
      
      // Refresh auth context to fetch user data
      await refreshAuth()
      
      // Redirect to the original destination or dashboard
      // Use window.location for a full page reload to ensure server-side auth check works
      window.location.href = redirectUrl
    } catch (error) {
      console.error('OTP verification error:', error)
      const message = error instanceof Error ? error.message : 'Invalid OTP code. Please try again.'
      setErrorMessage(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6) // Only allow digits, max 6
    setOtp(value)
    if (errors.otp) {
      setErrors({ ...errors, otp: undefined })
    }
  }

  const handleResendOTP = async () => {
    // TODO: Implement resend OTP functionality
    console.log('Resending OTP...')
    // In a real app, this would call an API to resend the OTP
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Velro</h1>
          <h2 className="text-2xl font-semibold text-gray-700">Enter OTP Code</h2>
          <p className="mt-2 text-sm text-gray-600">
            We've sent a 6-digit code to your email. Please enter it below.
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {errorMessage && (
            <Alert variant="warning">
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                OTP Code
              </label>
              <input
                id="otp"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={otp}
                onChange={handleOTPChange}
                maxLength={6}
                className={`appearance-none relative block w-full px-3 py-2 border ${
                  errors.otp
                    ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500'
                } rounded-md focus:z-10 sm:text-sm text-center text-2xl tracking-widest font-mono`}
                placeholder="000000"
              />
              {errors.otp && (
                <p className="mt-1 text-sm text-red-600">{errors.otp}</p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                isSubmitting
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              }`}
            >
              {isSubmitting ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOTP}
                className="text-sm text-blue-600 hover:text-blue-500 focus:outline-none"
              >
                Didn't receive the code? Resend OTP
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function OTPPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    }>
      <OTPForm />
    </Suspense>
  )
}
