'use client'

import React, { useState } from 'react'
import StatusBadge from '@/components/transactions/StatusBadge'

interface ChatSidebarProps {
  tradeId: string
  status: 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit'
  statusLabel: string
  timeRemaining: string
  amount: string
  xafLocked: string
  rate: string
  method: string
  onBack: () => void
  onExport: () => void
  onReleaseEscrow: () => void
  onRefundSeller: () => void
  onCancelTrade: () => void
  onOpenDispute: () => void
  onFlagConversation: (flags: string[]) => void
}

export default function ChatSidebar({
  tradeId,
  status,
  statusLabel,
  timeRemaining,
  amount,
  xafLocked,
  rate,
  method,
  onBack,
  onExport,
  onReleaseEscrow,
  onRefundSeller,
  onCancelTrade,
  onOpenDispute,
  onFlagConversation,
}: ChatSidebarProps) {
  const [flags, setFlags] = useState<string[]>([])

  const flagOptions = [
    'Suspicious Activity',
    'Scam Attempt',
    'Abusive Language',
    'Off-Platform Deal',
  ]

  const handleFlagToggle = (flag: string) => {
    setFlags((prev) => (prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]))
  }

  const handleSubmitFlag = () => {
    if (flags.length > 0) {
      onFlagConversation(flags)
      setFlags([])
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
      {/* Navigation */}
      <div className="flex gap-2">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={onExport}
          className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Export Chat
        </button>
      </div>

      {/* Trade Status */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">TRADE STATUS</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Status</span>
            <StatusBadge status={status} label={statusLabel} />
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-3xl font-bold text-red-600 mb-1">{timeRemaining}</p>
            <p className="text-xs font-medium text-red-700">TIME REMAINING</p>
          </div>
        </div>
      </div>

      {/* Trade Details */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">TRADE DETAILS</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Trade ID</span>
            <span className="text-sm font-medium text-gray-900">#{tradeId}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Amount</span>
            <span className="text-sm font-medium text-gray-900">{amount}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">XAF Locked</span>
            <span className="text-sm font-medium text-gray-900">{xafLocked}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Rate</span>
            <span className="text-sm font-medium text-gray-900">{rate}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-600">Method</span>
            <span className="text-sm font-medium text-gray-900">{method}</span>
          </div>
        </div>
      </div>

      {/* Admin Actions */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">ADMIN ACTIONS</h3>
        <div className="space-y-2">
          <button
            onClick={onReleaseEscrow}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Release Escrow to Buyer
          </button>
          <button
            onClick={onRefundSeller}
            className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Refund Seller
          </button>
          <button
            onClick={onCancelTrade}
            className="w-full px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
          >
            Cancel Trade
          </button>
          <button
            onClick={onOpenDispute}
            className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Open Dispute
          </button>
        </div>
      </div>

      {/* Flag Conversation */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">REPORT ISSUE</h3>
        <div className="space-y-2">
          {flagOptions.map((option) => (
            <label key={option} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={flags.includes(option)}
                onChange={() => handleFlagToggle(option)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{option}</span>
            </label>
          ))}
          <button
            onClick={handleSubmitFlag}
            disabled={flags.length === 0}
            className="w-full mt-3 px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Flag
          </button>
        </div>
      </div>
    </div>
  )
}

