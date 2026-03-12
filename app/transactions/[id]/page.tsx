'use client'

import React, { useMemo, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import useSWR from 'swr'
import TransactionInfo from '@/components/transactions/TransactionInfo'
import Participants from '@/components/transactions/Participants'
import TransactionTimeline from '@/components/transactions/TransactionTimeline'
import TransactionActionModal from '@/components/ui/transaction-action-modal'
import {
  transactionDetailFetcher,
  transactionTimelineFetcher,
  releaseEscrow,
  cancelTrade,
  freezeFunds,
  type TransactionDetail,
  type TransactionTimelineResponse,
} from '@/src/api/transactions'
import { swrConfig } from '@/lib/swr-config'
import { format } from 'date-fns'
import { toast } from 'sonner'

// Helper function to get initials from name
const getInitials = (name: string | null | undefined): string => {
  if (!name) return 'U'
  const parts = name.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

// Helper function to map backend status to frontend status
const mapStatus = (status: string | null | undefined): { status: 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit'; label: string } => {
  if (!status) return { status: 'active', label: 'Unknown' }
  
  const statusMap: Record<string, { status: 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit'; label: string }> = {
    IN_PROGRESS: { status: 'active', label: 'In Progress' },
    PROCESSING: { status: 'active', label: 'Processing' },
    PENDING: { status: 'pending-deposit', label: 'Pending' },
    COMPLETED: { status: 'completed', label: 'Completed' },
    FAILED: { status: 'disputed', label: 'Failed' },
    CANCELLED: { status: 'disputed', label: 'Cancelled' },
    REVIEW: { status: 'pending-deposit', label: 'Under Review' },
    SELLER_CONFIRMS: { status: 'buyer-paid', label: 'Seller Confirms' },
  }
  return statusMap[status] || { status: 'active', label: status }
}

// Helper function to format currency amount
const formatCurrency = (amount: string | null | undefined, currency: string | null | undefined): string => {
  if (!amount || !currency || currency === 'N/A') return 'N/A'

  const numAmount = parseFloat(amount)
  if (Number.isNaN(numAmount)) return 'N/A'

  const formatted = numAmount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  return `${formatted} ${currency}`
}

const parseAmount = (amount: string | null | undefined): number | null => {
  if (!amount) return null
  const parsed = parseFloat(amount)
  return Number.isFinite(parsed) ? parsed : null
}

const getForeignCurrency = (fromCurrency: string | null | undefined, toCurrency: string | null | undefined): string => {
  if (fromCurrency === 'XAF' && toCurrency && toCurrency !== 'XAF') return toCurrency
  if (toCurrency === 'XAF' && fromCurrency && fromCurrency !== 'XAF') return fromCurrency
  return fromCurrency || toCurrency || 'N/A'
}

const normalizeRateToXafPerForeign = (rate: string | null | undefined): number | null => {
  const parsed = parseAmount(rate)
  if (parsed === null || parsed <= 0) return null
  return parsed > 1 ? parsed : 1 / parsed
}

// Helper function to format date
const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return format(date, 'MMM d, yyyy \'at\' h:mm a')
  } catch {
    return dateString
  }
}

// Helper function to format timeline date
const formatTimelineDate = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return format(date, 'MMM d, h:mm a')
  } catch {
    return dateString
  }
}

// Helper function to map timeline status
const mapTimelineStatus = (status: string | null | undefined): 'completed' | 'in-progress' | 'pending' => {
  if (!status) return 'pending'
  
  const statusMap: Record<string, 'completed' | 'in-progress' | 'pending'> = {
    COMPLETED: 'completed',
    PROCESSING: 'in-progress',
    IN_PROGRESS: 'in-progress',
    PENDING: 'pending',
    FAILED: 'completed',
    CANCELLED: 'completed',
  }
  return statusMap[status] || 'pending'
}

export default function TransactionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const transactionId = params.id as string

  // Modal states
  const [releaseEscrowModalOpen, setReleaseEscrowModalOpen] = useState(false)
  const [cancelTradeModalOpen, setCancelTradeModalOpen] = useState(false)
  const [freezeFundsModalOpen, setFreezeFundsModalOpen] = useState(false)
  const [isReleasingEscrow, setIsReleasingEscrow] = useState(false)
  const [isCancelingTrade, setIsCancelingTrade] = useState(false)
  const [isFreezingFunds, setIsFreezingFunds] = useState(false)

  // Fetch transaction details
  const {
    data: transactionDetail,
    error: detailError,
    isLoading: detailLoading, mutate: mutateTransactionDetail
  } = useSWR(
    transactionId ? `/admin/transactions/${transactionId}` : null,
    transactionDetailFetcher,
    swrConfig
  )

  // Fetch timeline
  const {
    data: timelineData,
    error: timelineError,
    isLoading: timelineLoading,
  } = useSWR(
    transactionId ? `/admin/transactions/${transactionId}/timeline` : null,
    transactionTimelineFetcher,
    swrConfig
  )

  // Map transaction detail to component format
  const mappedTransaction = useMemo(() => {
    if (!transactionDetail) return null

    const statusMapping = mapStatus(transactionDetail.status)
    const tradeInfo = transactionDetail.trade_info

    const fromCurrency = tradeInfo?.from_currency || null
    const toCurrency = tradeInfo?.to_currency || transactionDetail.currency || null
    const foreignCurrencyLabel = getForeignCurrency(fromCurrency, toCurrency)
    const currencyPair = transactionDetail.currency_pair ||
      (fromCurrency && toCurrency ? `${fromCurrency}/${toCurrency}` : transactionDetail.currency || 'N/A')

    const rawForeignAmount = tradeInfo?.requested_amount || transactionDetail.amount_requested || null
    const rawXafAmount = tradeInfo?.paid_amount || transactionDetail.amount_paid || transactionDetail.amount_requested || null
    const normalizedRate = normalizeRateToXafPerForeign(tradeInfo?.exchange_rate)
    const derivedRate = (() => {
      const foreignAmount = parseAmount(rawForeignAmount)
      const xafAmount = parseAmount(rawXafAmount)
      if (foreignAmount === null || xafAmount === null || foreignAmount <= 0) return null
      return xafAmount / foreignAmount
    })()
    const displayRate = normalizedRate ?? derivedRate
    const exchangeRate = displayRate !== null && foreignCurrencyLabel !== 'N/A'
      ? `${displayRate.toFixed(2)} XAF per 1 ${foreignCurrencyLabel}`
      : 'N/A'

    const escrowAmount = transactionDetail.escrow_amount
    const escrowStatusText = transactionDetail.escrow_status
    let escrowDisplay = 'N/A'
    if (escrowAmount) {
      const statusLabel = escrowStatusText === 'ONGOING' ? 'Locked' : 'Released'
      escrowDisplay = `${statusLabel} (${formatCurrency(escrowAmount, 'XAF')})`
    }

    const deadline = transactionDetail.expires_at
      ? new Date(transactionDetail.expires_at)
      : new Date(new Date(transactionDetail.created_at).getTime() + 24 * 60 * 60 * 1000)

    let timer = '24h window'
    if (statusMapping.status === 'completed') {
      timer = 'Completed'
    } else if (!Number.isNaN(deadline.getTime())) {
      const diff = deadline.getTime() - Date.now()
      if (diff <= 0) {
        timer = 'Expired'
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        timer = `${hours}h ${minutes}m remaining`
      }
    }

    return {
      id: transactionDetail.reference || transactionDetail.id,
      status: statusMapping.status,
      statusLabel: statusMapping.label,
      currencyPair,
      exchangeRate,
      fromCurrency: foreignCurrencyLabel,
      toCurrency: 'XAF',
      amountFrom: formatCurrency(rawForeignAmount, foreignCurrencyLabel),
      amountTo: formatCurrency(rawXafAmount, 'XAF'),
      escrowStatus: escrowDisplay,
      paymentMethod: transactionDetail.payment_method || 'N/A',
      timer,
      created: formatDate(transactionDetail.created_at),
    }
  }, [transactionDetail])

  // Map participants
  const mappedParticipants = useMemo(() => {
    if (!transactionDetail?.participants) return null

    const seller = transactionDetail.participants.seller || transactionDetail.user
    const buyer = transactionDetail.participants.buyer

    if (!seller) return null

    // Extract payment details from buyer's payment_method if available
    const getPaymentDetails = (paymentMethod: Record<string, any> | null | undefined) => {
      if (!paymentMethod || typeof paymentMethod !== 'object') {
        return {
          type: 'N/A',
          account: 'N/A',
          iban: 'N/A',
        }
      }

      const details =
        paymentMethod.details && typeof paymentMethod.details === 'object'
          ? paymentMethod.details
          : paymentMethod

      const type = paymentMethod.type || paymentMethod.method || details.type || 'N/A'
      const account =
        details.account ||
        details.email ||
        details.account_name ||
        details.account_number ||
        paymentMethod.account ||
        'N/A'
      const iban = details.iban || details.account_iban || paymentMethod.iban || 'N/A'

      return { type, account, iban }
    }

    return {
      seller: {
        name: seller.name || 'Unknown',
        initials: getInitials(seller.name),
        verified: false, // API doesn't provide verification status
        email: seller.email || 'N/A',
        paymentDetails: {
          type: 'N/A',
          account: 'N/A',
          iban: 'N/A',
        },
      },
      buyer: buyer ? {
        name: buyer.name || 'Unknown',
        initials: getInitials(buyer.name),
        verified: false,
        email: buyer.email || 'N/A',
        paymentDetails: getPaymentDetails(buyer.payment_method),
      } : {
        name: 'Unknown',
        initials: 'U',
        verified: false,
        email: 'N/A',
        paymentDetails: {
          type: 'N/A',
          account: 'N/A',
          iban: 'N/A',
        },
      },
    }
  }, [transactionDetail])

  // Map timeline
  const mappedTimeline = useMemo(() => {
    if (!timelineData?.timeline) return []

    return timelineData.timeline.map((event) => ({
      time: formatTimelineDate(event.timestamp),
      event: event.event || 'Unknown Event',
      description: event.description || 'No description',
      status: mapTimelineStatus(event.status),
    }))
  }, [timelineData])

  const handleBack = () => {
    router.push('/transactions')
  }

  const handleExport = () => {
    toast.info('Export functionality coming soon')
  }

  const handleOpenChat = () => {
    // Navigate to chat using exchange_request_id if available
    const exchangeRequestId = transactionDetail?.trade_info?.exchange_request_id
    if (exchangeRequestId) {
      router.push(`/conversations/${exchangeRequestId}`)
    } else {
      toast.error('Chat not available for this transaction')
    }
  }

  const handleReleaseEscrow = () => {
    setReleaseEscrowModalOpen(true)
  }

  const handleCancelTrade = () => {
    setCancelTradeModalOpen(true)
  }

  const handleFreezeFunds = () => {
    setFreezeFundsModalOpen(true)
  }

  const handleReleaseEscrowSubmit = async (data: { reason: string; notes: string }) => {
    if (!transactionId) {
      toast.error('Transaction ID is missing')
      return
    }

    setIsReleasingEscrow(true)
    try {
      await releaseEscrow(transactionId, data)
      toast.success('Escrow released successfully')
      setReleaseEscrowModalOpen(false)
      // Optionally refresh the transaction data
      mutateTransactionDetail()
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to release escrow'
      toast.error(errorMessage)
      // Error handled by toast above
    } finally {
      setIsReleasingEscrow(false)
    }
  }

  const handleCancelTradeSubmit = async (data: { reason: string; notes: string }) => {
    if (!transactionId) {
      toast.error('Transaction ID is missing')
      return
    }

    setIsCancelingTrade(true)
    try {
      await cancelTrade(transactionId, data)
      toast.success('Trade cancelled successfully')
      setCancelTradeModalOpen(false)
      // Optionally refresh the transaction data
      mutateTransactionDetail()
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to cancel trade'
      toast.error(errorMessage)
      // Error handled by toast above
    } finally {
      setIsCancelingTrade(false)
    }
  }

  const handleFreezeFundsSubmit = async (data: { reason: string; notes: string }) => {
    if (!transactionId) {
      toast.error('Transaction ID is missing')
      return
    }

    setIsFreezingFunds(true)
    try {
      await freezeFunds(transactionId, data)
      toast.success('Funds frozen successfully')
      setFreezeFundsModalOpen(false)
      // Optionally refresh the transaction data
      mutateTransactionDetail()
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to freeze funds'
      toast.error(errorMessage)
      // Error handled by toast above
    } finally {
      setIsFreezingFunds(false)
    }
  }

  // Loading state
  if (detailLoading || timelineLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Loading transaction details...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (detailError || timelineError) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading transaction details. Please try again.</p>
          <button
            onClick={handleBack}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium"
          >
              {'<- Back to Transactions'}
            </button>
        </div>
      </div>
    )
  }

  // No data state
  if (!mappedTransaction) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">Transaction not found.</p>
          <button
            onClick={handleBack}
            className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded-md text-sm font-medium"
          >
              {'<- Back to Transactions'}
            </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <span className="text-sm text-gray-600">#{mappedTransaction.id}</span>
            <h1 className="text-2xl font-bold text-gray-900">Transaction Details</h1>
          </div>
          <div className="flex gap-3">
          <button
              onClick={handleBack}
              className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-medium"
            >
              {'<- Back to Transactions'}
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
          <TransactionInfo transaction={mappedTransaction} />
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-6">
          <Participants
            seller={mappedParticipants?.seller}
            buyer={mappedParticipants?.buyer}
            fromCurrency={mappedTransaction?.fromCurrency}
          />
          <TransactionTimeline
            timeline={mappedTimeline}
            onReleaseEscrow={handleReleaseEscrow}
            onCancelTrade={handleCancelTrade}
            onFreezeFunds={handleFreezeFunds}
          />
        </div>
      </div>

      {/* Transaction Action Modals */}
      <TransactionActionModal
        isOpen={releaseEscrowModalOpen}
        onClose={() => setReleaseEscrowModalOpen(false)}
        onSubmit={handleReleaseEscrowSubmit}
        title="Release Escrow"
        description="Are you sure you want to release the escrow funds? This action cannot be undone."
        confirmText="Release Escrow"
        variant="default"
        isLoading={isReleasingEscrow}
      />

      <TransactionActionModal
        isOpen={cancelTradeModalOpen}
        onClose={() => setCancelTradeModalOpen(false)}
        onSubmit={handleCancelTradeSubmit}
        title="Cancel Trade"
        description="Are you sure you want to cancel this trade? This action cannot be undone."
        confirmText="Cancel Trade"
        variant="destructive"
        isLoading={isCancelingTrade}
      />

      <TransactionActionModal
        isOpen={freezeFundsModalOpen}
        onClose={() => setFreezeFundsModalOpen(false)}
        onSubmit={handleFreezeFundsSubmit}
        title="Freeze Funds"
        description="Are you sure you want to freeze the funds for this transaction? This action requires a valid reason."
        confirmText="Freeze Funds"
        variant="default"
        isLoading={isFreezingFunds}
      />
    </div>
  )
}
