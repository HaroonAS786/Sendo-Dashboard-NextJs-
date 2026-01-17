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

interface WarningEmailModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    subject: string
    message: string
    severity: 'HIGH' | 'LOW'
  }) => Promise<void>
  isLoading?: boolean
}

export default function WarningEmailModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: WarningEmailModalProps) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [severity, setSeverity] = useState<'HIGH' | 'LOW'>('HIGH')
  const [errors, setErrors] = useState<{
    subject?: string
    message?: string
  }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const newErrors: typeof errors = {}
    if (!subject.trim()) {
      newErrors.subject = 'Subject is required'
    }
    if (!message.trim()) {
      newErrors.message = 'Message is required'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      await onSubmit({
        subject: subject.trim(),
        message: message.trim(),
        severity,
      })
      // Reset form on success
      setSubject('')
      setMessage('')
      setSeverity('HIGH')
      setErrors({})
    } catch (error) {
      // Error handling is done in parent component
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setSubject('')
      setMessage('')
      setSeverity('HIGH')
      setErrors({})
      onClose()
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Send Warning Email</AlertDialogTitle>
            <AlertDialogDescription>
              Send a warning email to this user. All fields are required.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                Subject
              </label>
              <input
                id="subject"
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value)
                  if (errors.subject) {
                    setErrors({ ...errors, subject: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.subject
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                placeholder="Enter email subject"
                disabled={isLoading}
                required
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-red-600">{errors.subject}</p>
              )}
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value)
                  if (errors.message) {
                    setErrors({ ...errors, message: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm ${
                  errors.message
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
                placeholder="Enter warning message"
                rows={5}
                disabled={isLoading}
                required
              />
              {errors.message && (
                <p className="mt-1 text-xs text-red-600">{errors.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="severity" className="block text-sm font-medium text-gray-700 mb-1">
                Severity
              </label>
              <select
                id="severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as 'HIGH' | 'LOW')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
                required
              >
                <option value="HIGH">HIGH</option>
                <option value="LOW">LOW</option>
              </select>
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
                  Sending...
                </>
              ) : (
                'Send'
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
