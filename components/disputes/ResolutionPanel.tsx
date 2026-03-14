'use client'

import React, { useState, useMemo } from 'react'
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
  onResolve?: (
    resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT',
    options?: { buyer_amount_xaf?: number; seller_amount_xaf?: number; resolution_note?: string }
  ) => Promise<void>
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
  const [showSplitForm, setShowSplitForm] = useState(false)
  const [buyerAmountXaf, setBuyerAmountXaf] = useState('')
  const [sellerAmountXaf, setSellerAmountXaf] = useState('')

  // Parse escrow amount number from the display string (e.g. "250.00 XAF" → 250)
  const escrowNumeric = useMemo(() => {
    const match = escrowAmount.replace(/,/g, '').match(/([\d.]+)/)
    return match ? parseFloat(match[1]) : 0
  }, [escrowAmount])

  const splitTotal = (parseFloat(buyerAmountXaf) || 0) + (parseFloat(sellerAmountXaf) || 0)
  const splitValid = escrowNumeric > 0 && Math.abs(splitTotal - escrowNumeric) < 0.01

  const handleConfirm = async () => {
    if (adminNotes.trim() !== "" && onSaveNote !== undefined) {
      try {
        await onSaveNote(adminNotes.trim())
        setAdminNotes('')
      } catch (error) {
        return
      }
    }
  }

  const handleSaveDraft = () => {
    onSaveDraft(selectedResolution, adminNotes)
  }

  const handleResolutionClick = (resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT') => {
    if (!onResolve) return
    if (resolution === 'SPLIT') {
      setShowSplitForm(true)
      setPendingResolution(null)
      return
    }
    setShowSplitForm(false)
    setPendingResolution(resolution)
    setConfirmationModalOpen(true)
  }

  const handleSplitConfirm = () => {
    if (!splitValid) return
    setPendingResolution('SPLIT')
    setConfirmationModalOpen(true)
  }

  const handleConfirmResolution = async () => {
    if (!onResolve || !pendingResolution || isResolving) return

    try {
      const options: { buyer_amount_xaf?: number; seller_amount_xaf?: number; resolution_note?: string } = {}
      if (adminNotes.trim()) {
        options.resolution_note = adminNotes.trim()
      }
      if (pendingResolution === 'SPLIT') {
        options.buyer_amount_xaf = parseFloat(buyerAmountXaf) || 0
        options.seller_amount_xaf = parseFloat(sellerAmountXaf) || 0
      }
      await onResolve(pendingResolution, options)
      setConfirmationModalOpen(false)
      setPendingResolution(null)
      setShowSplitForm(false)
      setBuyerAmountXaf('')
      setSellerAmountXaf('')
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
        return `Are you sure you want to split ${escrowAmount}? ${buyerName} gets ${buyerAmountXaf} XAF, ${sellerName} gets ${sellerAmountXaf} XAF.`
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
            className={`w-full flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left ${showSplitForm ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
          >
            <div className="flex-1">
              <span className="text-sm font-semibold text-gray-900">Split Escrow</span>
              <p className="text-xs text-gray-600">Divide {escrowAmount} between both parties.</p>
            </div>
          </button>

          {/* Split Amount Inputs */}
          {showSplitForm && (
            <div className="p-4 border border-blue-200 rounded-lg bg-blue-50 space-y-3">
              <p className="text-xs font-medium text-gray-700">
                Total escrow: <span className="font-bold">{escrowAmount}</span> — amounts must add up exactly.
              </p>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    {buyerName} (XAF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={buyerAmountXaf}
                    onChange={(e) => {
                      setBuyerAmountXaf(e.target.value)
                      // Auto-fill seller amount
                      const buyerVal = parseFloat(e.target.value) || 0
                      if (escrowNumeric > 0) {
                        const remaining = Math.max(0, escrowNumeric - buyerVal)
                        setSellerAmountXaf(remaining.toFixed(2))
                      }
                    }}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    {sellerName} (XAF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={sellerAmountXaf}
                    onChange={(e) => {
                      setSellerAmountXaf(e.target.value)
                      // Auto-fill buyer amount
                      const sellerVal = parseFloat(e.target.value) || 0
                      if (escrowNumeric > 0) {
                        const remaining = Math.max(0, escrowNumeric - sellerVal)
                        setBuyerAmountXaf(remaining.toFixed(2))
                      }
                    }}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
              {!splitValid && (buyerAmountXaf || sellerAmountXaf) && (
                <p className="text-xs text-red-600">
                  Total is {splitTotal.toFixed(2)} XAF — must equal {escrowNumeric.toFixed(2)} XAF.
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSplitConfirm}
                  disabled={!splitValid || isResolving}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm Split
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSplitForm(false)
                    setBuyerAmountXaf('')
                    setSellerAmountXaf('')
                  }}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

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
            disabled={isSavingNote || !adminNotes.trim()}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSavingNote ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              'Save Note'
            )}
          </button>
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
