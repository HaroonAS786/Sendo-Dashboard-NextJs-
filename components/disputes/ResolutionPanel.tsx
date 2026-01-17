'use client'

import React, { useState } from 'react'
import ConfirmationModal from '@/components/ui/confirmation-modal'

interface ResolutionPanelProps {
  autoRefundTime: string
  escrowAmount: string
  buyerName: string
  sellerName: string
  onConfirm: (resolution: string, notes: string) => void
  onSaveDraft: (resolution: string, notes: string) => void
  onViewBuyerHistory: () => void
  onViewSellerHistory: () => void
  onFlagBoth: () => void
  onBanSeller: () => void
  onSaveNote?: (note: string) => Promise<void>
  isSavingNote?: boolean
  onRequestEvidence?: () => void
  onResolve?: (resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT') => Promise<void>
  isResolving?: boolean
}

export default function ResolutionPanel({
  autoRefundTime,
  escrowAmount,
  buyerName,
  sellerName,
  onConfirm,
  onSaveDraft,
  onViewBuyerHistory,
  onViewSellerHistory,
  onFlagBoth,
  onBanSeller,
  onSaveNote,
  isSavingNote = false,
  onRequestEvidence,
  onResolve,
  isResolving = false,
}: ResolutionPanelProps) {
  const [selectedResolution, setSelectedResolution] = useState('buyer')
  const [adminNotes, setAdminNotes] = useState('')
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false)
  const [pendingResolution, setPendingResolution] = useState<'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT' | null>(null)

  const handleConfirm = async () => {
    // Save admin note if there's text and onSaveNote is provided
    if (adminNotes.trim() !== "" && onSaveNote !== undefined) {
      console.log("Saving note");
      try {
        await onSaveNote(adminNotes.trim())
        console.log("Note saved");
        // Clear the notes field after successful save
        setAdminNotes('')
      } catch (error) {
        // Error is handled in parent component, don't proceed with confirmation
        return
      }
    }
    
    // Proceed with resolution confirmation
    //onConfirm(selectedResolution, adminNotes)
  }

  const handleSaveDraft = () => {
    onSaveDraft(selectedResolution, adminNotes)
  }

  const handleResolutionClick = (resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT') => {
    if (!onResolve) return
    setPendingResolution(resolution)
    setConfirmationModalOpen(true)
  }

  const handleConfirmResolution = async () => {
    if (!onResolve || !pendingResolution || isResolving) return
    
    try {
      await onResolve(pendingResolution)
      // Only close modal on success
      setConfirmationModalOpen(false)
      setPendingResolution(null)
    } catch (error) {
      // Error is handled in parent component, keep modal open
    }
  }

  const getResolutionTitle = (resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT'): string => {
    switch (resolution) {
      case 'RELEASE_TO_BUYER':
        return 'Release Escrow to Buyer'
      case 'RELEASE_TO_SELLER':
        return 'Release Escrow to Seller'
      case 'SPLIT':
        return 'Split Escrow'
      default:
        return 'Confirm Resolution'
    }
  }

  const getResolutionDescription = (resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT'): string => {
    switch (resolution) {
      case 'RELEASE_TO_BUYER':
        return `Are you sure you want to release ${escrowAmount} to ${buyerName}? The seller will receive nothing.`
      case 'RELEASE_TO_SELLER':
        return `Are you sure you want to release ${escrowAmount} to ${sellerName}? The buyer will receive nothing.`
      case 'SPLIT':
        return `Are you sure you want to split ${escrowAmount} between both parties?`
      default:
        return 'Are you sure you want to proceed with this resolution?'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Auto-Refund Timer */}
      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="text-center">
          <p className="text-4xl font-bold text-red-600 mb-1">{autoRefundTime}</p>
          <p className="text-sm font-medium text-red-700">UNTIL AUTO-REFUND</p>
        </div>
      </div>

      {/* Resolution Decision */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Resolution Decision</h3>
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => handleResolutionClick('RELEASE_TO_BUYER')}
            disabled={isResolving}
            className="w-full flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-green-600">✓</span>
                <span className="text-sm font-semibold text-gray-900">Release Escrow to Buyer</span>
              </div>
              <p className="text-xs text-gray-600">Return {escrowAmount} to {buyerName}. Seller receives nothing.</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleResolutionClick('RELEASE_TO_SELLER')}
            disabled={isResolving}
            className="w-full flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left"
          >
            <div className="flex-1">
              <span className="text-sm font-semibold text-gray-900">Release Escrow to Seller</span>
              <p className="text-xs text-gray-600">Send {escrowAmount} to {sellerName}. Buyer receives nothing.</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleResolutionClick('SPLIT')}
            disabled={isResolving}
            className="w-full flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left"
          >
            <div className="flex-1">
              <span className="text-sm font-semibold text-gray-900">Split Escrow</span>
              <p className="text-xs text-gray-600">Divide {escrowAmount} between both parties (50/50 or custom).</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onRequestEvidence}
            className="w-full flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 text-left transition-colors"
          >
            <div className="flex-1">
              <span className="text-sm font-semibold text-gray-900">Request More Evidence</span>
              <p className="text-xs text-gray-600">Ask both parties for additional proof before deciding.</p>
            </div>
          </button>
        </div>
      </div>

      {/* Admin Notes */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Admin Notes (Internal Only)
        </label>
        <textarea
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          placeholder="Document your reasoning for this resolution decision..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          rows={4}
          disabled={isSavingNote}
        />
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleConfirm}
            disabled={isSavingNote}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSavingNote ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              'Confirm Resolution'
            )}
          </button>
          {/* <button
            onClick={handleSaveDraft}
            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Save Draft
          </button> */}
        </div>
      </div>

      {/* User Actions */}
      <div className="space-y-2 pt-6 border-t border-gray-200">
        <button
          onClick={onViewBuyerHistory}
          className="w-full px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          View Buyer's History
        </button>
        <button
          onClick={onViewSellerHistory}
          className="w-full px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          View Seller's History
        </button>
        <button
          onClick={onFlagBoth}
          className="w-full px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
        >
          Flag Both Users
        </button>
        <button
          onClick={onBanSeller}
          className="w-full px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
        >
          Ban Seller Account
        </button>
      </div>

      {/* Confirmation Modal */}
      {pendingResolution && (
        <ConfirmationModal
          isOpen={confirmationModalOpen}
          onClose={() => {
            if (!isResolving) {
              setConfirmationModalOpen(false)
              setPendingResolution(null)
            }
          }}
          onConfirm={handleConfirmResolution}
          title={getResolutionTitle(pendingResolution)}
          description={getResolutionDescription(pendingResolution)}
          confirmText="Confirm"
          cancelText="Cancel"
          variant="default"
          isLoading={isResolving}
        />
      )}
    </div>
  )
}

