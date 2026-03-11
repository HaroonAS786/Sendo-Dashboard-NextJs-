'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import OfferStatCard from '@/components/offers/OfferStatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterDropdown from '@/components/offers/FilterDropdown'
import OfferTable, { type Offer } from '@/components/offers/OfferTable'
import { Pagination } from '@/components/ui/pagination'
import { offersFetcher, type ApiOffer } from '@/api/offers'
import { swrConfig } from '@/lib/swr-config'
import { getOfferDisplayContext, relabelAmountCurrency } from '@/lib/offer-display'

export default function OffersPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [currencyPair, setCurrencyPair] = useState('')
  const [debouncedCurrencyPair, setDebouncedCurrencyPair] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [rateFilter, setRateFilter] = useState('ALL')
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
  }, [typeFilter, statusFilter, rateFilter])

  // Build query parameters
  const queryParams = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', currentPage.toString())
    params.set('limit', '20')
    
    if (debouncedSearch) {
      params.set('search', debouncedSearch)
    }
    
    if (typeFilter !== 'ALL') {
      params.set('type', typeFilter)
    }
    
    if (debouncedCurrencyPair) {
      params.set('currency_pair', debouncedCurrencyPair)
    }
    
    if (statusFilter !== 'ALL') {
      params.set('status', statusFilter)
    }
    
    if (rateFilter !== 'ALL') {
      params.set('rate_deviation', rateFilter)
    }

    return params.toString()
  }, [currentPage, debouncedSearch, typeFilter, debouncedCurrencyPair, statusFilter, rateFilter])

  // Fetch offers data using SWR
  const { data, isLoading, error, mutate } = useSWR(
    `/admin/offers?${queryParams}`,
    offersFetcher,
    swrConfig
  )

  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleView = (id: string) => {
    router.push(`/offers/${id}`)
  }

  const handleSuspend = (id: string) => {
    console.log('Suspend offer:', id)
  }

  const handleReview = (id: string) => {
    console.log('Review offer:', id)
  }

  const handleRemove = (id: string) => {
    console.log('Remove offer:', id)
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
      const exportUrl = `${API_BASE_URL}/admin/offers/export/excel${queryParams ? `?${queryParams}` : ''}`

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
      let filename = 'offers_export.xlsx'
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
      console.error('Error exporting offers:', error)
      alert('Failed to export offers. Please try again.')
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

  // Map API offer to OfferTable format
  const mapOfferToTableFormat = (offer: ApiOffer): Offer => {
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

    const getRateChangeType = (rateChange: string): 'positive' | 'negative' | 'warning' | undefined => {
      if (rateChange === 'N/A') return undefined
      if (rateChange.startsWith('+')) {
        const percent = parseFloat(rateChange.replace('%', '').replace('+', ''))
        if (percent > 10) return 'warning'
        return 'positive'
      }
      if (rateChange.startsWith('-')) {
        return 'negative'
      }
      return undefined
    }

    const getStatus = (status: string): 'active' | 'reserved' | 'flagged' => {
      const statusLower = status.toLowerCase()
      if (statusLower === 'active') return 'active'
      if (statusLower === 'reserved' || statusLower === 'paused') return 'reserved'
      if (statusLower === 'flagged' || statusLower === 'deleted') return 'flagged'
      return 'active'
    }

    const offerDisplay = getOfferDisplayContext(offer.pair, offer.type)

    return {
      id: offer.offer_id,
      type: offerDisplay.displayAction,
      currency: offerDisplay.tradeCurrency,
      user: {
        id: offer.user.id,
        name: offer.user.name,
        initials: getInitials(offer.user.name),
        verified: offer.user.verified,
      },
      pair: offer.pair,
      rate: offer.rate,
      rateChange: offer.rate_change,
      rateChangeType: getRateChangeType(offer.rate_change),
      availableAmount: relabelAmountCurrency(offer.available_amount.amount, offerDisplay.liquidityCurrency),
      minAmount: relabelAmountCurrency(offer.available_amount.min, offerDisplay.tradeLimitCurrency),
      maxAmount: relabelAmountCurrency(offer.available_amount.max, offerDisplay.tradeLimitCurrency),
      paymentMethod: offer.payment_method,
      status: getStatus(offer.status),
      statusLabel: offer.status,
      isFlagged: offer.status.toLowerCase() === 'flagged',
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
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load offers</h2>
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
        <h1 className="text-3xl font-bold text-gray-900">Offer Management</h1>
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
              'Export Offers'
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
        <OfferStatCard
          title="Active Offers"
          value={data?.stats.active_offers.toString() || '0'}
          detail={data?.stats.active_offers_change || '—'}
          detailColor="green"
        />
        <OfferStatCard
          title="Sell Offers"
          value={data?.stats.sell_offers.toString() || '0'}
          detail={data?.stats.sell_pairs_subtitle || '—'}
          detailColor="green"
        />
        <OfferStatCard
          title="Buy Offers"
          value={data?.stats.buy_offers.toString() || '0'}
          detail={data?.stats.buy_pairs_subtitle || '—'}
          detailColor="green"
        />
        <OfferStatCard
          title="Flagged Offers"
          value={data?.stats.flagged_offers.toString() || '0'}
          detail={data?.stats.flagged_offers_reason || '—'}
          detailColor="red"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <SearchBar
            placeholder="Search offers..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
          <FilterDropdown
            label="TYPE"
            options={['ALL', 'BUY', 'SELL']}
            value={typeFilter}
            onChange={setTypeFilter}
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
            label="STATUS"
            options={['ALL', 'ACTIVE', 'PAUSED', 'DELETED', 'EXPIRED']}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          <FilterDropdown
            label="RATE DEVIATION"
            options={['ALL', 'HIGH', 'NORMAL', 'LOW']}
            value={rateFilter}
            onChange={setRateFilter}
          />
        </div>
      </div>

      {/* Offers Table */}
      {isLoading ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading offers...</p>
          </div>
        </div>
      ) : data && data.offers.length > 0 ? (
        <>
      <OfferTable
            offers={data.offers.map(mapOfferToTableFormat)}
        onView={handleView}
        onSuspend={handleSuspend}
        onReview={handleReview}
        onRemove={handleRemove}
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
            <p>No offers found</p>
          </div>
        </div>
      )}
    </div>
  )
}
