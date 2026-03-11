'use client'

import React, { useState, useEffect, useMemo } from 'react'
import useSWR from 'swr'
import StatCard from '@/components/transactions/StatCard'
import SearchBar from '@/components/transactions/SearchBar'
import UserTable from '@/components/users/UserTable'
import { Pagination } from '@/components/ui/pagination'
import { usersFetcher, type User as APIUser } from '@/api/users'
import { swrConfig } from '@/lib/swr-config'

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [kycStatus, setKycStatus] = useState('ALL')
  const [accountStatus, setAccountStatus] = useState('ALL')
  const [amlStatus, setAmlStatus] = useState('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [isExporting, setIsExporting] = useState(false)

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1) // Reset to first page on new search
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Build query parameters for list
  const queryParams = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', currentPage.toString())
    params.set('limit', '20')
    
    if (debouncedSearch) {
      params.set('search', debouncedSearch)
    }
    
    if (kycStatus !== 'ALL') {
      params.set('kyc_status', kycStatus)
    }
    
    if (accountStatus !== 'ALL') {
      params.set('account_status', accountStatus)
    }
    
    if (amlStatus !== 'ALL') {
      params.set('aml_status', amlStatus)
    }

    return params.toString()
  }, [currentPage, debouncedSearch, kycStatus, accountStatus, amlStatus])


  // Fetch users data using SWR
  const { data, isLoading, error, mutate } = useSWR(
    `/admin/users?${queryParams}`,
    usersFetcher,
    swrConfig
  )

  const handleUserAction = () => {
    // Refresh users data after action
    mutate()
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
      const exportUrl = `${API_BASE_URL}/admin/users/export/excel${queryParams ? `?${queryParams}` : ''}`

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
      let filename = 'users_export.xlsx'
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
      console.error('Error exporting users:', error)
      alert('Failed to export users. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleAddUser = () => {
    console.log('Add new user')
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Map API user to UserTable format
  const mapUserToTableFormat = (user: APIUser) => {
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

    const mapKycStatus = (status: string): 'verified' | 'pending' | 'frozen' | 'rejected' => {
      switch (status) {
        case 'VERIFIED':
        case 'APPROVED':
          return 'verified'
        case 'IN_PROGRESS':
        case 'NOT_STARTED':
        case 'PENDING':
          return 'pending'
        case 'FROZEN':
          return 'frozen'
        case 'DECLINED':
        case 'REJECTED':
          return 'rejected'
        default:
          return 'pending'
      }
    }

    const formatWalletBalance = (balance: string | null, currency: string | null) => {
      if (!balance || balance === '0.00') return '0 XAF'
      const numBalance = parseFloat(balance)
      if (numBalance >= 1000000) {
        return `${(numBalance / 1000000).toFixed(1)}M ${currency || 'XAF'}`
      }
      if (numBalance >= 1000) {
        return `${(numBalance / 1000).toFixed(1)}K ${currency || 'XAF'}`
      }
      return `${numBalance} ${currency || 'XAF'}`
    }

    const formatCompletionRate = (rate: number, totalTrades: number) => {
      if (totalTrades === 0) return 'No trades yet'
      return `${rate.toFixed(1)}% completion`
    }

    return {
      id: user.id,
      name: user.full_name || user.username,
      initials: getInitials(user.full_name || user.username),
      email: user.email,
      verified: user.kyc_status === 'VERIFIED' || user.kyc_status === 'APPROVED',
      kycStatus: mapKycStatus(user.kyc_status),
      kycStatusLabel: user.kyc_status.replace(/_/g, ' '),
      walletBalance: formatWalletBalance(user.wallet_balance, user.currency),
      lockedAmount: user.wallet_locked ? 'All locked' : user.wallet_balance ? '+0 locked' : 'No deposits',
      isLocked: user.wallet_locked,
      monthlyLimit: user.monthly_limit
        ? {
            current: parseFloat(user.monthly_limit.used),
            total: parseFloat(user.monthly_limit.limit),
            percentage: user.monthly_limit.percentage,
          }
        : { current: 0, total: 0, percentage: 0 },
      trades: {
        total: user.total_trades,
        completionRate: formatCompletionRate(user.completion_rate, user.total_trades),
      },
      rating: {
        score: user.rating || 0,
        reviews: user.review_count || 0,
      },
      proBadge: user.is_pro,
    }
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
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
              'Export Users'
            )}
          </button>
          <button
            onClick={handleAddUser}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors"
          >
            Add User
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-32"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800">Failed to load statistics</p>
        </div>
      ) : data ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Users"
            value={data.stats.total_users.toString()}
            indicator={{ text: data.stats.total_users_growth, type: 'positive' }}
        />
        <StatCard
          title="Verified Users"
            value={data.stats.verified_users.toString()}
            indicator={{ text: data.stats.verified_users_growth, type: 'positive' }}
        />
        <StatCard
          title="Pending KYC"
            value={data.stats.pending_kyc.toString()}
            indicator={{ text: data.stats.pending_kyc_growth, type: 'warning' }}
        />
        <StatCard
          title="Frozen Accounts"
            value={data.stats.frozen_accounts.toString()}
            indicator={{ text: data.stats.frozen_accounts_growth, type: 'negative' }}
        />
      </div>
      ) : null}

      {/* Search and Filters */}
      <div className="mb-6 space-y-4 flex flex-row gap-5">
        <div className="flex gap-4 w-[40%]">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by name, email, ID..."
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-700 font-medium">KYC STATUS</span>
            <select
              value={kycStatus}
              onChange={(e) => {
                setKycStatus(e.target.value)
                setCurrentPage(1)
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Status</option>
              <option value="NOT_STARTED">Not Started</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="APPROVED">Approved</option>
              <option value="DECLINED">Declined</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-700 font-medium">ACCOUNT STATUS</span>
            <select
              value={accountStatus}
              onChange={(e) => {
                setAccountStatus(e.target.value)
                setCurrentPage(1)
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Accounts</option>
              <option value="ACTIVE">Active</option>
              <option value="FROZEN">Frozen</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-700 font-medium">AML STATUS</span>
            <select
              value={amlStatus}
              onChange={(e) => {
                setAmlStatus(e.target.value)
                setCurrentPage(1)
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Limits</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
              <option value="FLAGGED">Flagged</option>
            </select>
          </div>
        </div>
      </div>

      {/* User Table */}
      {isLoading ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading users...</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center">
            <div className="text-red-600 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load users</h2>
            <p className="text-gray-600">{error instanceof Error ? error.message : 'An error occurred'}</p>
          </div>
        </div>
      ) : data ? (
        <>
          <UserTable users={data.users.map(mapUserToTableFormat)} onUserAction={handleUserAction} />
          {data.pagination.total_pages > 1 && (
            <div className="mt-6">
              <Pagination
                currentPage={data.pagination.current_page}
                totalPages={data.pagination.total_pages}
                hasPrevious={data.pagination.has_previous}
                hasNext={data.pagination.has_next}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
