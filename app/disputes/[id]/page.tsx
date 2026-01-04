'use client'

import React from 'react'
import { useRouter, useParams } from 'next/navigation'
import DisputeInfoCard from '@/components/disputes/DisputeInfoCard'
import EvidenceCard from '@/components/disputes/EvidenceCard'
import ChatHistoryCard from '@/components/disputes/ChatHistoryCard'
import ResolutionPanel from '@/components/disputes/ResolutionPanel'

// Mock data
const mockDisputeData = {
  id: 'DSP-2840',
  priority: 'critical' as const,
  priorityLabel: 'CRITICAL',
  tradeId: 'TRD-8470',
  timeOpen: '38h 24min',
  autoRefundTime: '09:36',
  issueType: 'Payment Not Received',
  reportedBy: { name: 'Lucas Martin', role: 'Buyer' },
  against: { name: 'Eric Ateba', role: 'Seller' },
  tradeAmount: '800 CAD ↔ 460,000 XAF',
  paymentMethod: 'Interac e-Transfer',
  escrowStatus: 'Frozen (460,000 XAF)',
  opened: 'Nov 26, 2025 at 2:18 PM',
  escrowAmount: '460,000 XAF',
  buyerName: 'Lucas Martin',
  sellerName: 'Eric Ateba',
  evidence: {
    buyerClaim: {
      name: 'Lucas Martin',
      initials: 'LM',
      text: `I sent 800 CAD via Interac e-Transfer on Nov 26 at 1:45 PM. Transaction ID: INT-9472836. The seller confirmed he would send the XAF immediately, but it's been over 36 hours and I still haven't received anything. I've provided proof of payment below. This is clearly fraud.`,
      imageLabel: 'Screenshot: Interac Transfer Confirmation',
    },
    sellerResponse: {
      name: 'Eric Ateba',
      initials: 'EA',
      text: `I never received any CAD payment. The buyer is lying. I checked my Interac account multiple times and there is no transfer. I suspect the screenshot is fake. I want this trade cancelled immediately.`,
      imageLabel: 'Screenshot: Interac Account History (No Payment)',
    },
    additionalContext: `Buyer uploaded bank statement showing 800 CAD debit on Nov 26 at 1:45 PM. Seller provided Interac account screenshot showing no incoming transfers for the past 7 days. Email addresses on both screenshots appear to match those registered on the platform.`,
  },
  chatMessages: [
    {
      sender: 'Eric Ateba',
      role: 'Seller',
      time: '1:30 PM',
      message: 'Ready to send XAF as soon as I receive your CAD.',
    },
    {
      sender: 'Lucas Martin',
      role: 'Buyer',
      time: '1:35 PM',
      message: 'Great! What\'s your Interac email?',
    },
    {
      sender: 'Eric Ateba',
      role: 'Seller',
      time: '1:36 PM',
      message: 'eric.ateba2024@gmail.com',
    },
    {
      sender: 'Lucas Martin',
      role: 'Buyer',
      time: '1:45 PM',
      message: 'Sent! 800 CAD via Interac. Transaction ID: INT-9472836',
    },
    {
      sender: 'Eric Ateba',
      role: 'Seller',
      time: '1:50 PM',
      message: 'Checking now....',
    },
    {
      sender: 'Eric Ateba',
      role: 'Seller',
      time: '2:05 PM',
      message: 'I don\'t see anything. Are you sure you sent it to the right email?',
    },
    {
      sender: 'Lucas Martin',
      role: 'Buyer',
      time: '2:08 PM',
      message: 'Yes! eric.ateba2024@gmail.com. I have the confirmation. Check again.',
    },
    {
      sender: 'Eric Ateba',
      role: 'Seller',
      time: '2:15 PM',
      message: '',
    },
  ],
}

export default function DisputeDetailPage() {
  const router = useRouter()
  const params = useParams()
  const disputeId = params.id as string

  const handleBack = () => {
    router.push('/disputes')
  }

  const handleExport = () => {
    console.log('Export evidence for:', disputeId)
  }

  const handleConfirm = (resolution: string, notes: string) => {
    console.log('Confirm resolution:', { resolution, notes, disputeId })
    // Navigate back to disputes list after confirmation
    router.push('/disputes')
  }

  const handleSaveDraft = (resolution: string, notes: string) => {
    console.log('Save draft:', { resolution, notes, disputeId })
  }

  const handleViewBuyerHistory = () => {
    console.log('View buyer history')
  }

  const handleViewSellerHistory = () => {
    console.log('View seller history')
  }

  const handleFlagBoth = () => {
    console.log('Flag both users')
  }

  const handleBanSeller = () => {
    console.log('Ban seller account')
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={handleBack}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                ← Back to Disputes
              </button>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-3xl font-bold text-gray-900">Resolve Dispute #{mockDisputeData.id}</h1>
              <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                {mockDisputeData.priorityLabel}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              Trade #{mockDisputeData.tradeId} • Opened {mockDisputeData.timeOpen} ago
            </p>
          </div>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Export Evidence
          </button>
        </div>

        {/* Urgent Banner */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm font-semibold text-red-800">
            URGENT: Auto-refund in {mockDisputeData.autoRefundTime}. This dispute must be resolved within 48 hours. If no action is taken, {mockDisputeData.escrowAmount} will be automatically refunded to the buyer.
          </p>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main Content Area */}
        <div className="flex-1 space-y-6">
          <DisputeInfoCard dispute={mockDisputeData} />
          <EvidenceCard
            buyerClaim={mockDisputeData.evidence.buyerClaim}
            sellerResponse={mockDisputeData.evidence.sellerResponse}
            additionalContext={mockDisputeData.evidence.additionalContext}
          />
          <ChatHistoryCard messages={mockDisputeData.chatMessages} />
        </div>

        {/* Sidebar */}
        <div className="w-96">
          <ResolutionPanel
            autoRefundTime={mockDisputeData.autoRefundTime}
            escrowAmount={mockDisputeData.escrowAmount}
            buyerName={mockDisputeData.buyerName}
            sellerName={mockDisputeData.sellerName}
            onConfirm={handleConfirm}
            onSaveDraft={handleSaveDraft}
            onViewBuyerHistory={handleViewBuyerHistory}
            onViewSellerHistory={handleViewSellerHistory}
            onFlagBoth={handleFlagBoth}
            onBanSeller={handleBanSeller}
          />
        </div>
      </div>
    </div>
  )
}

