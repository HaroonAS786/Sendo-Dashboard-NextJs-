'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import ProgressBar from '@/components/users/ProgressBar'
import KYCStatusBadge from '@/components/users/KYCStatusBadge'

// Mock data - in real app, fetch based on ID
const mockUserData = {
  id: 'USR-1248',
  name: 'Marie Kamga',
  initials: 'MK',
  email: 'marie.k@email.com',
  verified: true,
  userId: '#USR-1248',
  joined: 'Jan 15, 2024',
  lastActive: '8 min ago',
  phone: '+33 6 12 34 56 78',
  kycStatus: 'verified',
  kycStatusLabel: 'Verified',
  verificationDate: 'Jan 16, 2024',
  accountStatus: 'Active',
  country: 'France',
  registeredIP: '82.127.45.123',
  wallet: {
    available: 7620000,
    locked: 620000,
    total: 8240000,
    totalDeposited: 24680000,
    totalWithdrawn: 18450000,
    feesPaid: 370200,
  },
  stats: {
    totalTrades: 284,
    avgRating: 4.9,
    successRate: 99,
  },
  amlLimits: {
    daily: { current: 4200000, total: 10000000, percentage: 42 },
    monthly: { current: 8700000, total: 10000000, percentage: 87 },
    yearly: { current: 24600000, total: 100000000, percentage: 24.6 },
  },
  recentTrades: [
    { id: 'TRD-8472', type: 'Buy EUR', amount: '500 EUR', status: 'Completed', date: 'Nov 28, 4:12 PM' },
    { id: 'TRD-8448', type: 'Sell USD', amount: '1,200 USD', status: 'Completed', date: 'Nov 27, 2:45 PM' },
    { id: 'TRD-8432', type: 'Buy CAD', amount: '950 CAD', status: 'Completed', date: 'Nov 26, 11:20 AM' },
    { id: 'TRD-8410', type: 'Buy EUR', amount: '750 EUR', status: 'Completed', date: 'Nov 25, 5:30 PM' },
    { id: 'TRD-8392', type: 'Sell USD', amount: '2,100 USD', status: 'Completed', date: 'Nov 24, 9:15 AM' },
  ],
  disputes: 0,
  flags: 'No Flags',
}

export default function UserDetailPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.id as string
  const [activeTab, setActiveTab] = useState<'trades' | 'disputes' | 'payment'>('trades')

  const handleBack = () => {
    router.push('/users')
  }

  const handleExport = () => {
    console.log('Export data for:', userId)
  }

  const handleFreeze = () => {
    console.log('Freeze account:', userId)
  }

  const handleViewKYC = () => {
    console.log('View KYC documents')
  }

  const handleViewTransactions = () => {
    router.push(`/users/${userId}/history`)
  }

  const handleAdjustLimits = () => {
    console.log('Adjust AML limits')
  }

  const handleSendWarning = () => {
    console.log('Send warning email')
  }

  const handleBan = () => {
    console.log('Ban user')
  }

  const getProgressColor = (percentage: number): 'blue' | 'orange' | 'red' => {
    if (percentage >= 100) return 'red'
    if (percentage >= 80) return 'orange'
    return 'blue'
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">

            <div className="h-6 w-px bg-gray-300" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white text-lg font-semibold">
                {mockUserData.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-gray-900">{mockUserData.name}</span>
                  {mockUserData.verified && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                      Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                  <span>{mockUserData.email}</span>
                  <span>•</span>
                  <span>{mockUserData.userId}</span>
                  <span>•</span>
                  <span>Joined: {mockUserData.joined}</span>
                  <span>•</span>
                  <span>Last Active: {mockUserData.lastActive}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
          <button
              onClick={handleBack}
              className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-medium"
            >
              ← Back to Users
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Export Data
            </button>
            <button
              onClick={handleFreeze}
              className="px-4 py-2 bg-[#EF4444] text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Freeze Account
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{mockUserData.stats.totalTrades}</p>
            <p className="text-xs text-gray-600">TOTAL TRADES</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{mockUserData.stats.avgRating} ★</p>
            <p className="text-xs text-gray-600">AVG RATING</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{mockUserData.stats.successRate}%</p>
            <p className="text-xs text-gray-600">SUCCESS RATE</p>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Account Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Full Name</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Email</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Phone Number</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">KYC Status</p>
                <KYCStatusBadge status={mockUserData.kycStatus} label={mockUserData.kycStatusLabel} />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Verification Date</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.verificationDate}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Account Status</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                  {mockUserData.accountStatus}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Country</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.country}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Registered IP</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.registeredIP}</p>
              </div>
            </div>
          </div>

          {/* Wallet & Financial Data */}
          <div className="bg-white rounded-lg shadow-sm border-2 border-blue-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Wallet & Financial Data</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Available Balance</p>
                <p className="text-lg font-bold text-gray-900">{mockUserData.wallet.available.toLocaleString()} XAF</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Locked in Escrow</p>
                <p className="text-lg font-bold text-gray-900">{mockUserData.wallet.locked.toLocaleString()} XAF</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Balance</p>
                <p className="text-lg font-bold text-gray-900">{mockUserData.wallet.total.toLocaleString()} XAF</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Deposited</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.wallet.totalDeposited.toLocaleString()} XAF</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Withdrawn</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.wallet.totalWithdrawn.toLocaleString()} XAF</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Fees Paid</p>
                <p className="text-sm font-medium text-gray-900">{mockUserData.wallet.feesPaid.toLocaleString()} XAF</p>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Transaction History</h2>
              <div className="flex gap-2 border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('trades')}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === 'trades'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Recent Trades
                </button>
                <button
                  onClick={() => setActiveTab('disputes')}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === 'disputes'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Disputes
                </button>
                <button
                  onClick={() => setActiveTab('payment')}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === 'payment'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Payment Methods
                </button>
              </div>
            </div>

            {activeTab === 'trades' && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">TRADE ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">TYPE</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">AMOUNT</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">STATUS</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">DATE</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {mockUserData.recentTrades.map((trade) => (
                      <tr key={trade.id}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">#{trade.id}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trade.type}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{trade.amount}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                            {trade.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">{trade.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'disputes' && (
              <div className="text-center py-8 text-gray-500">
                <p>No disputes found</p>
              </div>
            )}

            {activeTab === 'payment' && (
              <div className="text-center py-8 text-gray-500">
                <p>Payment methods will be displayed here</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-6">
          {/* AML Compliance */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AML Compliance</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-600 mb-2">Daily Limit</p>
                <ProgressBar
                  current={mockUserData.amlLimits.daily.current}
                  total={mockUserData.amlLimits.daily.total}
                  percentage={mockUserData.amlLimits.daily.percentage}
                  color={getProgressColor(mockUserData.amlLimits.daily.percentage)}
                />
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-2">Monthly Limit</p>
                <ProgressBar
                  current={mockUserData.amlLimits.monthly.current}
                  total={mockUserData.amlLimits.monthly.total}
                  percentage={mockUserData.amlLimits.monthly.percentage}
                  color={getProgressColor(mockUserData.amlLimits.monthly.percentage)}
                />
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-2">Yearly Limit</p>
                <ProgressBar
                  current={mockUserData.amlLimits.yearly.current}
                  total={mockUserData.amlLimits.yearly.total}
                  percentage={mockUserData.amlLimits.yearly.percentage}
                  color={getProgressColor(mockUserData.amlLimits.yearly.percentage)}
                />
              </div>
              {mockUserData.amlLimits.monthly.percentage >= 80 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <p className="text-xs font-medium text-yellow-800">Approaching Monthly Limit</p>
                      <p className="text-xs text-yellow-700 mt-1">
                        User has used {mockUserData.amlLimits.monthly.percentage}% of monthly trading limit. Consider increasing limit or monitoring closely.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              <button
                onClick={handleAdjustLimits}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Adjust Limits
              </button>
            </div>
          </div>

          {/* Activity Flags */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Flags</h3>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-green-800">✓ No Flags</p>
                  <p className="text-xs text-green-700 mt-1">Clean account history.</p>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs text-gray-600 mb-1">DISPUTE HISTORY</p>
              <p className="text-sm text-gray-900">{mockUserData.disputes} disputes. Never opened or involved in disputes.</p>
            </div>
          </div>

          {/* Admin Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Actions</h3>
            <div className="space-y-2">
              <button
                onClick={handleViewKYC}
                className="w-full px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors text-left"
              >
                View KYC Documents
              </button>
              <button
                onClick={handleViewTransactions}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                View All Transactions
              </button>
              <button
                onClick={handleAdjustLimits}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                Adjust AML Limits
              </button>
              <button
                onClick={handleSendWarning}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                Send Warning Email
              </button>
              <button
                onClick={handleFreeze}
                className="w-full px-4 py-2 bg-[#EF4444] text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors text-left"
              >
                Freeze Account
              </button>
              <button
                onClick={handleBan}
                className="w-full px-4 py-2 bg-[#EF4444] text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors text-left"
              >
                Ban User
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

