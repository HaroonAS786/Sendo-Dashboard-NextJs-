'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import useSWR from 'swr'
import OfferInfoCard from '@/components/offers/OfferInfoCard'
import ExchangeRateCard from '@/components/offers/ExchangeRateCard'
import PaymentMethodsCard from '@/components/offers/PaymentMethodsCard'
import OfferTermsCard from '@/components/offers/OfferTermsCard'
import OfferTradesTable, { type OfferTrade } from '@/components/offers/OfferTradesTable'
import OfferOwnerCard from '@/components/offers/OfferOwnerCard'
import OfferPerformanceCard from '@/components/offers/OfferPerformanceCard'
import RiskAssessmentCard from '@/components/offers/RiskAssessmentCard'
import AdminActionsCard from '@/components/offers/AdminActionsCard'
import PauseOfferModal from '@/components/ui/pause-offer-modal'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import EditOfferModal from '@/components/ui/edit-offer-modal'
import FlagOfferModal from '@/components/ui/flag-offer-modal'
import BanOfferUserModal from '@/components/ui/ban-offer-user-modal'
import { offerDetailFetcher, pauseOffer, deleteOffer, updateOffer, flagOffer, banOfferUser } from '@/api/offers'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'
import { getOfferDisplayContext, relabelAmountCurrency } from '@/lib/offer-display'

export default function OfferDetailPage() {
  const router = useRouter()
  const params = useParams()
  const offerId = params.id as string

  // Fetch offer details using SWR
  const { data, isLoading, error, mutate } = useSWR(
    offerId ? `/admin/offers/${offerId}` : null,
    offerDetailFetcher,
    swrConfig
  )

  const [pauseModalOpen, setPauseModalOpen] = useState(false)
  const [isPausing, setIsPausing] = useState(false)
  const [removeModalOpen, setRemoveModalOpen] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [flagModalOpen, setFlagModalOpen] = useState(false)
  const [isFlagging, setIsFlagging] = useState(false)
  const [banUserModalOpen, setBanUserModalOpen] = useState(false)
  const [isBanningUser, setIsBanningUser] = useState(false)

  // Helper functions
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const formatShortDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatTime = (dateString: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const getInitials = (name: string) => {
    if (!name || !name.trim()) return 'â€”'
    return name
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const parsePaymentMethod = (methodString: string) => {
    const match = methodString.match(/^(\w+)\s*\((.+)\)$/)
    if (match) {
      return { name: match[1], processingTime: match[2] }
    }
    return { name: methodString, processingTime: undefined }
  }

  const getDeviationType = (deviation: string): 'positive' | 'negative' | 'neutral' => {
    if (deviation === 'N/A') return 'neutral'
    if (deviation.startsWith('+')) return 'positive'
    if (deviation.startsWith('-')) return 'negative'
    return 'neutral'
  }

  const getRiskLevel = (riskLevel: string): 'low' | 'medium' | 'high' => {
    const lower = riskLevel.toLowerCase()
    if (lower.includes('low')) return 'low'
    if (lower.includes('medium')) return 'medium'
    return 'high'
  }

  const getDeviationStatus = (label: string): 'normal' | 'high' | 'extreme' => {
    const lower = label.toLowerCase()
    if (lower === 'high') return 'high'
    if (lower === 'extreme') return 'extreme'
    return 'normal'
  }

  const getStatus = (status: string): 'active' | 'reserved' | 'flagged' => {
    const lower = status.toLowerCase()
    if (lower === 'active') return 'active'
    if (lower === 'reserved' || lower === 'paused') return 'reserved'
    return 'flagged'
  }

  const getTradeStatus = (status: string): 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit' => {
    const lower = status.toLowerCase()
    if (lower.includes('active')) return 'active'
    if (lower.includes('completed') || lower.includes('complete')) return 'completed'
    if (lower.includes('disputed')) return 'disputed'
    if (lower.includes('paid')) return 'buyer-paid'
    return 'pending-deposit'
  }

  const getKycStatus = (status: string): 'verified' | 'pending' | 'rejected' => {
    const lower = status.toLowerCase()
    if (lower === 'verified' || lower === 'approved') return 'verified'
    if (lower === 'rejected' || lower === 'declined') return 'rejected'
    return 'pending'
  }



  if (isLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading offer details...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load offer details</h2>
          <p className="text-gray-600 mb-4">{error instanceof Error ? error.message : 'Offer not found'}</p>
          <button
            onClick={() => router.push('/offers')}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium"
          >
            Back to Offers
          </button>
        </div>
      </div>
    )
  }

  // Map API data to component props
  const offerDisplay = getOfferDisplayContext(data.offer_info.currency_pair, data.offer_info.type)
  const mappedOfferData = {
    id: data.offer_id,
    rawType: offerDisplay.rawAction,
    typeAction: offerDisplay.displayAction,
    typeCurrency: offerDisplay.tradeCurrency,
    pair: data.offer_info.currency_pair,
    status: getStatus(data.offer_info.status),
    statusLabel: data.offer_info.status,
    liquidityCurrency: offerDisplay.liquidityCurrency,
    tradeLimitCurrency: offerDisplay.tradeLimitCurrency,
    originalAmount: relabelAmountCurrency(data.offer_info.original_amount, offerDisplay.liquidityCurrency),
    tradedAmount: relabelAmountCurrency(data.offer_info.traded_amount, offerDisplay.liquidityCurrency),
    tradedPercentage: data.offer_info.traded_percentage,
    remainingAmount: relabelAmountCurrency(data.offer_info.remaining_amount, offerDisplay.liquidityCurrency),
    remainingPercentage: data.offer_info.remaining_percentage,
    minTradeAmount: relabelAmountCurrency(data.offer_info.min_trade_amount, offerDisplay.tradeLimitCurrency),
    maxTradeAmount: relabelAmountCurrency(data.offer_info.max_trade_amount, offerDisplay.tradeLimitCurrency),
    created: formatDate(data.offer_info.created),
    lastUpdated: formatDate(data.offer_info.last_updated),
    owner: {
      name: data.created_by,
      email: data.offer_owner.email,
      created: formatShortDate(data.offer_owner.joined),
    },
    rate: {
      value: data.exchange_rate.rate,
      perUnit: data.exchange_rate.per_unit,
      deviation: data.risk_assessment.rate_deviation,
      deviationType: getDeviationType(data.risk_assessment.rate_deviation),
      marketRate: data.exchange_rate.market_comparison?.current_market_rate || 'N/A',
      offerRate:
        data.exchange_rate.market_comparison?.this_offer_rate ||
        `${data.exchange_rate.rate} ${data.exchange_rate.per_unit}`,
    },
    paymentMethods: data.payment_methods.map(parsePaymentMethod),
    terms: data.terms_and_notes,
    ownerDetails: {
      name: data.offer_owner.name,
      initials: getInitials(data.offer_owner.name),
      email: data.offer_owner.email,
      userId: data.offer_owner.user_id,
      kycStatus: getKycStatus(data.offer_owner.kyc_status),
      totalTrades: data.offer_owner.total_trades,
      successRate: data.offer_owner.success_rate,
      rating: data.offer_owner.rating,
      reviews: data.offer_owner.rating_count,
      joined: formatShortDate(data.offer_owner.joined),
    },
    performance: {
      totalViews: data.performance.total_views,
      tradesStarted: data.performance.trades_started,
      conversionRate: data.performance.conversion_rate,
      avgTradeSize: data.performance.avg_trade_size,
      totalVolume: data.performance.total_volume,
    },
    risk: {
      level: getRiskLevel(data.risk_assessment.risk_level),
      message: data.risk_assessment.flags_detected ? 'Flags detected' : 'No flags detected',
      rateDeviation: data.risk_assessment.rate_deviation,
      deviationStatus: getDeviationStatus(data.risk_assessment.rate_deviation_label),
      userHistory: data.risk_assessment.user_history,
      disputes: data.risk_assessment.disputes_count,
    },
    stats: {
      totalTrades: data.total_trades,
      activeTrades: data.active_trades,
      remainingAmount: relabelAmountCurrency(data.remaining_amount, offerDisplay.liquidityCurrency),
    },
    trades: data.trades.map((trade) => ({
      id: trade.trade_id,
      user: {
        name: trade.trader.name,
        initials: getInitials(trade.trader.name),
        verified: false, // Not provided in API
      },
      amount: trade.amount,
      status: getTradeStatus(trade.status),
      statusLabel: trade.status.replace(/_/g, ' '),
      started: formatTime(trade.started),
    })) as OfferTrade[],
  }

  const handleBack = () => {
    router.push('/offers')
  }

  const handlePause = () => {
    setPauseModalOpen(true)
  }

  const handlePauseSubmit = async (pauseData: { paused: boolean; reason?: string }) => {
    if (!offerId) return

    setIsPausing(true)
    try {
      await pauseOffer(offerId, pauseData)
      
      toast.success(
        pauseData.paused ? 'Offer paused successfully' : 'Offer unpaused successfully',
        {
          description: pauseData.paused
            ? 'The offer has been paused and is no longer active.'
            : 'The offer has been unpaused and is now active.',
        }
      )
      
      // Refresh offer data
      mutate()
      
      // Close modal
      setPauseModalOpen(false)
    } catch (error: any) {
      toast.error(
        pauseData.paused ? 'Failed to pause offer' : 'Failed to unpause offer',
        {
          description: error?.response?.data?.message || 'An error occurred while updating the offer status.',
        }
      )
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsPausing(false)
  }
  }

  // Check if offer is paused
  const isPaused = data?.offer_info?.status?.toUpperCase() === 'PAUSED'

  const handleRemove = () => {
    setRemoveModalOpen(true)
  }

  const handleRemoveConfirm = async () => {
    if (!offerId) return

    setIsRemoving(true)
    try {
      await deleteOffer(offerId)
      
      toast.success('Offer removed successfully', {
        description: 'The offer has been permanently deleted.',
      })
      
      // Navigate back to offers list after successful deletion
      router.push('/offers')
    } catch (error: any) {
      toast.error('Failed to remove offer', {
        description: error?.response?.data?.message || 'An error occurred while removing the offer.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsRemoving(false)
    }
  }

  const handleViewProfile = () => {
    router.push(`/users/${mappedOfferData.ownerDetails.userId}`)
  }

  const handleViewTrade = (tradeId: string) => {
    router.push(`/transactions/${tradeId}`)
  }

  const handleEdit = () => {
    setEditModalOpen(true)
  }

  const handleEditSubmit = async (updateData: {
    exchange_rate?: number
    available_amount?: number
    min_trade_amount?: number
    max_trade_amount?: number
    trade_instructions?: string
    auto_reply?: boolean
    online_status?: boolean
  }) => {
    if (!offerId) return

    setIsUpdating(true)
    try {
      await updateOffer(offerId, updateData)
      
      toast.success('Offer updated successfully', {
        description: 'The offer details have been updated.',
      })
      
      // Refresh offer data
      mutate()
      
      // Close modal
      setEditModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to update offer', {
        description: error?.response?.data?.message || 'An error occurred while updating the offer.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsUpdating(false)
    }
  }

  const handleFlag = () => {
    setFlagModalOpen(true)
  }

  const handleFlagSubmit = async (flagData: { reason?: string; severity: 'LOW' | 'HIGH' }) => {
    if (!offerId) return

    setIsFlagging(true)
    try {
      await flagOffer(offerId, flagData)
      
      toast.success('Offer flagged successfully', {
        description: `The offer has been flagged for review with ${flagData.severity} severity.`,
      })
      
      // Refresh offer data
      mutate()
      
      // Close modal
      setFlagModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to flag offer', {
        description: error?.response?.data?.message || 'An error occurred while flagging the offer.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsFlagging(false)
    }
  }

  const handleBan = () => {
    setBanUserModalOpen(true)
  }

  const handleBanUserSubmit = async (banData: { reason: string; duration_days?: number }) => {
    if (!offerId) return

    setIsBanningUser(true)
    try {
      await banOfferUser(offerId, banData)
      
      const durationText = banData.duration_days === undefined || banData.duration_days === 0
        ? 'permanently'
        : `for ${banData.duration_days} day(s)`
      
      toast.success('User banned successfully', {
        description: `The user has been banned from creating offers ${durationText}.`,
      })
      
      // Refresh offer data
      mutate()
      
      // Close modal
      setBanUserModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to ban user', {
        description: error?.response?.data?.message || 'An error occurred while banning the user.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsBanningUser(false)
    }
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Offer Details #{mappedOfferData.id}</h1>
            <p className="text-sm text-gray-600">
              Created by {mappedOfferData.owner.name} â€¢ Posted: {mappedOfferData.created}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleBack}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-300 transition-colors"
            >
              â† Back to Offers
            </button>
            {isPaused ? (
              <button
                onClick={handlePause}
                className="px-4 py-2 bg-green-500 text-white rounded-md text-sm font-medium hover:bg-green-600 transition-colors"
              >
                Unpause Offer
              </button>
            ) : (
            <button
              onClick={handlePause}
              className="px-4 py-2 bg-yellow-500 text-white rounded-md text-sm font-medium hover:bg-yellow-600 transition-colors"
            >
              Pause Offer
            </button>
            )}
            <button
              onClick={handleRemove}
              className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Remove Offer
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{mappedOfferData.stats.totalTrades}</p>
            <p className="text-sm text-gray-600 mt-1">TOTAL TRADES</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{mappedOfferData.stats.activeTrades}</p>
            <p className="text-sm text-gray-600 mt-1">ACTIVE TRADES</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{mappedOfferData.stats.remainingAmount}</p>
            <p className="text-sm text-gray-600 mt-1">REMAINING LIQUIDITY</p>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main Content Area */}
        <div className="flex-1 space-y-6">
          <OfferInfoCard offer={mappedOfferData} />
          <ExchangeRateCard
            rate={mappedOfferData.rate.value}
            perUnit={mappedOfferData.rate.perUnit}
            deviation={mappedOfferData.rate.deviation}
            deviationType={mappedOfferData.rate.deviationType}
            marketRate={mappedOfferData.rate.marketRate}
            offerRate={mappedOfferData.rate.offerRate}
          />
          <PaymentMethodsCard methods={mappedOfferData.paymentMethods} />
          <OfferTermsCard terms={mappedOfferData.terms} />
          <OfferTradesTable
            trades={mappedOfferData.trades}
            tradeType={mappedOfferData.rawType}
            onViewTrade={handleViewTrade}
          />
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-6">
          <OfferOwnerCard owner={mappedOfferData.ownerDetails} onViewProfile={handleViewProfile} />
          <OfferPerformanceCard performance={mappedOfferData.performance} />
          <RiskAssessmentCard risk={mappedOfferData.risk} />
          <AdminActionsCard
            onEdit={handleEdit}
            onPause={handlePause}
            onFlag={handleFlag}
            onRemove={handleRemove}
            onBan={handleBan}
            isPaused={isPaused}
          />
        </div>
      </div>

      {/* Pause Offer Modal */}
      <PauseOfferModal
        isOpen={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        onSubmit={handlePauseSubmit}
        isLoading={isPausing}
        isPaused={isPaused}
      />

      {/* Remove Offer Confirmation Modal */}
      <ConfirmationModal
        isOpen={removeModalOpen}
        onClose={() => setRemoveModalOpen(false)}
        onConfirm={handleRemoveConfirm}
        title="Remove Offer"
        description="Are you sure you want to permanently remove this offer? This action cannot be undone."
        confirmText="Remove Offer"
        cancelText="Cancel"
        variant="destructive"
        isLoading={isRemoving}
      />

      {/* Edit Offer Modal */}
      <EditOfferModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleEditSubmit}
        isLoading={isUpdating}
        exchangeRateLabel={`Exchange Rate (${offerDisplay.toCurrency} per 1 ${offerDisplay.fromCurrency})`}
        availableAmountLabel={`Available Amount (${offerDisplay.liquidityCurrency})`}
        minTradeAmountLabel={`Minimum Trade Amount (${offerDisplay.tradeLimitCurrency})`}
        maxTradeAmountLabel={`Maximum Trade Amount (${offerDisplay.tradeLimitCurrency})`}
      />

      {/* Flag Offer Modal */}
      <FlagOfferModal
        isOpen={flagModalOpen}
        onClose={() => setFlagModalOpen(false)}
        onSubmit={handleFlagSubmit}
        isLoading={isFlagging}
      />

      {/* Ban User Modal */}
      <BanOfferUserModal
        isOpen={banUserModalOpen}
        onClose={() => setBanUserModalOpen(false)}
        onSubmit={handleBanUserSubmit}
        isLoading={isBanningUser}
      />
    </div>
  )
}
