'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import StatusBadge from '@/components/transactions/StatusBadge'

type TabType = 'activity' | 'trades' | 'financial' | 'disputes' | 'rating'

export default function UserHistoryPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.id as string
  const [activeTab, setActiveTab] = useState<TabType>('activity')

  const mockUser = {
    name: 'Marie Kamga',
    initials: 'MK',
    email: 'marie.k@gmail.com',
    verified: true,
    totalVolume: '8.24M XAF',
    totalTrades: 284,
    successRate: 98,
    rating: 4.9,
    memberSince: 'Jan 15, 2024',
  }

  const handleBack = () => {
    router.push('/users')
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
            {mockUser.initials}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl font-bold text-gray-900">{mockUser.name}</span>
              {mockUser.verified && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 mb-3">{mockUser.email}</p>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-gray-600">TOTAL VOLUME: </span>
                <span className="font-semibold text-gray-900">{mockUser.totalVolume}</span>
              </div>
              <div>
                <span className="text-gray-600">TOTAL TRADES: </span>
                <span className="font-semibold text-gray-900">{mockUser.totalTrades}</span>
              </div>
              <div>
                <span className="text-gray-600">SUCCESS RATE: </span>
                <span className="font-semibold text-green-600">{mockUser.successRate}%</span>
              </div>
              <div>
                <span className="text-gray-600">RATING: </span>
                <span className="font-semibold text-gray-900">{mockUser.rating} ★</span>
              </div>
              <div>
                <span className="text-gray-600">MEMBER SINCE: </span>
                <span className="font-semibold text-gray-900">{mockUser.memberSince}</span>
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
        {activeTab === 'activity' && <ActivityTimelineTab />}
        {activeTab === 'trades' && <TradeHistoryTab />}
        {activeTab === 'financial' && <FinancialHistoryTab />}
        {activeTab === 'disputes' && <DisputesTab />}
        {activeTab === 'rating' && <RatingTab />}
      </div>
    </div>
  )
}

// Activity Timeline Tab
function ActivityTimelineTab() {
  const activities = [
    {
      icon: '✓',
      iconColor: 'bg-blue-100 text-blue-600',
      title: 'Trade Completed',
      description: 'Successfully completed trade as seller with John Doe',
      details: 'TRADE ID #TRD-8472, AMOUNT 500 EUR → 328,500 XAF, PAYMENT METHOD Wise',
      time: '2 hours ago, Dec 2, 2025 08:15',
    },
    {
      icon: '↑',
      iconColor: 'bg-green-100 text-green-600',
      title: 'Withdrawal Processed',
      description: 'Successfully withdrew funds to Orange Money',
      details: 'AMOUNT 250,000 XAF, METHOD Orange Money, FEE 0 XAF (Free)',
      time: '5 hours ago, Dec 2, 2025 05:22',
    },
    {
      icon: '↔',
      iconColor: 'bg-blue-100 text-blue-600',
      title: 'Trade Started',
      description: 'Started new trade as buyer with Sophie Bernard',
      details: 'TRADE ID #TRD-8469, AMOUNT 800 USD → 495,200 XAF, STATUS In Progress',
      time: '8 hours ago, Dec 2, 2025 02:10',
    },
  ]

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Activity Timeline</h2>
      <p className="text-sm text-gray-600 mb-6">Chronological history of all user actions and events.</p>
      <div className="space-y-6">
        {activities.map((activity, index) => (
          <div key={index} className="flex gap-4">
            <div className={`w-10 h-10 rounded-full ${activity.iconColor} flex items-center justify-center font-semibold flex-shrink-0`}>
              {activity.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-semibold text-gray-900">{activity.title}</h3>
                <span className="text-xs text-gray-500">{activity.time}</span>
              </div>
              <p className="text-sm text-gray-700 mb-1">{activity.description}</p>
              <p className="text-xs text-gray-500">{activity.details}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Trade History Tab
function TradeHistoryTab() {
  const trades = [
    { id: 'TRD-8472', date: 'Dec 2, 2025 08:15', role: 'Seller', counterparty: 'John Doe', pair: 'EUR/XAF', foreign: '500 EUR', xaf: '328,500 XAF', method: 'Wise', status: 'completed' },
    { id: 'TRD-8469', date: 'Dec 2, 2025 02:10', role: 'Buyer', counterparty: 'Sophie Bernard', pair: 'USD/XAF', foreign: '800 USD', xaf: '495,200 XAF', method: 'Revolut', status: 'active' },
    { id: 'TRD-8456', date: 'Dec 1, 2025 16:42', role: 'Seller', counterparty: 'Thomas Njoya', pair: 'EUR/XAF', foreign: '1,200 EUR', xaf: '788,400 XAF', method: 'SEPA', status: 'completed' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Trade History</h2>
          <p className="text-sm text-gray-600">Complete record of all trades (284 total).</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-medium">All Status</button>
          <button className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium">All Roles</button>
          <button className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium">All Pairs</button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">TRADE ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">DATE</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ROLE</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">COUNTERPARTY</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PAIR</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">FOREIGN AMOUNT</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">XAF AMOUNT</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PAYMENT METHOD</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">STATUS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {trades.map((trade) => (
              <tr key={trade.id}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">#{trade.id}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{trade.date}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    trade.role === 'Seller' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {trade.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-900">{trade.counterparty}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{trade.pair}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{trade.foreign}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{trade.xaf}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{trade.method}</td>
                <td className="px-4 py-3 text-sm">
                  <StatusBadge
                    status={trade.status === 'completed' ? 'completed' : 'active'}
                    label={trade.status === 'completed' ? 'Completed' : 'Active'}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Financial History Tab
function FinancialHistoryTab() {
  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Total Deposited</p>
          <p className="text-xl font-bold text-gray-900">12.8M XAF</p>
          <p className="text-xs text-gray-500 mt-1">43 transactions</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Total Withdrawn</p>
          <p className="text-xl font-bold text-gray-900">8.6M XAF</p>
          <p className="text-xs text-gray-500 mt-1">29 transactions</p>
        </div>
        <div className="bg-white border border-red-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Fees Paid</p>
          <p className="text-xl font-bold text-red-600">192K XAF</p>
          <p className="text-xs text-gray-500 mt-1">Deposit fees only</p>
        </div>
        <div className="bg-white border border-green-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Current Balance</p>
          <p className="text-xl font-bold text-green-600">540K XAF</p>
          <p className="text-xs text-gray-500 mt-1">Available + Locked</p>
        </div>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Transaction Ledger</h2>
      <p className="text-sm text-gray-600 mb-4">Complete financial transaction history (deposits, withdrawals, trades)</p>
      <div className="text-center py-8 text-gray-500">
        <p>Financial transaction ledger will be displayed here</p>
      </div>
    </div>
  )
}

// Disputes Tab
function DisputesTab() {
  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Total Disputes</p>
          <p className="text-xl font-bold text-gray-900">3</p>
          <p className="text-xs text-gray-500 mt-1">Out of 284 trades, 1.05%</p>
        </div>
        <div className="bg-white border border-green-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Resolved in Favor</p>
          <p className="text-xl font-bold text-green-600">2</p>
          <p className="text-xs text-gray-500 mt-1">66.7% win rate</p>
        </div>
        <div className="bg-white border border-red-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Resolved Against</p>
          <p className="text-xl font-bold text-red-600">1</p>
          <p className="text-xs text-gray-500 mt-1">33.3% loss rate</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-xs text-gray-600 mb-1">Avg Resolution Time</p>
          <p className="text-xl font-bold text-gray-900">18 hours</p>
          <p className="text-xs text-gray-500 mt-1">Below 48h deadline</p>
        </div>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Disputes</h2>
      <div className="text-center py-8 text-gray-500">
        <p>Dispute details will be displayed here</p>
      </div>
    </div>
  )
}

// Rating Tab
function RatingTab() {
  return (
    <div>
      <div className="flex items-center gap-8 mb-6">
        <div>
          <p className="text-4xl font-bold text-gray-900">4.9</p>
          <div className="flex gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg key={star} className="w-6 h-6 text-yellow-400 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-2">256 reviews</p>
        </div>
        <div className="flex-1">
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((stars) => (
              <div key={stars} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-12">{stars} stars</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full"
                    style={{ width: stars === 5 ? '82%' : stars === 4 ? '14%' : stars === 3 ? '3%' : '0.5%' }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">
                  {stars === 5 ? '82%' : stars === 4 ? '14%' : stars === 3 ? '3%' : '0.5%'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2 mb-6">
        <button className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium">All Reviews (256)</button>
        <button className="px-4 py-2 bg-white border border-gray-300 rounded text-sm font-medium">All Time</button>
        <button className="px-4 py-2 bg-white border border-gray-300 rounded text-sm font-medium">Most Recent</button>
      </div>
      <div className="space-y-4">
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
              JD
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-gray-900">John Doe</span>
                <span className="text-xs text-gray-500">142 trades • Verified user</span>
              </div>
              <p className="text-sm text-gray-700 mb-2">
                Excellent trader! Very professional and responsive. Payment was received within 5 minutes of marking it sent via Wise. Clear communication throughout the entire process. Highly recommend trading with Marie!
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="w-3 h-3 text-yellow-400 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span>Nov 28, 2024</span>
                <span>•</span>
                <span>Trade #TRD-8472 • 500 EUR → 328,500 XAF</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

