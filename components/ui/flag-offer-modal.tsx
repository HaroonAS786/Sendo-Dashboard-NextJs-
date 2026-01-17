"use client"

import { useState } from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface FlagOfferModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { reason?: string; severity: 'LOW' | 'HIGH' }) => Promise<void>
  isLoading?: boolean
}

export default function FlagOfferModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: FlagOfferModalProps) {
  const [reason, setReason] = useState("")
  const [severity, setSeverity] = useState<'LOW' | 'HIGH'>('LOW')
  const [errors, setErrors] = useState<{
    severity?: string
  }>({})

  const handleClose = () => {
    if (!isLoading) {
      setReason("")
      setSeverity('LOW')
      setErrors({})
      onClose()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const newErrors: typeof errors = {}
    if (!severity) {
      newErrors.severity = 'Severity is required'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      await onSubmit({
        reason: reason.trim() || undefined,
        severity,
      })
      // Reset form on success
      setReason("")
      setSeverity('LOW')
      setErrors({})
    } catch (error) {
      // Error is handled in parent component
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Flag Offer for Review</AlertDialogTitle>
            <AlertDialogDescription>
              Flag this offer for administrative review. All fields are required except reason.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
                Reason <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter reason for flagging this offer"
                rows={3}
                disabled={isLoading}
                required
              />
            </div>

            <div>
              <label htmlFor="severity" className="block text-sm font-medium text-gray-700 mb-1">
                Severity <span className="text-red-500">*</span>
              </label>
              <select
                id="severity"
                value={severity}
                onChange={(e) => {
                  setSeverity(e.target.value as 'LOW' | 'HIGH')
                  if (errors.severity) {
                    setErrors({ ...errors, severity: undefined })
                  }
                }}
                className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 ${
                  errors.severity
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                }`}
                disabled={isLoading}
                required
              >
                <option value="LOW">LOW</option>
                <option value="HIGH">HIGH</option>
              </select>
              {errors.severity && (
                <p className="mt-1 text-xs text-red-600">{errors.severity}</p>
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
              className="inline-flex h-10 items-center justify-center rounded-md bg-yellow-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Flagging...
                </>
              ) : (
                "Flag Offer"
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
