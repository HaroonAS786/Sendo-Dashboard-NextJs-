'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import useSWR from 'swr'
import StatusBadge from '@/components/transactions/StatusBadge'
import { Pagination } from '@/components/ui/pagination'
import {
  userDetailsFetcher,
  userActivityTimelineFetcher,
  userTradesFetcher,
  userTransactionsFetcher,
  userDisputesFetcher,
  userReviewsFetcher,
} from '@/api/users'
import { swrConfig } from '@/lib/swr-config'

type TabType = 'activity' | 'trades' | 'financial' | 'disputes' | 'rating'

export default function UserHistoryPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.id as string
  const [activeTab, setActiveTab] = useState<TabType>('activity')

  // Fetch user details
  const { data: userData, isLoading: userLoading, error: userError } = useSWR(
    userId ? `/admin/users/${userId}` : null,
    userDetailsFetcher,
    swrConfig
  )

  const handleBack = () => {
    router.push('/users')
  }

  // Helper functions
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase()
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const formatAmount = (amount: string | number, currency: string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M ${currency}`
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K ${currency}`
    }
    return `${num} ${currency}`
  }

  if (userLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading user history...</p>
        </div>
      </div>
    )
  }

  if (userError || !userData) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load user history</h2>
          <p className="text-gray-600 mb-4">{userError instanceof Error ? userError.message : 'User not found'}</p>
          <button
            onClick={() => router.push('/users')}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium"
          >
            Back to Users
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={handleBack}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium mb-4"
        >
          ← Back to Users
        </button>
        <h1 className="text-3xl font-bold text-gray-900">User History</h1>
      </div>

      {/* User Profile Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-xl font-semibold">
            {getInitials(userData.first_name, userData.last_name)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl font-bold text-gray-900">{userData.first_name} {userData.last_name}</span>
              {userData.is_email_verified && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 mb-3">{userData.email}</p>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-gray-600">TOTAL VOLUME: </span>
                <span className="font-semibold text-gray-900">
                  {userData.wallet ? formatAmount(userData.wallet.total_deposits, userData.wallet.currency) : '—'}
                </span>
              </div>
              <div>
                <span className="text-gray-600">TOTAL TRADES: </span>
                <span className="font-semibold text-gray-900">{userData.statistics?.total_trades ?? 0}</span>
              </div>
              <div>
                <span className="text-gray-600">SUCCESS RATE: </span>
                <span className="font-semibold text-green-600">{(userData.statistics?.completion_rate ?? 0).toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-gray-600">RATING: </span>
                <span className="font-semibold text-gray-900">
                  {userData.statistics?.rating ? `${userData.statistics.rating} ★` : '—'}
                </span>
              </div>
              <div>
                <span className="text-gray-600">MEMBER SINCE: </span>
                <span className="font-semibold text-gray-900">{formatDate(userData.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-1">
          {[
            { id: 'activity', label: 'Activity Timeline' },
            { id: 'trades', label: 'Trade History' },
            { id: 'financial', label: 'Financial History' },
            { id: 'disputes', label: 'Disputes' },
            { id: 'rating', label: 'Rating' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {activeTab === 'activity' && <ActivityTimelineTab userId={userId} />}
        {activeTab === 'trades' && <TradeHistoryTab userId={userId} />}
        {activeTab === 'financial' && <FinancialHistoryTab userId={userId} />}
        {activeTab === 'disputes' && <DisputesTab userId={userId} />}
        {activeTab === 'rating' && <RatingTab userId={userId} />}
      </div>
    </div>
  )
}

// Activity Timeline Tab
function ActivityTimelineTab({ userId }: { userId: string }) {
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading, error } = useSWR(
    `/admin/users/${userId}/activity-timeline?page=${currentPage}&limit=20`,
    userActivityTimelineFetcher,
    swrConfig
  )

  const getActivityIcon = (activityType: string, severity: string) => {
    const iconMap: Record<string, { icon: string; color: string }> = {
      'TRADE_COMPLETED': { icon: '✓', color: 'bg-blue-100 text-blue-600' },
      'TRADE_CREATED': { icon: '↔', color: 'bg-blue-100 text-blue-600' },
      'WITHDRAWAL': { icon: '↑', color: 'bg-green-100 text-green-600' },
      'DEPOSIT': { icon: '↓', color: 'bg-green-100 text-green-600' },
      'DISPUTE_FILED': { icon: '⚠', color: 'bg-yellow-100 text-yellow-600' },
      'KYC_APPROVED': { icon: '✓', color: 'bg-green-100 text-green-600' },
      'PAYMENT_METHOD_ADDED': { icon: '+', color: 'bg-blue-100 text-blue-600' },
    }

    const defaultIcon = severity === 'success' 
      ? { icon: '✓', color: 'bg-green-100 text-green-600' }
      : severity === 'warning'
      ? { icon: '⚠', color: 'bg-yellow-100 text-yellow-600' }
      : { icon: '•', color: 'bg-blue-100 text-blue-600' }

    return iconMap[activityType] || defaultIcon
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)

    let timeAgo = ''
    if (diffHours < 1) {
      timeAgo = 'Just now'
    } else if (diffHours < 24) {
      timeAgo = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    } else if (diffDays < 7) {
      timeAgo = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    } else {
      timeAgo = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }

    return `${timeAgo}, ${date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}`
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
        <p className="text-gray-600">Loading activity timeline...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Failed to load activity timeline</p>
      </div>
    )
  }

  const totalPages = Math.ceil(data.total / data.limit)

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Activity Timeline</h2>
      <p className="text-sm text-gray-600 mb-6">Chronological history of all user actions and events.</p>
      <div className="max-h-[500px] overflow-y-auto space-y-6 pr-2">
        {data.activities.length > 0 ? (
          data.activities.map((activity, index) => {
            const { icon, color } = getActivityIcon(activity.activity_type, activity.severity)
            return (
          <div key={index} className="flex gap-4">
                <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center font-semibold flex-shrink-0`}>
                  {icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {activity.activity_type.replace(/_/g, ' ')}
                    </h3>
                    <span className="text-xs text-gray-500">{formatDateTime(activity.timestamp)}</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{activity.description}</p>
                  {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                    <p className="text-xs text-gray-500">
                      {Object.entries(activity.metadata)
                        .map(([key, value]) => `${key.replace(/_/g, ' ').toUpperCase()}: ${value}`)
                        .join(', ')}
                    </p>
                  )}
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No activities found</p>
          </div>
        )}
      </div>
      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            hasPrevious={currentPage > 1}
            hasNext={currentPage < totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  )
}

// Trade History Tab
function TradeHistoryTab({ userId }: { userId: string }) {
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading, error } = useSWR(
    `/admin/users/${userId}/trades?page=${currentPage}&limit=20`,
    userTradesFetcher,
    swrConfig
  )

  const getRoleFromType = (type: string): 'Seller' | 'Buyer' => {
    return type.includes('Sell') ? 'Seller' : 'Buyer'
  }

  const getStatusFromApiStatus = (status: string): 'completed' | 'active' => {
    if (status.includes('COMPLETED') || status.includes('COMPLETE')) return 'completed'
    return 'active'
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
        <p className="text-gray-600">Loading trade history...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Failed to load trade history</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Trade History</h2>
          <p className="text-sm text-gray-600">Complete record of all trades ({data.total} total).</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-medium">All Status</button>
          <button className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium">All Roles</button>
          <button className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium">All Pairs</button>
        </div>
      </div>
      {data.trades.length > 0 ? (
        <>
      <div className="overflow-x-auto">
            <div className="max-h-[500px] overflow-y-auto">
        <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">TRADE ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">DATE</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ROLE</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">COUNTERPARTY</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">TYPE</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">AMOUNT</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PAYMENT METHOD</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">STATUS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
                  {data.trades.map((trade) => {
                    const role = getRoleFromType(trade.type)
                    const status = getStatusFromApiStatus(trade.status)
                    return (
                      <tr key={trade.trade_id}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{trade.trade_id}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{trade.date}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            role === 'Seller' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                            {role}
                  </span>
                </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trade.partner}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trade.type}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trade.amount}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trade.payment_method || 'N/A'}</td>
                <td className="px-4 py-3 text-sm">
                  <StatusBadge
                            status={status}
                            label={trade.status.replace(/_/g, ' ')}
                  />
                </td>
              </tr>
                    )
                  })}
          </tbody>
        </table>
      </div>
          </div>
          {data.total_pages > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={data.page}
                totalPages={data.total_pages}
                hasPrevious={data.page > 1}
                hasNext={data.page < data.total_pages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <p>No trades found</p>
        </div>
      )}
    </div>
  )
}

// Financial History Tab
function FinancialHistoryTab({ userId }: { userId: string }) {
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading, error } = useSWR(
    `/admin/users/${userId}/transactions?page=${currentPage}&limit=20`,
    userTransactionsFetcher,
    swrConfig
  )

  const formatAmount = (amount: string, currency: string) => {
    const num = parseFloat(amount)
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M ${currency}`
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K ${currency}`
    }
    return `${num} ${currency}`
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
  }

  const getStatusColor = (status: string) => {
    if (status === 'COMPLETED') return 'bg-green-100 text-green-700'
    if (status === 'PROCESSING' || status === 'PENDING') return 'bg-yellow-100 text-yellow-700'
    if (status === 'FAILED' || status === 'CANCELLED') return 'bg-red-100 text-red-700'
    return 'bg-gray-100 text-gray-700'
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
        <p className="text-gray-600">Loading financial history...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Failed to load financial history</p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Total In</p>
          <p className="text-xl font-bold text-gray-900">
            {data.summary ? formatAmount(data.summary.total_in, data.summary.currency) : '—'}
          </p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Total Out</p>
          <p className="text-xl font-bold text-gray-900">
            {data.summary ? formatAmount(data.summary.total_out, data.summary.currency) : '—'}
          </p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
        <div className="bg-white border border-red-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Net Change</p>
          <p className="text-xl font-bold text-red-600">
            {data.summary ? formatAmount(data.summary.net_change, data.summary.currency) : '—'}
          </p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
        <div className="bg-white border border-green-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Current Balance</p>
          <p className="text-xl font-bold text-green-600">
            {data.summary ? formatAmount(data.summary.current_balance, data.summary.currency) : '—'}
          </p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Transaction Ledger</h2>
      <p className="text-sm text-gray-600 mb-4">Complete financial transaction history (deposits, withdrawals, trades)</p>
      {data.transactions.length > 0 ? (
        <>
          <div className="overflow-x-auto">
            <div className="max-h-[500px] overflow-y-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">TYPE</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">AMOUNT</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">FEE</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PAYMENT METHOD</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">BALANCE AFTER</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">STATUS</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">DATE</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.transactions.map((transaction) => (
                    <tr 
                      key={transaction.id}
                      onClick={() => router.push(`/transactions/${transaction.id}`)}
                      className="hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{transaction.id.slice(0, 8)}...</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{transaction.type}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {formatAmount(transaction.amount_paid, transaction.currency)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {formatAmount(transaction.fee_applied, transaction.currency)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{transaction.payment_method}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {formatAmount(transaction.balance_after, transaction.currency)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(transaction.status)}`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDateTime(transaction.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {data.total_pages > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={data.page}
                totalPages={data.total_pages}
                hasPrevious={data.page > 1}
                hasNext={data.page < data.total_pages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      ) : (
      <div className="text-center py-8 text-gray-500">
          <p>No transactions found</p>
      </div>
      )}
    </div>
  )
}

// Disputes Tab
function DisputesTab({ userId }: { userId: string }) {
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading, error } = useSWR(
    `/admin/users/${userId}/disputes?page=${currentPage}&limit=20`,
    userDisputesFetcher,
    swrConfig
  )

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
  }

  const getStatusColor = (status: string) => {
    if (status === 'RESOLVED' || status === 'CLOSED') return 'bg-green-100 text-green-700'
    if (status === 'SUBMITTED' || status === 'UNDER_REVIEW') return 'bg-yellow-100 text-yellow-700'
    if (status === 'REJECTED' || status === 'CANCELLED') return 'bg-red-100 text-red-700'
    return 'bg-gray-100 text-gray-700'
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
        <p className="text-gray-600">Loading disputes...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Failed to load disputes</p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Total Disputes</p>
          <p className="text-xl font-bold text-gray-900">{data.total}</p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
        <div className="bg-white border border-green-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Resolved in Favor</p>
          <p className="text-xl font-bold text-green-600">—</p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
        <div className="bg-white border border-red-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Resolved Against</p>
          <p className="text-xl font-bold text-red-600">—</p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Avg Resolution Time</p>
          <p className="text-xl font-bold text-gray-900">—</p>
          <p className="text-xs text-gray-500 mt-1">—</p>
        </div>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Disputes</h2>
      {data.disputes.length > 0 ? (
        <>
          <div className="overflow-x-auto">
            <div className="max-h-[500px] overflow-y-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">CASE ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ISSUE TYPE</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">REPORTED BY</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PARTNER</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">AMOUNT</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">STATUS</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SUBMITTED</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.disputes.map((dispute) => (
                    <tr 
                      key={dispute.id}
                      onClick={() => router.push(`/disputes/${dispute.id}`)}
                      className="hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{dispute.case_id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{dispute.issue_type.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{dispute.reported_by.username}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{dispute.partner.username}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {dispute.exchange_request.paid_amount || dispute.exchange_request.requested_amount} {dispute.exchange_request.payment_currency} ≈ {dispute.exchange_request.requested_amount} {dispute.exchange_request.exchange_currency}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(dispute.status)}`}>
                          {dispute.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDateTime(dispute.submitted_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {data.total_pages > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={data.page}
                totalPages={data.total_pages}
                hasPrevious={data.page > 1}
                hasNext={data.page < data.total_pages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      ) : (
      <div className="text-center py-8 text-gray-500">
        <p>Dispute details will be displayed here</p>
      </div>
      )}
    </div>
  )
}

// Rating Tab
function RatingTab({ userId }: { userId: string }) {
  const [currentPage, setCurrentPage] = useState(1)

  const { data, isLoading, error } = useSWR(
    `/admin/users/${userId}/reviews?page=${currentPage}&limit=20`,
    userReviewsFetcher,
    swrConfig
  )

  const getInitials = (name: string) => {
    if (!name || !name.trim()) return '—'
    return name
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
        <p className="text-gray-600">Loading reviews...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Failed to load reviews</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-8 mb-6">
        <div>
          <p className="text-4xl font-bold text-gray-900">
            {data.average_rating ? data.average_rating.toFixed(1) : '—'}
          </p>
          <div className="flex gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={`w-6 h-6 ${data.average_rating && star <= Math.round(data.average_rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-2">{data.total} reviews</p>
        </div>
        <div className="flex-1">
          <div className="space-y-2">
            {data.rating_breakdown.map((breakdown) => (
              <div key={breakdown.stars} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-12">{breakdown.stars} stars</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full"
                    style={{ width: `${breakdown.percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">
                  {breakdown.percentage.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2 mb-6">
        <button className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium">
          All Reviews ({data.total})
        </button>
        <button className="px-4 py-2 bg-white border border-gray-300 rounded text-sm font-medium">All Time</button>
        <button className="px-4 py-2 bg-white border border-gray-300 rounded text-sm font-medium">Most Recent</button>
      </div>
      <div className="max-h-[500px] overflow-y-auto space-y-4">
        {data.reviews.length > 0 ? (
          data.reviews.map((review) => (
            <div key={review.id} className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                  {getInitials(review.reviewer_username)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">{review.reviewer_username}</span>
                    <span className="text-xs text-gray-500">Verified user</span>
              </div>
                  <p className="text-sm text-gray-700 mb-2">{review.comment}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-3 h-3 ${star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                          viewBox="0 0 20 20"
                        >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                    <span>{formatDate(review.created_at)}</span>
                    {review.trade_id && (
                      <>
                <span>•</span>
                        <span>Trade {review.trade_id} • {review.trade_amount}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No reviews found</p>
          </div>
        )}
      </div>
      {data.total_pages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={data.page}
            totalPages={data.total_pages}
            hasPrevious={data.page > 1}
            hasNext={data.page < data.total_pages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  )
}

