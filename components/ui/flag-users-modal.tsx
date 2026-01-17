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

interface FlagUsersModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    reason: string
    flag_users: 'BUYER' | 'SELLER' | 'BOTH'
  }) => Promise<void>
  isLoading?: boolean
}

export default function FlagUsersModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: FlagUsersModalProps) {
  const [reason, setReason] = useState('')
  const [flagUsers, setFlagUsers] = useState<'BUYER' | 'SELLER' | 'BOTH'>('BOTH')
  const [errors, setErrors] = useState<{
    reason?: string
    flag_users?: string
  }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const newErrors: typeof errors = {}
    if (!reason.trim()) {
      newErrors.reason = 'Reason is required'
    }
    if (!flagUsers) {
      newErrors.flag_users = 'Please select which users to flag'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      await onSubmit({
        reason: reason.trim(),
        flag_users: flagUsers,
      })
      // Reset form on success
      setReason('')
      setFlagUsers('BOTH')
      setErrors({})
    } catch (error) {
      // Error handling is done in parent component
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setReason('')
      setFlagUsers('BOTH')
      setErrors({})
      onClose()
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Flag Users</AlertDialogTitle>
            <AlertDialogDescription>
              Flag users involved in this dispute. All fields are required.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="flag_users" className="block text-sm font-medium text-gray-700 mb-1">
                Flag Users
              </label>
              <select
                id="flag_users"
                value={flagUsers}
                onChange={(e) => {
                  setFlagUsers(e.target.value as 'BUYER' | 'SELLER' | 'BOTH')
                  if (errors.flag_users) {
                    setErrors({ ...errors, flag_users: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.flag_users
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                disabled={isLoading}
                required
              >
                <option value="BUYER">BUYER</option>
                <option value="SELLER">SELLER</option>
                <option value="BOTH">BOTH</option>
              </select>
              {errors.flag_users && (
                <p className="mt-1 text-xs text-red-600">{errors.flag_users}</p>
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
                placeholder="Enter reason for flagging users"
                rows={4}
                disabled={isLoading}
                required
              />
              {errors.reason && (
                <p className="mt-1 text-xs text-red-600">{errors.reason}</p>
              )}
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
                  Flagging...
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
