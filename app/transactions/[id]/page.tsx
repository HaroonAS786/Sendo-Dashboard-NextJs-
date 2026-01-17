'use client'

import React from 'react'
import { useRouter, useParams } from 'next/navigation'
import TransactionInfo from '@/components/transactions/TransactionInfo'
import ChatPreview from '@/components/transactions/ChatPreview'
import Participants from '@/components/transactions/Participants'
import TransactionTimeline from '@/components/transactions/TransactionTimeline'

// Mock data - in real app, fetch based on ID
const mockTransactionData = {
  id: 'TRD-8472',
  status: 'buyer-paid' as const,
  statusLabel: 'Buyer Paid',
  currencyPair: 'EUR/XAF',
  exchangeRate: '657.00 XAF per EUR',
  amountEUR: '500 EUR',
  amountXAF: '328,500 XAF',
  escrowStatus: 'Locked (328,500 XAF)',
  paymentMethod: 'Wise',
  timer: '08:32 remaining (45 min limit)',
  created: 'Nov 28, 2025 at 3:42 PM',
  seller: {
    name: 'John Doe',
    initials: 'JD',
    verified: true,
    email: 'john.doe@email.com',
    paymentDetails: {
      type: 'Wise Account',
      account: 'john.doe@wise.com',
      iban: 'DE89 3704 0044 0532 0130 00',
    },
  },
  buyer: {
    name: 'Marie Kamga',
    initials: 'MK',
    verified: true,
    email: 'marie.k@email.com',
    paymentDetails: {
      type: 'Wise Account',
      account: 'marie.kamga@wise.com',
      iban: 'FR76 3000 4001 8000 0123 4567 89',
    },
  },
  timeline: [
    {
      time: 'Nov 28, 3:42 PM',
      event: 'Trade Created',
      description: 'John initiated trade from offer #OFF-4821',
      status: 'completed' as const,
    },
    {
      time: 'Nov 28, 3:43 PM',
      event: 'XAF Deposited to Escrow',
      description: '328,500 XAF locked from Marie\'s wallet',
      status: 'completed' as const,
    },
    {
      time: 'Nov 28, 3:45 PM',
      event: 'Trade Started',
      description: '45-minute timer activated for Wise payment',
      status: 'completed' as const,
    },
    {
      time: 'Nov 28, 3:58 PM',
      event: 'Buyer Marked as Paid',
      description: 'Marie claims EUR payment sent via Wise',
      status: 'in-progress' as const,
    },
  ],
  chatMessages: [
    {
      sender: 'John Doe',
      role: 'Seller' as const,
      time: '3:42 PM',
      message: 'Hi! I\'m ready to send 500 EUR via Wise. Please confirm your XAF wallet is ready.',
    },
    {
      sender: 'Marie Kamga',
      role: 'Buyer' as const,
      time: '3:43 PM',
      message: 'Yes, I\'ve deposited 328,500 XAF. It\'s locked in escrow now. Ready when you are!',
    },
    {
      sender: 'John Doe',
      role: 'Seller' as const,
      time: '3:45 PM',
      message: 'Perfect. Sending now via Wise to your account ending in 4892.',
    },
    {
      sender: 'Marie Kamga',
      role: 'Buyer' as const,
      time: '3:58 PM',
      message: 'Payment sent! Transaction ID: WS-84729361. Please confirm receipt.',
    },
  ],
}

export default function TransactionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const transactionId = params.id as string

  const handleBack = () => {
    router.push('/transactions')
  }

  const handleExport = () => {
    console.log('Export transaction:', transactionId)
  }

  const handleOpenChat = () => {
    console.log('Open chat for:', transactionId)
  }

  const handleReleaseEscrow = () => {
    console.log('Release escrow for:', transactionId)
  }

  const handleCancelTrade = () => {
    console.log('Cancel trade:', transactionId)
  }

  const handleFreezeFunds = () => {
    console.log('Freeze funds for:', transactionId)
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <span className="text-sm text-gray-600">#{transactionId}</span>
            <h1 className="text-2xl font-bold text-gray-900">Transaction Details</h1>
          </div>
          <div className="flex gap-3">
          <button
              onClick={handleBack}
              className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-medium"
            >
              ← Back to Transactions
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Export
            </button>
            <button
              onClick={handleOpenChat}
              className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Open Chat
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main Content Area */}
        <div className="flex-1 space-y-6">
          <TransactionInfo transaction={mockTransactionData} />
          <ChatPreview
            messages={mockTransactionData.chatMessages}
            sellerName={mockTransactionData.seller.name}
            buyerName={mockTransactionData.buyer.name}
            onOpenFullChat={handleOpenChat}
            onExportChat={handleExport}
          />
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-6">
          <Participants
            seller={mockTransactionData.seller}
            buyer={mockTransactionData.buyer}
          />
          <TransactionTimeline
            timeline={mockTransactionData.timeline}
            onReleaseEscrow={handleReleaseEscrow}
            onCancelTrade={handleCancelTrade}
            onFreezeFunds={handleFreezeFunds}
          />
        </div>
      </div>
    </div>
  )
}

