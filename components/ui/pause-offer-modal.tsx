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

interface PauseOfferModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { paused: boolean; reason?: string }) => Promise<void>
  isLoading?: boolean
  isPaused?: boolean
}

export default function PauseOfferModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  isPaused = false,
}: PauseOfferModalProps) {
  const [reason, setReason] = useState("")

  const handleClose = () => {
    if (!isLoading) {
      setReason("")
      onClose()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await onSubmit({
        paused: !isPaused,
        reason: reason.trim() || undefined,
      })
      setReason("")
    } catch (error) {
      // Error is handled in parent component
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isPaused ? "Unpause Offer" : "Pause Offer"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isPaused
                ? "Are you sure you want to unpause this offer? The offer will become active again."
                : "Are you sure you want to pause this offer? The offer will be temporarily disabled."}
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
                placeholder="Enter reason for pausing/unpausing this offer"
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
              className={`inline-flex h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                isPaused
                  ? 'bg-green-600 hover:bg-green-700 focus:ring-green-600'
                  : 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-600'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isPaused ? "Unpausing..." : "Pausing..."}
                </>
              ) : (
                isPaused ? "Unpause Offer" : "Pause Offer"
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
