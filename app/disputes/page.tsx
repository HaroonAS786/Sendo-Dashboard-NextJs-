'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import DisputeStatCard from '@/components/disputes/DisputeStatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterDropdown from '@/components/offers/FilterDropdown'
import DisputesTable, { type Dispute } from '@/components/disputes/DisputesTable'
import { Pagination } from '@/components/ui/pagination'
import { disputesFetcher, type ApiDispute } from '@/api/disputes'
import { swrConfig } from '@/lib/swr-config'

export default function DisputesPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('ALL')
  const [issueTypeFilter, setIssueTypeFilter] = useState('ALL')
  const [currencyPair, setCurrencyPair] = useState('')
  const [debouncedCurrencyPair, setDebouncedCurrencyPair] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isExporting, setIsExporting] = useState(false)

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1) // Reset to first page on new search
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Debounce currency pair
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCurrencyPair(currencyPair)
      setCurrentPage(1) // Reset to first page on new filter
    }, 500)

    return () => clearTimeout(timer)
  }, [currencyPair])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [priorityFilter, issueTypeFilter])

  // Build query parameters for list
  const queryParams = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', currentPage.toString())
    params.set('limit', '20')
    
    if (debouncedSearch) {
      params.set('search', debouncedSearch)
    }
    
    if (priorityFilter !== 'ALL') {
      params.set('priority', priorityFilter)
    }
    
    if (issueTypeFilter !== 'ALL') {
      params.set('issue_type', issueTypeFilter)
    }
    
    if (debouncedCurrencyPair) {
      params.set('currency_pair', encodeURIComponent(debouncedCurrencyPair))
    }

    return params.toString()
  }, [currentPage, debouncedSearch, priorityFilter, issueTypeFilter, debouncedCurrencyPair])



  // Fetch disputes data using SWR
  const { data, isLoading, error, mutate } = useSWR(
    `/admin/disputes?${queryParams}`,
    disputesFetcher,
    swrConfig
  )

  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleResolve = (id: string) => {
    router.push(`/disputes/${id}`)
  }

  const handleViewEvidence = (id: string) => {
    router.push(`/disputes/${id}`)
  }

  const handleExport = async () => {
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
      const exportUrl = `${API_BASE_URL}/admin/disputes/export/excel${queryParams ? `?${queryParams}` : ''}`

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
      let filename = 'disputes_export.xlsx'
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
      console.error('Error exporting disputes:', error)
      alert('Failed to export disputes. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await mutate()
    setIsRefreshing(false)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Map API dispute to DisputeTable format
  const mapDisputeToTableFormat = (dispute: ApiDispute): Dispute => {
    const getPriority = (priority: string): 'critical' | 'high' | 'normal' => {
      const lower = priority.toLowerCase()
      if (lower === 'critical') return 'critical'
      if (lower === 'high') return 'high'
      return 'normal'
    }

    const getDeadlineColor = (deadline: string): 'red' | 'orange' | 'green' | undefined => {
      if (deadline.toLowerCase().includes('expired')) return 'red'
      if (deadline.toLowerCase().includes('h')) {
        const hours = parseInt(deadline.match(/(\d+)h/)?.[1] || '0')
        if (hours < 12) return 'red'
        if (hours < 24) return 'orange'
      }
      return 'green'
    }

    const isUrgent = Boolean(
      dispute.priority === 'CRITICAL' || 
      (dispute.deadline && 
       !dispute.deadline.toLowerCase().includes('expired') && 
       parseInt(dispute.deadline.match(/(\d+)h/)?.[1] || '999') < 12)
    )

    // Extract locked amount from amount string if available
    const lockedAmount = dispute.amount.includes('≈') 
      ? dispute.amount.split('≈')[1].trim() 
      : '—'

    return {
      id: dispute.dispute_id,
      priority: getPriority(dispute.priority),
      priorityLabel: dispute.priority,
      tradeId: dispute.trade_id.replace('#', ''),
      seller: {
        id: dispute.parties.seller.id,
        name: dispute.parties.seller.name,
        initials: dispute.parties.seller.initials,
        verified: Boolean(false), // Not provided in API
      },
      buyer: {
        id: dispute.parties.buyer.id,
        name: dispute.parties.buyer.name,
        initials: dispute.parties.buyer.initials,
        verified: Boolean(false), // Not provided in API
      },
      amount: dispute.amount.split('≈')[0].trim(),
      lockedAmount: lockedAmount,
      issue: dispute.issue,
      issueDetail: '', // Not provided in API
      timeOpen: dispute.time_open,
      deadline: dispute.deadline,
      deadlineColor: getDeadlineColor(dispute.deadline),
      isUrgent: isUrgent,
    }
  }

  if (error) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load disputes</h2>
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
        <h1 className="text-3xl font-bold text-gray-900">Dispute Resolution</h1>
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
              'Export Disputes'
            )}
          </button>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-[#3B82F6] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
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
        <DisputeStatCard
          title="Open Disputes"
          value={data?.stats.open_disputes.toString() || '0'}
          status={data?.stats.open_disputes_subtitle || '—'}
          statusColor="red"
        />
        <DisputeStatCard
          title="Critical (>36h)"
          value={data?.stats.critical_disputes.toString() || '0'}
          status={data?.stats.critical_disputes_subtitle || '—'}
          statusColor="red"
        />
        <DisputeStatCard
          title="Resolved Today"
          value={data?.stats.resolved_today.toString() || '0'}
          status={data?.stats.resolved_today_subtitle || '—'}
          statusColor="green"
        />
        <DisputeStatCard
          title="Total Disputed Volume"
          value={data?.stats.total_disputed_volume || '—'}
          status={data?.stats.total_disputed_volume_subtitle || '—'}
          statusColor="green"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <SearchBar
            placeholder="Search disputes..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
          <FilterDropdown
            label="PRIORITY"
            options={['ALL', 'CRITICAL', 'HIGH', 'NORMAL']}
            value={priorityFilter}
            onChange={setPriorityFilter}
          />
          <FilterDropdown
            label="ISSUE TYPE"
            options={['ALL', 'PAYMENT_NOT_RECEIVED', 'WRONG_AMOUNT_RECEIVED', 'SUSPICIOUS_ACTIVITY', 'COMMUNICATION_ISSUES', 'OTHER_ISSUE']}
            value={issueTypeFilter}
            onChange={setIssueTypeFilter}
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
        </div>
      </div>

      {/* Disputes Table */}
      {isLoading ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading disputes...</p>
          </div>
        </div>
      ) : data && data.disputes.length > 0 ? (
        <>
      <DisputesTable
            disputes={data.disputes.map(mapDisputeToTableFormat)}
        onResolve={handleResolve}
        onViewEvidence={handleViewEvidence}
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
            <p>No disputes found</p>
          </div>
        </div>
      )}
    </div>
  )
}
