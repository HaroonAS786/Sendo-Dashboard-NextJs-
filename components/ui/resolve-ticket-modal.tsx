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

interface ResolveTicketModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    resolution_note?: string
  }) => Promise<void>
  isLoading?: boolean
}

export default function ResolveTicketModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: ResolveTicketModalProps) {
  const [resolutionNote, setResolutionNote] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await onSubmit({
        resolution_note: resolutionNote.trim() || undefined,
      })
      // Reset form on success
      setResolutionNote('')
    } catch (error) {
      // Error handling is done in parent component
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setResolutionNote('')
      onClose()
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark Ticket as Resolved</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to mark this ticket as resolved? You can optionally add a resolution note.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="resolution_note" className="block text-sm font-medium text-gray-700 mb-1">
                Resolution Note (Optional)
              </label>
              <textarea
                id="resolution_note"
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter resolution note (optional)"
                rows={4}
                disabled={isLoading}
              />
              <p className="mt-1 text-xs text-gray-500">This note will be recorded for reference.</p>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleClose} disabled={isLoading}>
              Cancel
            </AlertDialogCancel>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Resolving...
                </>
              ) : (
                'Mark as Resolved'
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
