"use client"

import React, { useState } from 'react'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

interface BanUserModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    reason: string
    ban_user: 'BUYER' | 'SELLER'
    duration_days: number
  }) => Promise<void>
  isLoading?: boolean
}

export default function BanUserModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: BanUserModalProps) {
  const [reason, setReason] = useState('')
  const [banUser, setBanUser] = useState<'BUYER' | 'SELLER'>('SELLER')
  const [durationDays, setDurationDays] = useState(0)
  const [errors, setErrors] = useState<{
    reason?: string
    ban_user?: string
  }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const newErrors: typeof errors = {}
    if (!reason.trim()) {
      newErrors.reason = 'Reason is required'
    }
    if (!banUser) {
      newErrors.ban_user = 'Please select which user to ban'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      await onSubmit({
        reason: reason.trim(),
        ban_user: banUser,
        duration_days: durationDays,
      })
      // Reset form on success
      setReason('')
      setBanUser('SELLER')
      setDurationDays(0)
      setErrors({})
    } catch (error) {
      // Error handling is done in parent component
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setReason('')
      setBanUser('SELLER')
      setDurationDays(0)
      setErrors({})
      onClose()
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Ban User Account</AlertDialogTitle>
            <AlertDialogDescription>
              Ban a user involved in this dispute. Reason and user selection are required.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="ban_user" className="block text-sm font-medium text-gray-700 mb-1">
                Ban User
              </label>
              <select
                id="ban_user"
                value={banUser}
                onChange={(e) => {
                  setBanUser(e.target.value as 'BUYER' | 'SELLER')
                  if (errors.ban_user) {
                    setErrors({ ...errors, ban_user: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.ban_user
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                disabled={isLoading}
                required
              >
                <option value="BUYER">BUYER</option>
                <option value="SELLER">SELLER</option>
              </select>
              {errors.ban_user && (
                <p className="mt-1 text-xs text-red-600">{errors.ban_user}</p>
              )}
            </div>

            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
                Reason
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value)
                  if (errors.reason) {
                    setErrors({ ...errors, reason: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.reason
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                placeholder="Enter reason for banning user"
                rows={4}
                disabled={isLoading}
                required
              />
              {errors.reason && (
                <p className="mt-1 text-xs text-red-600">{errors.reason}</p>
              )}
            </div>

            <div>
              <label htmlFor="duration_days" className="block text-sm font-medium text-gray-700 mb-1">
                Duration (Days)
              </label>
              <input
                id="duration_days"
                type="number"
                min="0"
                value={durationDays}
                onChange={(e) => setDurationDays(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
                disabled={isLoading}
              />
              <p className="mt-1 text-xs text-gray-500">0 = Permanent ban</p>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleClose} disabled={isLoading}>
              Cancel
            </AlertDialogCancel>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Banning...
                </>
              ) : (
                'Confirm'
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
