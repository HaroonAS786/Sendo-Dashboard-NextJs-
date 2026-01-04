'use client'

import React, { useState } from 'react'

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
}: ResolutionPanelProps) {
  const [selectedResolution, setSelectedResolution] = useState('buyer')
  const [adminNotes, setAdminNotes] = useState('')

  const handleConfirm = () => {
    onConfirm(selectedResolution, adminNotes)
  }

  const handleSaveDraft = () => {
    onSaveDraft(selectedResolution, adminNotes)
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
          <label className="flex items-start gap-3 p-3 border-2 border-green-500 rounded-lg cursor-pointer bg-green-50">
            <input
              type="radio"
              name="resolution"
              value="buyer"
              checked={selectedResolution === 'buyer'}
              onChange={(e) => setSelectedResolution(e.target.value)}
              className="mt-1"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-green-600">✓</span>
                <span className="text-sm font-semibold text-gray-900">Release Escrow to Buyer</span>
              </div>
              <p className="text-xs text-gray-600">Return {escrowAmount} to {buyerName}. Seller receives nothing.</p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="resolution"
              value="seller"
              checked={selectedResolution === 'seller'}
              onChange={(e) => setSelectedResolution(e.target.value)}
              className="mt-1"
            />
            <div className="flex-1">
              <span className="text-sm font-semibold text-gray-900">Release Escrow to Seller</span>
              <p className="text-xs text-gray-600">Send {escrowAmount} to {sellerName}. Buyer receives nothing.</p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="resolution"
              value="split"
              checked={selectedResolution === 'split'}
              onChange={(e) => setSelectedResolution(e.target.value)}
              className="mt-1"
            />
            <div className="flex-1">
              <span className="text-sm font-semibold text-gray-900">Split Escrow</span>
              <p className="text-xs text-gray-600">Divide {escrowAmount} between both parties (50/50 or custom).</p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="resolution"
              value="more-evidence"
              checked={selectedResolution === 'more-evidence'}
              onChange={(e) => setSelectedResolution(e.target.value)}
              className="mt-1"
            />
            <div className="flex-1">
              <span className="text-sm font-semibold text-gray-900">Request More Evidence</span>
              <p className="text-xs text-gray-600">Ask both parties for additional proof before deciding.</p>
            </div>
          </label>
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          rows={4}
        />
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Confirm Resolution
          </button>
          <button
            onClick={handleSaveDraft}
            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Save Draft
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
    </div>
  )
}

