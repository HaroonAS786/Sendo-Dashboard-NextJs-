'use client'

import React from 'react'
import { useRouter, useParams } from 'next/navigation'
import ChatRoom, { type ChatMessage } from '@/components/conversations/ChatRoom'
import ChatSidebar from '@/components/conversations/ChatSidebar'

// Mock data
const mockChatData = {
  tradeId: 'TRD-8472',
  currencyPair: 'EUR/XAF',
  amount: '500 EUR',
  amountXAF: '328,500 XAF',
  seller: { name: 'John Doe', initials: 'JD', verified: true },
  buyer: { name: 'Marie Kamga', initials: 'MK', verified: true },
  tradeStartedAt: '3:42 PM',
  status: 'buyer-paid' as const,
  statusLabel: 'Buyer Paid',
  timeRemaining: '08:32',
  rate: '657.00',
  method: 'Wise',
  messages: [
    {
      sender: 'John Doe',
      role: 'Seller' as const,
      time: '3:42 PM',
      message: "Hi! I'm ready to send 500 EUR via Wise. Please confirm your XAF wallet is ready.",
    },
    {
      sender: 'Marie Kamga',
      role: 'Buyer' as const,
      time: '3:43 PM',
      message: "Yes, I've deposited 328,500 XAF. It's locked in escrow now. Ready when you are!",
    },
    {
      sender: 'John Doe',
      role: 'Seller' as const,
      time: '3:45 PM',
      message: 'Perfect. Sending now via Wise to your account ending in 4892.',
    },
    {
      sender: 'John Doe',
      role: 'Seller' as const,
      time: '3:45 PM',
      isSystem: true,
      systemType: 'trade-started' as const,
    },
    {
      sender: 'Marie Kamga',
      role: 'Buyer' as const,
      time: '3:58 PM',
      message: 'Payment sent! Transaction ID: WS-84729361. Please confirm receipt.',
    },
    {
      sender: 'Marie Kamga',
      role: 'Buyer' as const,
      time: '3:58 PM',
      isSystem: true,
      systemType: 'payment-sent' as const,
    },
    {
      sender: 'John Doe',
      role: 'Seller' as const,
      time: '4:02 PM',
      message: 'Checking now...',
    },
    {
      sender: 'John Doe',
      role: 'Seller' as const,
      time: '4:04 PM',
      message: 'I can see the payment is processing but not yet in my account. Should arrive in next few minutes according to Wise.',
    },
    {
      sender: 'Marie Kamga',
      role: 'Buyer' as const,
      time: '4:06 PM',
      message: 'No problem, Wise is usually fast. Let me know when it arrives!',
    },
  ] as ChatMessage[],
}

export default function ConversationDetailPage() {
  const router = useRouter()
  const params = useParams()
  const conversationId = params.id as string

  const handleBack = () => {
    router.push('/conversations')
  }

  const handleExport = () => {
    console.log('Export chat for:', conversationId)
  }

  const handleSendAdminMessage = (message: string) => {
    console.log('Send admin message:', message, 'to trade:', conversationId)
  }

  const handleReleaseEscrow = () => {
    console.log('Release escrow to buyer for:', conversationId)
  }

  const handleRefundSeller = () => {
    console.log('Refund seller for:', conversationId)
  }

  const handleCancelTrade = () => {
    console.log('Cancel trade:', conversationId)
  }

  const handleOpenDispute = () => {
    router.push(`/disputes/new?trade=${conversationId}`)
  }

  const handleFlagConversation = (flags: string[]) => {
    console.log('Flag conversation:', flags, 'for trade:', conversationId)
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex gap-6">
        {/* Main Chat Area */}
        <div className="flex-1">
          <ChatRoom
            tradeId={mockChatData.tradeId}
            currencyPair={mockChatData.currencyPair}
            amount={mockChatData.amount}
            amountXAF={mockChatData.amountXAF}
            seller={mockChatData.seller}
            buyer={mockChatData.buyer}
            messages={mockChatData.messages}
            tradeStartedAt={mockChatData.tradeStartedAt}
            onSendAdminMessage={handleSendAdminMessage}
          />
        </div>

        {/* Sidebar */}
        <div className="w-80">
          <ChatSidebar
            tradeId={mockChatData.tradeId}
            status={mockChatData.status}
            statusLabel={mockChatData.statusLabel}
            timeRemaining={mockChatData.timeRemaining}
            amount={mockChatData.amount}
            xafLocked={mockChatData.amountXAF}
            rate={mockChatData.rate}
            method={mockChatData.method}
            onBack={handleBack}
            onExport={handleExport}
            onReleaseEscrow={handleReleaseEscrow}
            onRefundSeller={handleRefundSeller}
            onCancelTrade={handleCancelTrade}
            onOpenDispute={handleOpenDispute}
            onFlagConversation={handleFlagConversation}
          />
        </div>
      </div>
    </div>
  )
}

