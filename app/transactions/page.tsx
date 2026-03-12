'use client'

import React, { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import StatCard from '@/components/transactions/StatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterDropdown from '@/components/transactions/FilterDropdown'
import TransactionTable, { type Transaction } from '@/components/transactions/TransactionTable'
import {
  transactionsFetcher,
  buildTransactionsQuery,
  type TransactionFilterStatus,
  type TransactionFilterType,
  type BackendTransaction,
} from '@/src/api/transactions'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

// Helper function to get initials from name
const getInitials = (name: string): string => {
  if (!name || !name.trim()) return '—'
  const parts = name.trim().split(' ').filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.trim().substring(0, 2).toUpperCase()
}

// Helper function to map backend status to frontend status
const mapStatus = (status: string): { status: Transaction['status']; label: string } => {
  const statusMap: Record<string, { status: Transaction['status']; label: string }> = {
    IN_PROGRESS: { status: 'active', label: 'In Progress' },
    PROCESSING: { status: 'active', label: 'Processing' },
    PENDING: { status: 'pending-deposit', label: 'Pending' },
    COMPLETED: { status: 'completed', label: 'Completed' },
    FAILED: { status: 'disputed', label: 'Failed' },
    CANCELLED: { status: 'disputed', label: 'Cancelled' },
    REVIEW: { status: 'pending-deposit', label: 'Under Review' },
  }
  return statusMap[status] || { status: 'active', label: status }
}

// Helper function to format currency amount
const formatCurrency = (amount: string, currency: string): string => {
  const numAmount = parseFloat(amount)
  if (isNaN(numAmount)) return `${amount} ${currency}`
  
  // Format with commas for thousands
  const formatted = numAmount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  return `${formatted} ${currency}`
}

// Helper function to map backend transaction to frontend format
const mapTransaction = (backendTx: BackendTransaction): Transaction => {
  const statusMapping = mapStatus(backendTx.status)
  const seller = backendTx.participants?.seller || backendTx.user || { id: '', name: 'Unknown', email: '' }
  const buyer = backendTx.participants?.buyer || { id: '', name: 'Unknown', email: '' }

  const currencyPair = backendTx.currency_pair || 'N/A'

  // Determine display amounts based on currency pair
  // Transaction amounts (amount_requested, amount_paid) are always in XAF
  // For exchange transactions, the foreign currency amount comes from exchange request's requested_amount
  let amountToReceive: string
  let amountToSend: string

  if (backendTx.currency_pair && backendTx.requested_amount) {
    const [fromCurrency, toCurrency] = backendTx.currency_pair.split('/')
    // Seller sends fromCurrency, buyer sends toCurrency (XAF)
    // "Amount to Receive" = foreign currency amount (what buyer gets)
    // "Amount to Send" = XAF amount (what buyer pays)
    amountToReceive = formatCurrency(backendTx.requested_amount, fromCurrency || 'N/A')
    amountToSend = formatCurrency(backendTx.amount_paid, toCurrency || 'XAF')
  } else {
    // Non-exchange transactions: both amounts are in the transaction's currency
    amountToReceive = formatCurrency(backendTx.amount_requested, backendTx.currency)
    amountToSend = formatCurrency(backendTx.amount_paid, backendTx.currency)
  }

  return {
    id: backendTx.id || backendTx.reference,
    status: statusMapping.status,
    statusLabel: statusMapping.label,
    seller: {
      id: seller.id,
      name: seller.name,
      initials: getInitials(seller.name),
      verified: false,
    },
    buyer: {
      id: buyer.id,
      name: buyer.name,
      initials: getInitials(buyer.name),
      verified: false,
    },
    currencyPair,
    amountToReceive,
    amountToSend,
    paymentMethod: backendTx.payment_method || 'N/A',
    timeRemaining: 'N/A',
  }
}

// Status options for dropdown (IN_PROGRESS, COMPLETED, etc.)
const statusOptions: { value: TransactionFilterType; label: string }[] = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REVIEW', label: 'Review' },
]

// Type options for dropdown (DEPOSIT, WITHDRAWAL, EXCHANGE, etc.)
const typeOptions: { value: TransactionFilterStatus; label: string }[] = [
  { value: 'ALL', label: 'All Types' },
  { value: 'DEPOSIT', label: 'Deposit' },
  { value: 'WITHDRAWAL', label: 'Withdrawal' },
  { value: 'TRANSFER', label: 'Transfer' },
  { value: 'EXCHANGE', label: 'Exchange' },
  { value: 'SYSTEM', label: 'System' },
]

export default function TransactionsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  // Note: selectedStatus maps to backend 'status' query param (but contains transaction types: EXCHANGE, DEPOSIT, etc.)
  // selectedType maps to backend 'type' query param (but contains transaction statuses: IN_PROGRESS, PROCESSING, etc.)
  const [selectedStatus, setSelectedStatus] = useState<TransactionFilterStatus>('ALL')
  const [selectedType, setSelectedType] = useState<TransactionFilterType>('ALL')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [page, setPage] = useState(1)

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setPage(1) // Reset to first page on search
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Build query params
  // According to user requirements:
  // - selectedStatus (EXCHANGE, DEPOSIT, etc.) maps to backend 'status' query param
  // - selectedType (IN_PROGRESS, PROCESSING, etc.) maps to backend 'type' query param
  const queryParams = useMemo(() => {
    const params: any = {
      page,
      limit: 20,
    }

    if (selectedStatus !== 'ALL') {
      params.status = selectedStatus
    }

    if (selectedType !== 'ALL') {
      params.type = selectedType
    }

    if (debouncedSearch) {
      params.search = debouncedSearch
    }

    return params
  }, [page, selectedStatus, selectedType, debouncedSearch])

  const transactionsQuery = buildTransactionsQuery(queryParams)

  const {
    data: transactionsData,
    error: transactionsError,
    isLoading: transactionsLoading,
    mutate: refreshTransactions,
  } = useSWR(transactionsQuery, transactionsFetcher, swrConfig)

  // Map transactions
  const mappedTransactions = useMemo(() => {
    if (!transactionsData?.transactions) return []
    return transactionsData.transactions.map(mapTransaction)
  }, [transactionsData])

  const handleViewDetails = (id: string) => {
    router.push(`/transactions/${id}`)
  }

  const handleChat = (id: string) => {
    // Navigate to chat or open chat modal
    console.log('Open chat for:', id)
  }

  const handleResolve = (id: string) => {
    // Handle dispute resolution
    console.log('Resolve dispute for:', id)
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

      if (!token) {
        console.error('No access token available')
        toast.error('Authentication required. Please log in again.')
        return
      }

      // Build the export URL with current query parameters
      const exportParams = new URLSearchParams()
      if (selectedStatus !== 'ALL') {
        exportParams.set('status', selectedStatus)
      }
      if (selectedType !== 'ALL') {
        exportParams.set('type', selectedType)
      }
      if (debouncedSearch) {
        exportParams.set('search', debouncedSearch)
      }

      const exportUrl = `${API_BASE_URL}/admin/transactions/export${exportParams.toString() ? `?${exportParams.toString()}` : ''}`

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
      let filename = 'transactions_export.xlsx'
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

      toast.success('Transactions exported successfully')
    } catch (error) {
      console.error('Error exporting transactions:', error)
      toast.error('Failed to export transactions. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refreshTransactions()
    setIsRefreshing(false)
  }

  // Format stats values
  const formatStatsValue = (value: string | number): string => {
    if (typeof value === 'number') {
      return value.toLocaleString()
    }
    const numValue = parseFloat(value)
    if (isNaN(numValue)) return value
    if (numValue >= 1000000) {
      return `${(numValue / 1000000).toFixed(1)}M`
    }
    if (numValue >= 1000) {
      return `${(numValue / 1000).toFixed(1)}K`
    }
    return numValue.toLocaleString()
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Transaction Monitor</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700"></div>
                <span>Exporting...</span>
              </>
            ) : (
              'Export Data'
            )}
          </button>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors"
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      {transactionsData?.stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total Transactions"
            value={formatStatsValue(transactionsData.stats.total_count)}
            subtitle={`${formatStatsValue(transactionsData.stats.total_volume)} XAF total volume`}
          />
          <StatCard
            title="Exchanges"
            value={formatStatsValue(transactionsData.stats.exchanges_count)}
            subtitle={`${formatStatsValue(transactionsData.stats.exchanges_volume)} XAF volume`}
          />
          <StatCard
            title="Deposits"
            value={formatStatsValue(transactionsData.stats.deposits_count)}
            subtitle={`${formatStatsValue(transactionsData.stats.deposits_volume)} XAF volume`}
          />
          <StatCard
            title="Total Fees"
            value={`${formatStatsValue(transactionsData.stats.total_fees_collected)} XAF`}
            subtitle={`${transactionsData.stats.pending_count} pending, ${transactionsData.stats.failed_count} failed`}
          />
        </div>
      )}

      {/* Loading state for stats */}
      {transactionsLoading && !transactionsData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-40"></div>
            </div>
          ))}
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-6 space-y-4 flex flex-row justify-between">
        <div className="flex gap-4 items-center w-[60%]">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        <div className="flex gap-3 flex-wrap">
          <FilterDropdown
            label="Status"
            options={statusOptions}
            value={selectedStatus}
            onChange={(value) => {
              setSelectedStatus(value as TransactionFilterStatus)
              setPage(1)
            }}
            isActive={selectedStatus !== 'ALL'}
          />
          <FilterDropdown
            label="Type"
            options={typeOptions}
            value={selectedType}
            onChange={(value) => {
              setSelectedType(value as TransactionFilterType)
              setPage(1)
            }}
            isActive={selectedType !== 'ALL'}
          />
        </div>
      </div>

      {/* Error state */}
      {transactionsError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">Error loading transactions. Please try again.</p>
        </div>
      )}

      {/* Transaction Table */}
      {transactionsLoading && !transactionsData ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <p className="text-gray-600">Loading transactions...</p>
        </div>
      ) : mappedTransactions.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <p className="text-gray-600">No transactions found</p>
        </div>
      ) : (
        <>
      <TransactionTable
            transactions={mappedTransactions}
        onViewDetails={handleViewDetails}
        onChat={handleChat}
        onResolve={handleResolve}
      />
          
          {/* Pagination */}
          {transactionsData && transactionsData.total_pages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing page {transactionsData.page} of {transactionsData.total_pages} ({transactionsData.total} total)
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(transactionsData.total_pages, p + 1))}
                  disabled={page >= transactionsData.total_pages}
                  className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
