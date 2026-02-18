'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import ConversationStatCard from '@/components/conversations/ConversationStatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterDropdown from '@/components/offers/FilterDropdown'
import ConversationsTable, { type Conversation } from '@/components/conversations/ConversationsTable'
import { Pagination } from '@/components/ui/pagination'
import { conversationsFetcher, type ApiConversation } from '@/api/conversations'
import { swrConfig } from '@/lib/swr-config'

const DATE_RANGE_OPTIONS = ['Last 24 Hours', 'Last 7 Days', 'Last 30 Days'] as const
type DateRangeLabel = (typeof DATE_RANGE_OPTIONS)[number]

const DATE_RANGE_TO_QUERY: Record<DateRangeLabel, string> = {
  'Last 24 Hours': 'last_24_hours',
  'Last 7 Days': 'last_7_days',
  'Last 30 Days': 'last_30_days',
}

export default function ConversationsPage() {
  const router = useRouter()

  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const [statusFilter, setStatusFilter] = useState('ALL')

  const [currencyPair, setCurrencyPair] = useState('')
  const [debouncedCurrencyPair, setDebouncedCurrencyPair] = useState('')

  const [dateFilter, setDateFilter] = useState<DateRangeLabel>('Last 24 Hours')
  const [currentPage, setCurrentPage] = useState(1)

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportingChatId, setExportingChatId] = useState<string | null>(null)

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Debounce currency pair
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCurrencyPair(currencyPair)
      setCurrentPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [currencyPair])

  // Reset page when dropdown filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [statusFilter, dateFilter])

  const queryParams = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', currentPage.toString())
    params.set('limit', '20')

    if (statusFilter !== 'ALL') params.set('status', statusFilter)
    if (debouncedCurrencyPair) params.set('currency_pair', debouncedCurrencyPair)

    const dateRangeValue = DATE_RANGE_TO_QUERY[dateFilter]
    if (dateRangeValue) params.set('date_range', dateRangeValue)

    if (debouncedSearch) params.set('search', debouncedSearch)

    return params.toString()
  }, [currentPage, statusFilter, debouncedCurrencyPair, dateFilter, debouncedSearch])

  const { data, isLoading, error, mutate } = useSWR(
    `/admin/conversations?${queryParams}`,
    conversationsFetcher,
    swrConfig
  )

  const handleOpenChat = (id: string) => router.push(`/conversations/${id}`)
  const handleReviewChat = (id: string) => router.push(`/conversations/${id}`)
  const handleViewChat = (id: string) => router.push(`/conversations/${id}`)
  const handleExport = async (chatId: string) => {
    if (!chatId || chatId === '—') return

    setExportingChatId(chatId)
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

      if (!token) {
        console.error('No access token available')
        alert('Authentication required. Please log in again.')
        return
      }

      // Build the export URL
      const exportUrl = `${API_BASE_URL}/admin/conversations/${chatId}/export`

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
      let filename = `conversation_${chatId}_export.xlsx`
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
      setExportingChatId(null)
    }
  }
  const handleExportAll = async () => {
    setIsExporting(true)
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

      if (!token) {
        console.error('No access token available')
        alert('Authentication required. Please log in again.')
        return
      }

      // Build the export URL with query parameters
      const exportUrl = `${API_BASE_URL}/admin/conversations/export${queryParams ? `?${queryParams}` : ''}`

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
      let filename = 'conversations_export.xlsx'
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
      console.error('Error exporting conversations:', error)
      alert('Failed to export conversations. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await mutate()
    setIsRefreshing(false)
  }

  const handlePageChange = (page: number) => setCurrentPage(page)

  const mapConversationToTableFormat = (conv: ApiConversation): Conversation => {
    const seller = conv.participants?.[0]
    const buyer = conv.participants?.[1]

    const parseAmounts = (amountStr: string) => {
      const parts = (amountStr || '').trim().split(/\s+/)
      if (parts.length >= 4) {
        return {
          amount: `${parts[0]} ${parts[1]}`,
          amountXAF: `${parts.slice(2).join(' ')}`,
        }
      }
      if (parts.length >= 2) {
        return { amount: `${parts[0]} ${parts[1]}`, amountXAF: '—' }
      }
      return { amount: amountStr || '—', amountXAF: '—' }
    }

    const cleanLastMessage = (msg: string) => {
      if (!msg) return '—'
      // Examples:
      // Last: "Exchange request created ..."
      // 4 messages\nLast: "Hello..."
      const lastIdx = msg.lastIndexOf('Last:')
      const slice = lastIdx >= 0 ? msg.slice(lastIdx + 5) : msg
      return slice.replace(/^[\s"\n]+/, '').replace(/[\s"\n]+$/, '').replace(/^"|"$/g, '')
    }

    const normalizeStatus = (s: string): Conversation['status'] => {
      const lower = (s || '').toLowerCase()
      if (lower.includes('disputed')) return 'disputed'
      if (lower.includes('completed')) return 'completed'
      if (lower.includes('flag')) return 'flagged'
      if (lower.includes('buyer paid') || lower.includes('paid')) return 'buyer-paid'
      if (lower.includes('active')) return 'active'
      return 'pending-deposit'
    }

    const { amount, amountXAF } = parseAmounts(conv.amount)
    const status = normalizeStatus(conv.status)

    return {
      id: (conv.trade_id || '').replace('#', '') || conv.chat_id || '—',
      chatId: conv.chat_id || '—',
      seller: {
        id: seller?.id || '—',
        name: seller?.name || '—',
        initials: seller?.initials || '—',
        verified: false,
      },
      buyer: {
        id: buyer?.id || '—',
        name: buyer?.name || '—',
        initials: buyer?.initials || '—',
        verified: false,
      },
      currencyPair: conv.currency_pair || '—',
      amount,
      amountXAF,
      messageCount: conv.messages ?? 0,
      lastMessage: cleanLastMessage(conv.last_message),
      lastMessageColor: conv.status_color === 'red' ? 'red' : 'default',
      lastActivity: conv.last_activity || '—',
      status,
      statusLabel: conv.status || '—',
    }
  }

  if (error) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load conversations</h2>
          <p className="text-gray-600 mb-4">{error instanceof Error ? error.message : 'An error occurred'}</p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Conversation Monitor</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExportAll}
            disabled={isExporting}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700"></div>
                <span>Exporting...</span>
              </>
            ) : (
              'Export Logs'
            )}
          </button>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-[#3B82F6] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                <span>Refreshing...</span>
              </>
            ) : (
              'Refresh'
            )}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <ConversationStatCard
          title="Active Conversations"
          value={(data?.stats.active_conversations ?? 0).toString()}
          subtitle={data?.stats.active_conversations_subtitle ?? '—'}
          valueColor="green"
        />
        <ConversationStatCard
          title="Flagged Chats"
          value={(data?.stats.flagged_chats ?? 0).toString()}
          subtitle={data?.stats.flagged_chats_subtitle ?? '—'}
        />
        <ConversationStatCard
          title="Avg Messages Per Trade"
          value={(data?.stats.avg_messages_per_trade ?? 0).toString()}
          subtitle={data?.stats.avg_messages_subtitle ?? '—'}
          valueColor="green"
        />
        <ConversationStatCard
          title="Total Messages Today"
          value={(data?.stats.total_messages_today ?? 0).toString()}
          subtitle="Messages sent today"
          change={{
            text: data?.stats.messages_change_percent ?? '—',
            type: (data?.stats.messages_change_percent || '').includes('-') ? 'negative' : 'positive',
          }}
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <SearchBar placeholder="Search conversations..." value={searchQuery} onChange={setSearchQuery} />

          <FilterDropdown
            label="STATUS"
            options={['ALL', 'ACTIVE', 'COMPLETED', 'DISPUTED', 'FLAGGED']}
            value={statusFilter}
            onChange={setStatusFilter}
          />

          <div className="relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">CURRENCY PAIR</label>
            <input
              type="text"
              value={currencyPair}
              onChange={(e) => setCurrencyPair(e.target.value)}
              placeholder="e.g., EUR/XAF"
              className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <FilterDropdown
            label="DATE RANGE"
            options={[...DATE_RANGE_OPTIONS]}
            value={dateFilter}
            onChange={(v) => setDateFilter(v as DateRangeLabel)}
          />
        </div>
      </div>

      {/* Conversations Table */}
      {isLoading ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4" />
            <p className="text-gray-600">Loading conversations...</p>
          </div>
        </div>
      ) : data && data.conversations.length > 0 ? (
        <>
      <ConversationsTable
            conversations={data.conversations.map(mapConversationToTableFormat)}
        onOpenChat={handleOpenChat}
        onReviewChat={handleReviewChat}
        onViewChat={handleViewChat}
        onExport={handleExport}
        exportingChatId={exportingChatId}
      />
          {data.total_pages > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={data.page}
                totalPages={data.total_pages}
                hasPrevious={data.page > 1}
                hasNext={data.page < data.total_pages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center text-gray-500">
            <p>No conversations found</p>
          </div>
        </div>
      )}
    </div>
  )
}

