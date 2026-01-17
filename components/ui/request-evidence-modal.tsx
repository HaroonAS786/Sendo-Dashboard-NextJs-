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

interface RequestEvidenceModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    message: string
    request_from: 'BUYER' | 'SELLER' | 'BOTH'
  }) => Promise<void>
  isLoading?: boolean
}

export default function RequestEvidenceModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: RequestEvidenceModalProps) {
  const [message, setMessage] = useState('')
  const [requestFrom, setRequestFrom] = useState<'BUYER' | 'SELLER' | 'BOTH'>('BOTH')
  const [errors, setErrors] = useState<{
    request_from?: string
  }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const newErrors: typeof errors = {}
    if (!requestFrom) {
      newErrors.request_from = 'Please select who to request evidence from'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      await onSubmit({
        message: message.trim(),
        request_from: requestFrom,
      })
      // Reset form on success
      setMessage('')
      setRequestFrom('BOTH')
      setErrors({})
    } catch (error) {
      // Error handling is done in parent component
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setMessage('')
      setRequestFrom('BOTH')
      setErrors({})
      onClose()
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Request More Evidence</AlertDialogTitle>
            <AlertDialogDescription>
              Request additional evidence from the parties involved in this dispute.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="request_from" className="block text-sm font-medium text-gray-700 mb-1">
                Request From <span className="text-red-500">*</span>
              </label>
              <select
                id="request_from"
                value={requestFrom}
                onChange={(e) => {
                  setRequestFrom(e.target.value as 'BUYER' | 'SELLER' | 'BOTH')
                  if (errors.request_from) {
                    setErrors({ ...errors, request_from: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.request_from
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
              {errors.request_from && (
                <p className="mt-1 text-xs text-red-600">{errors.request_from}</p>
              )}
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Message (Optional)
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter message to request evidence..."
                rows={4}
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
                  Sending Request...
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
