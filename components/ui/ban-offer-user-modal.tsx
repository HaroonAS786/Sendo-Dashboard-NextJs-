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

interface BanOfferUserModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { reason: string; duration_days?: number }) => Promise<void>
  isLoading?: boolean
}

export default function BanOfferUserModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: BanOfferUserModalProps) {
  const [reason, setReason] = useState("")
  const [durationDays, setDurationDays] = useState("")
  const [errors, setErrors] = useState<{
    reason?: string
  }>({})

  const handleClose = () => {
    if (!isLoading) {
      setReason("")
      setDurationDays("")
      setErrors({})
      onClose()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    const newErrors: typeof errors = {}
    if (!reason.trim()) {
      newErrors.reason = 'Reason is required'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      const submitData: { reason: string; duration_days?: number } = {
        reason: reason.trim(),
      }

      // Only include duration_days if it has a value
      if (durationDays.trim()) {
        const duration = parseInt(durationDays)
        if (!isNaN(duration) && duration >= 0) {
          submitData.duration_days = duration
        }
      }

      await onSubmit(submitData)
      // Reset form on success
      setReason("")
      setDurationDays("")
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
            <AlertDialogTitle>Ban User from Creating Offers</AlertDialogTitle>
            <AlertDialogDescription>
              Ban this user from creating offers. Reason is required, duration is optional.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
                Reason <span className="text-red-500">*</span>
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
                className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 ${
                  errors.reason
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                }`}
                placeholder="Enter reason for banning user from creating offers"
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
                Duration (Days) <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                id="duration_days"
                type="number"
                min="0"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
                disabled={isLoading}
              />
              <p className="mt-1 text-xs text-gray-500">0 or empty = Permanent ban</p>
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
                "Confirm"
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
