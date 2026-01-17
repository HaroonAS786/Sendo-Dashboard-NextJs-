"use client"

import React, { useState, useEffect } from 'react'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

interface AMLLimitsModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    daily_limit: number
    monthly_limit: number
    yearly_limit: number
    notes: string
  }) => Promise<void>
  currentLimits?: {
    daily_limit?: { limit: string }
    monthly_limit?: { limit: string }
    yearly_limit?: { limit: string }
  }
  isLoading?: boolean
}

export default function AMLLimitsModal({
  isOpen,
  onClose,
  onSubmit,
  currentLimits,
  isLoading = false,
}: AMLLimitsModalProps) {
  const [dailyLimit, setDailyLimit] = useState('')
  const [monthlyLimit, setMonthlyLimit] = useState('')
  const [yearlyLimit, setYearlyLimit] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<{
    daily_limit?: string
    monthly_limit?: string
    yearly_limit?: string
  }>({})

  // Pre-populate form with current limits when modal opens
  useEffect(() => {
    if (isOpen && currentLimits) {
      setDailyLimit(currentLimits.daily_limit?.limit || '')
      setMonthlyLimit(currentLimits.monthly_limit?.limit || '')
      setYearlyLimit(currentLimits.yearly_limit?.limit || '')
      setNotes('')
      setErrors({})
    }
  }, [isOpen, currentLimits])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const newErrors: typeof errors = {}
    if (!dailyLimit || parseFloat(dailyLimit) <= 0) {
      newErrors.daily_limit = 'Daily limit must be greater than 0'
    }
    if (!monthlyLimit || parseFloat(monthlyLimit) <= 0) {
      newErrors.monthly_limit = 'Monthly limit must be greater than 0'
    }
    if (!yearlyLimit || parseFloat(yearlyLimit) <= 0) {
      newErrors.yearly_limit = 'Yearly limit must be greater than 0'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      await onSubmit({
        daily_limit: parseFloat(dailyLimit),
        monthly_limit: parseFloat(monthlyLimit),
        yearly_limit: parseFloat(yearlyLimit),
        notes: notes.trim(),
      })
      // Reset form on success
      setDailyLimit('')
      setMonthlyLimit('')
      setYearlyLimit('')
      setNotes('')
      setErrors({})
    } catch (error) {
      // Error handling is done in parent component
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setDailyLimit('')
      setMonthlyLimit('')
      setYearlyLimit('')
      setNotes('')
      setErrors({})
      onClose()
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Adjust AML Limits</AlertDialogTitle>
            <AlertDialogDescription>
              Update the daily, monthly, and yearly limits for this user. All fields are required.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="daily_limit" className="block text-sm font-medium text-gray-700 mb-1">
                Daily Limit
              </label>
              <input
                id="daily_limit"
                type="number"
                min="0"
                step="0.01"
                value={dailyLimit}
                onChange={(e) => {
                  setDailyLimit(e.target.value)
                  if (errors.daily_limit) {
                    setErrors({ ...errors, daily_limit: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.daily_limit
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                placeholder="Enter daily limit"
                disabled={isLoading}
                required
              />
              {errors.daily_limit && (
                <p className="mt-1 text-xs text-red-600">{errors.daily_limit}</p>
              )}
            </div>

            <div>
              <label htmlFor="monthly_limit" className="block text-sm font-medium text-gray-700 mb-1">
                Monthly Limit
              </label>
              <input
                id="monthly_limit"
                type="number"
                min="0"
                step="0.01"
                value={monthlyLimit}
                onChange={(e) => {
                  setMonthlyLimit(e.target.value)
                  if (errors.monthly_limit) {
                    setErrors({ ...errors, monthly_limit: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.monthly_limit
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                placeholder="Enter monthly limit"
                disabled={isLoading}
                required
              />
              {errors.monthly_limit && (
                <p className="mt-1 text-xs text-red-600">{errors.monthly_limit}</p>
              )}
            </div>

            <div>
              <label htmlFor="yearly_limit" className="block text-sm font-medium text-gray-700 mb-1">
                Yearly Limit
              </label>
              <input
                id="yearly_limit"
                type="number"
                min="0"
                step="0.01"
                value={yearlyLimit}
                onChange={(e) => {
                  setYearlyLimit(e.target.value)
                  if (errors.yearly_limit) {
                    setErrors({ ...errors, yearly_limit: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.yearly_limit
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                placeholder="Enter yearly limit"
                disabled={isLoading}
                required
              />
              {errors.yearly_limit && (
                <p className="mt-1 text-xs text-red-600">{errors.yearly_limit}</p>
              )}
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter notes (optional)"
                rows={3}
                disabled={isLoading}
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleClose} disabled={isLoading}>
              Cancel
            </AlertDialogCancel>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center rounded-md bg-[#3B82F6] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3B82F6]/90 focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                'Change Limits'
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
