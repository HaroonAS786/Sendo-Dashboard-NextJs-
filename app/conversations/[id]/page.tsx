'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import useSWR from 'swr'
import ChatRoom, { type ChatMessage } from '@/components/conversations/ChatRoom'
import ChatSidebar from '@/components/conversations/ChatSidebar'
import FlagConversationModal from '@/components/ui/flag-conversation-modal'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import { conversationDetailFetcher, flagConversation, openDispute, cancelTrade, refundSeller, releaseEscrow, sendAdminMessage } from '@/api/conversations'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

export default function ConversationDetailPage() {
  const router = useRouter()
  const params = useParams()
  const conversationId = params.id as string

  const [isExporting, setIsExporting] = useState(false)
  const [flagModalOpen, setFlagModalOpen] = useState(false)
  const [selectedFlags, setSelectedFlags] = useState<string[]>([])
  const [isFlagging, setIsFlagging] = useState(false)
  const [openDisputeModalOpen, setOpenDisputeModalOpen] = useState(false)
  const [isOpeningDispute, setIsOpeningDispute] = useState(false)
  const [cancelTradeModalOpen, setCancelTradeModalOpen] = useState(false)
  const [isCancelingTrade, setIsCancelingTrade] = useState(false)
  const [refundSellerModalOpen, setRefundSellerModalOpen] = useState(false)
  const [isRefundingSeller, setIsRefundingSeller] = useState(false)
  const [releaseEscrowModalOpen, setReleaseEscrowModalOpen] = useState(false)
  const [isReleasingEscrow, setIsReleasingEscrow] = useState(false)

  // Fetch conversation details using SWR
  const { data, isLoading, error, mutate } = useSWR(
    conversationId ? `/admin/conversations/${conversationId}` : null,
    conversationDetailFetcher,
    swrConfig
  )

  // Helper functions
  const getInitials = (name: string) => {
    if (!name) return '—'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const formatTime = (timestamp: string) => {
    if (!timestamp) return '—'
    const date = new Date(timestamp)
    return date.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const formatDate = (timestamp: string) => {
    if (!timestamp) return '—'
    const date = new Date(timestamp)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const normalizeStatus = (status: string): 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit' => {
    const statusLower = status.toLowerCase()
    if (statusLower.includes('active')) return 'active'
    if (statusLower.includes('paid') || statusLower.includes('buyer paid')) return 'buyer-paid'
    if (statusLower.includes('dispute')) return 'disputed'
    if (statusLower.includes('complete')) return 'completed'
    if (statusLower.includes('pending') || statusLower.includes('deposit')) return 'pending-deposit'
    return 'active'
  }

  const extractCurrencyPair = (amount: string, xafLocked: string): string => {
    // Extract currency from xaf_locked (e.g., "8500 USD" -> "USD") and amount (e.g., "10 XAF" -> "XAF")
    // Format: USD/XAF (from xaf_locked/amount)
    const amountMatch = amount.match(/([A-Z]{3})/)
    const xafMatch = xafLocked.match(/([A-Z]{3})/)
    
    if (amountMatch && xafMatch) {
      // xaf_locked is the base currency, amount is the quote currency
      return `${xafMatch[1]}/${amountMatch[1]}`
    }
    return '—'
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading conversation...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !data) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load conversation</h2>
          <p className="text-gray-600 mb-4">{error instanceof Error ? error.message : 'Conversation not found'}</p>
          <button
            onClick={() => router.push('/conversations')}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Back to Conversations
          </button>
        </div>
      </div>
    )
  }

  // Map API data to component format
  const tradeId = data.trade_details.trade_id.replace('#', '')
  const seller = data.participants.seller
  const buyer = data.participants.buyer
  const currencyPair = extractCurrencyPair(data.trade_details.amount, data.trade_details.xaf_locked)
  
  // Map messages
  const mappedMessages: ChatMessage[] = data.messages.map((msg) => {
    // Determine role based on sender_id
    const isSeller = msg.sender_id === seller.id
    const role: 'Seller' | 'Buyer' = isSeller ? 'Seller' : 'Buyer'
    
    return {
      sender: msg.sender_name,
      role,
      time: formatTime(msg.timestamp),
      message: msg.message,
      isSystem: msg.is_system_message,
      systemType: msg.is_system_message ? 'trade-started' as const : undefined,
    }
  })

  // Get the first message timestamp for trade started time
  const tradeStartedAt = data.messages.length > 0 
    ? formatTime(data.messages[0].timestamp)
    : '—'

  const status = normalizeStatus(data.trade_details.status)
  const statusLabel = data.trade_details.status

  const handleBack = () => {
    router.push('/conversations')
  }

  const handleExport = async () => {
    if (!data?.chat_id) return

    setIsExporting(true)
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

      if (!token) {
        console.error('No access token available')
        alert('Authentication required. Please log in again.')
        return
      }

      // Build the export URL
      const exportUrl = `${API_BASE_URL}/admin/conversations/${data.chat_id}/export`

      // Fetch the Excel file
      const response = await fetch(exportUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
      })

      if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`)
      }

      // Get the blob from the response
      const blob = await response.blob()

      // Create a download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url

      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('Content-Disposition')
      let filename = `conversation_${data.chat_id}_export.xlsx`
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '')
        }
      }

      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()

      // Clean up
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting conversation:', error)
      alert('Failed to export conversation. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleSendAdminMessage = async (message: string) => {
    if (!data?.chat_id) return

    try {
      await sendAdminMessage(data.chat_id, { message })
      
      toast.success('Message sent successfully', {
        description: 'Your message has been sent to both parties.',
      })
      
      // Refresh conversation data to show the new message
      mutate()
    } catch (error: any) {
      toast.error('Failed to send message', {
        description:
          error?.response?.data?.message ||
          'An error occurred while sending the message.',
      })
    }
  }

  const handleReleaseEscrow = () => {
    setReleaseEscrowModalOpen(true)
  }

  const handleReleaseEscrowConfirm = async () => {
    if (!data?.chat_id) return

    setIsReleasingEscrow(true)
    try {
      await releaseEscrow(data.chat_id)

      toast.success('Escrow released successfully', {
        description: 'The escrow has been released to the buyer.',
      })

      // Refresh conversation data
      mutate()

      // Close modal
      setReleaseEscrowModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to release escrow', {
        description: error?.response?.data?.message || 'An error occurred while releasing the escrow.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsReleasingEscrow(false)
    }
  }

  const handleRefundSeller = () => {
    setRefundSellerModalOpen(true)
  }

  const handleRefundSellerConfirm = async () => {
    if (!data?.chat_id) return

    setIsRefundingSeller(true)
    try {
      await refundSeller(data.chat_id)

      toast.success('Seller refunded successfully', {
        description: 'The seller has been refunded for this conversation.',
      })

      // Refresh conversation data
      mutate()

      // Close modal
      setRefundSellerModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to refund seller', {
        description: error?.response?.data?.message || 'An error occurred while refunding the seller.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsRefundingSeller(false)
    }
  }

  const handleCancelTrade = () => {
    setCancelTradeModalOpen(true)
  }

  const handleCancelTradeConfirm = async () => {
    if (!data?.chat_id) return

    setIsCancelingTrade(true)
    try {
      await cancelTrade(data.chat_id)

      toast.success('Trade canceled successfully', {
        description: 'The trade has been canceled.',
      })

      // Refresh conversation data
      mutate()

      // Close modal
      setCancelTradeModalOpen(false)

      // Navigate back to conversations list
      router.push('/conversations')
    } catch (error: any) {
      toast.error('Failed to cancel trade', {
        description: error?.response?.data?.message || 'An error occurred while canceling the trade.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsCancelingTrade(false)
    }
  }

  const handleOpenDispute = () => {
    setOpenDisputeModalOpen(true)
  }

  const handleOpenDisputeConfirm = async () => {
    if (!data?.chat_id) return

    setIsOpeningDispute(true)
    try {
      await openDispute(data.chat_id)

      toast.success('Dispute opened successfully', {
        description: 'The dispute has been opened for this conversation.',
      })

      // Refresh conversation data
      mutate()

      // Close modal
      setOpenDisputeModalOpen(false)

      // Navigate to disputes page
      router.push(`/disputes`)
    } catch (error: any) {
      toast.error('Failed to open dispute', {
        description: error?.response?.data?.message || 'An error occurred while opening the dispute.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsOpeningDispute(false)
    }
  }

  // Map display names to backend values
  const mapFlagToBackendValue = (displayName: string): string => {
    const mapping: Record<string, string> = {
      'Suspicious Activity': 'SUSPICIOUS_ACTIVITY',
      'Scam Attempt': 'SCAM_ATTEMPT',
      'Abusive Language': 'ABUSIVE_LANGUAGE',
      'Off-Platform Deal': 'OFF_PLATFORM_DEAL',
    }
    return mapping[displayName] || displayName
  }

  const handleFlagConversation = (flags: string[]) => {
    setSelectedFlags(flags)
    setFlagModalOpen(true)
  }

  const handleFlagSubmit = async (flagData: { reasons: string[]; notes?: string }) => {
    if (!data?.chat_id) return

    setIsFlagging(true)
    try {
      // Map display names to backend values
      const backendReasons = flagData.reasons.map(mapFlagToBackendValue)

      await flagConversation(data.chat_id, {
        reasons: backendReasons,
        notes: flagData.notes,
      })

      toast.success('Conversation flagged successfully', {
        description: 'The conversation has been flagged for review.',
      })

      // Refresh conversation data
      mutate()

      // Close modal and reset
      setFlagModalOpen(false)
      setSelectedFlags([])
    } catch (error: any) {
      toast.error('Failed to flag conversation', {
        description: error?.response?.data?.message || 'An error occurred while flagging the conversation.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsFlagging(false)
    }
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex gap-6">
        {/* Main Chat Area */}
        <div className="flex-1">
          <ChatRoom
            tradeId={tradeId}
            currencyPair={currencyPair}
            amount={data.trade_details.amount}
            amountXAF={data.trade_details.xaf_locked}
            seller={{
              id: seller.id,
              name: seller.name,
              initials: getInitials(seller.name),
              verified: false,
            }}
            buyer={{
              id: buyer.id,
              name: buyer.name,
              initials: getInitials(buyer.name),
              verified: false,
            }}
            messages={mappedMessages}
            tradeStartedAt={tradeStartedAt}
            onSendAdminMessage={handleSendAdminMessage}
          />
        </div>

        {/* Sidebar */}
        <div className="w-80">
          <ChatSidebar
            tradeId={tradeId}
            status={status}
            statusLabel={statusLabel}
            timeRemaining={data.trade_details.time_remaining}
            amount={data.trade_details.amount}
            xafLocked={data.trade_details.xaf_locked}
            rate={data.trade_details.rate}
            method={data.trade_details.method}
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

      {/* Flag Conversation Modal */}
      <FlagConversationModal
        isOpen={flagModalOpen}
        onClose={() => {
          setFlagModalOpen(false)
          setSelectedFlags([])
        }}
        onSubmit={handleFlagSubmit}
        selectedReasons={selectedFlags}
        isLoading={isFlagging}
      />

      {/* Open Dispute Confirmation Modal */}
      <ConfirmationModal
        isOpen={openDisputeModalOpen}
        onClose={() => setOpenDisputeModalOpen(false)}
        onConfirm={handleOpenDisputeConfirm}
        title="Open Dispute"
        description="Are you sure you want to open a dispute for this conversation? This action will create a dispute case that requires review."
        confirmText="Open Dispute"
        cancelText="Cancel"
        variant="default"
        isLoading={isOpeningDispute}
      />

      {/* Cancel Trade Confirmation Modal */}
      <ConfirmationModal
        isOpen={cancelTradeModalOpen}
        onClose={() => setCancelTradeModalOpen(false)}
        onConfirm={handleCancelTradeConfirm}
        title="Cancel Trade"
        description="Are you sure you want to cancel this trade? This action cannot be undone and will terminate the trade between the buyer and seller."
        confirmText="Cancel Trade"
        cancelText="Keep Trade"
        variant="destructive"
        isLoading={isCancelingTrade}
      />

      {/* Refund Seller Confirmation Modal */}
      <ConfirmationModal
        isOpen={refundSellerModalOpen}
        onClose={() => setRefundSellerModalOpen(false)}
        onConfirm={handleRefundSellerConfirm}
        title="Refund Seller"
        description="Are you sure you want to refund the seller? This action will release the locked funds back to the seller."
        confirmText="Refund Seller"
        cancelText="Cancel"
        variant="default"
        isLoading={isRefundingSeller}
      />

      {/* Release Escrow Confirmation Modal */}
      <ConfirmationModal
        isOpen={releaseEscrowModalOpen}
        onClose={() => setReleaseEscrowModalOpen(false)}
        onConfirm={handleReleaseEscrowConfirm}
        title="Release Escrow to Buyer"
        description="Are you sure you want to release the escrow to the buyer? This action will transfer the locked funds to the buyer's account."
        confirmText="Release Escrow"
        cancelText="Cancel"
        variant="default"
        isLoading={isReleasingEscrow}
      />
    </div>
  )
}
