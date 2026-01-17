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

interface FlagConversationModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { reasons: string[]; notes?: string }) => Promise<void>
  selectedReasons: string[]
  isLoading?: boolean
}

export default function FlagConversationModal({
  isOpen,
  onClose,
  onSubmit,
  selectedReasons,
  isLoading = false,
}: FlagConversationModalProps) {
  const [notes, setNotes] = useState("")

  const handleClose = () => {
    if (!isLoading) {
      setNotes("")
      onClose()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await onSubmit({
        reasons: selectedReasons,
        notes: notes.trim() || undefined,
      })
      // Reset form on success
      setNotes("")
    } catch (error) {
      // Error is handled in parent component
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Flag Conversation</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to flag this conversation for review. Please confirm your selection.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selected Reasons:
              </label>
              <div className="bg-gray-50 border border-gray-200 rounded-md p-3 space-y-1">
                {selectedReasons.length > 0 ? (
                  selectedReasons.map((reason) => (
                    <div key={reason} className="text-sm text-gray-700">
                      • {reason}
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No reasons selected</div>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Additional Notes <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter any additional notes or context..."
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
              disabled={isLoading || selectedReasons.length === 0}
              className="inline-flex h-10 items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Flagging...
                </>
              ) : (
                "Confirm Flag"
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
