'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import AlertCard from '@/components/dashboard/AlertCard'
import ActionQueueCard from '@/components/dashboard/ActionQueueCard'
import MetricCard from '@/components/dashboard/MetricCard'
import DualMetricCard from '@/components/dashboard/DualMetricCard'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import SystemHealth from '@/components/dashboard/SystemHealth'
import QuickActionCard from '@/components/dashboard/QuickActionCard'

export default function DashboardPage() {
  const router = useRouter()

  const handleRefresh = () => {
    console.log('Refresh dashboard')
    // In real app, refetch data
  }

  const handleResolveDisputes = () => {
    router.push('/disputes')
  }

  const handleReviewUsers = () => {
    router.push('/users')
  }

  const handleCheckOffers = () => {
    router.push('/offers')
  }

  const handleViewAllDashboard = () => {
    // Navigate to full dashboard view
    console.log('View all dashboard')
  }

  const activities = [
    {
      id: '1',
      type: 'dispute' as const,
      title: 'Dispute opened',
      description: 'Trade #8470 (CAD/XAF) - Eric Ateba vs Lucas Martin',
      time: '2 minutes ago',
    },
    {
      id: '2',
      type: 'trade-started' as const,
      title: 'Trade started',
      description: '#8472 | 500 EUR -> 328,500 XAF | John Doe -> Marie Kamga',
      time: '5 minutes ago',
    },
    {
      id: '3',
      type: 'withdrawal' as const,
      title: 'Withdrawal completed',
      description: '250,000 XAF to Jean Martin via MTN MoMo',
      time: '8 minutes ago',
    },
    {
      id: '4',
      type: 'user-frozen' as const,
      title: 'User frozen',
      description: 'Marie Kamga (3 disputes in 7 days)',
      time: '12 minutes ago',
    },
    {
      id: '5',
      type: 'offer-flagged' as const,
      title: 'Offer flagged',
      description: '#329 (EUR/XAF) rate deviation +12.4% above market',
      time: '15 minutes ago',
    },
    {
      id: '6',
      type: 'trade-completed' as const,
      title: 'Trade completed',
      description: '#8469 | 350 EUR → 229,950 XAF | Thomas Nieve → Claire Dubois',
      time: '17 minutes ago',
    },
  ]

  const systemStatuses = [
    { name: 'Escrow Balance', status: 'operational' as const, value: '12.4M XAF' },
    { name: 'Orange Money API', status: 'operational' as const, value: 'Connected' },
    { name: 'MTN MoMo API', status: 'operational' as const, value: 'Connected' },
    { name: 'Sumsub KYC API', status: 'operational' as const, value: 'Operational' },
    { name: 'Platform Uptime', status: 'operational' as const, value: '99.8%' },
    { name: 'Active Trades', status: 'operational' as const, value: '24 trades' },
  ]

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Alerts Section */}
      <div className="space-y-3 mb-6">
        <AlertCard
          type="urgent"
          title="2 Disputes Approaching Auto-Refund"
          description="Trade #8470 (8h remaining) and Trade #8465 (4h remaining) require immediate resolution, or escrow will auto-refund to the seller."
          buttonText="Resolve Now"
          onButtonClick={handleResolveDisputes}
        />
        <AlertCard
          type="warning"
          title="3 Users Flagged for Review"
          description="Marie Kamga (3 disputes), Thomas Njoya (suspicious pattern), and Alice Moukoko (4 cancellations in 24h)."
          buttonText="Review Users"
          onButtonClick={handleReviewUsers}
        />
        <AlertCard
          type="warning"
          title="2 Offers Flagged - Rate Deviation"
          description="Offer #329 (EUR/XAF +12.4%) and Offer #341 (USD/XAF -11.2%) have suspicious rates far from the market."
          buttonText="Check Offers"
          onButtonClick={handleCheckOffers}
        />
      </div>

      {/* Action Queues */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Action Queues</h2>
        <div className="grid grid-cols-4 gap-4">
          <ActionQueueCard
            title="Open Disputes"
            count={3}
            countColor="red"
            onClick={handleResolveDisputes}
          />
          <ActionQueueCard
            title="Flagged Users"
            count={5}
            countColor="red"
            onClick={handleReviewUsers}
          />
          <ActionQueueCard
            title="Offers"
            count={2}
            countColor="red"
            onClick={handleCheckOffers}
          />
          <ActionQueueCard
            title="Escrow Discrepancies"
            count={0}
            countColor="green"
            onClick={() => console.log('View escrow discrepancies')}
          />
        </div>
      </div>

      {/* 2x2 Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Left: Today's Operations */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Operations</h2>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {/* Top Row: 3 cards (each spans 2 columns) */}
            <div className="md:col-span-2">
              <MetricCard
                label="Deposits"
                value="18.2M"
                change={{ value: '15%', type: 'positive' }}
                secondaryLabel="Count"
                secondaryValue="23 transactions"
              />
            </div>
            <div className="md:col-span-2">
              <MetricCard
                label="Withdrawals"
                value="14.6M"
                change={{ value: '8%', type: 'positive' }}
                secondaryLabel="Count"
                secondaryValue="15 transactions"
              />
            </div>
            <div className="md:col-span-2">
              <DualMetricCard
                metric1={{
                  label: 'Net Flow',
                  value: '+3.6M',
                }}
                metric2={{
                  label: 'Revenue',
                  value: '273K XAF',
                }}
              />
            </div>
            {/* Bottom Row: 2 cards (each spans 3 columns) */}
            <div className="md:col-span-3">
              <DualMetricCard
                metric1={{
                  label: 'Trades Completed',
                  value: '47',
                }}
                metric2={{
                  label: 'Success Rate',
                  value: '96.8%',
                }}
              />
            </div>
            <div className="md:col-span-3">
              <DualMetricCard
                metric1={{
                  label: 'New Users',
                  value: '23',
                }}
                metric2={{
                  label: 'Active Trades',
                  value: '24',
                }}
              />
            </div>
          </div>
        </div>

        {/* Top Right: Live Activity Feed */}
        <div>
          <ActivityFeed activities={activities} />
        </div>

        {/* Bottom Left: System Health */}
        <div>
          <SystemHealth statuses={systemStatuses} />
        </div>

        {/* Bottom Right: Quick Actions */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-4 gap-3">
            <QuickActionCard
              title="Resolve Disputes"
              subtitle="3 open"
              iconColor="blue"
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              }
              onClick={handleResolveDisputes}
            />
            <QuickActionCard
              title="Review Users"
              subtitle="5 flagged"
              iconColor="blue"
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                </svg>
              }
              onClick={handleReviewUsers}
            />
            <QuickActionCard
              title="Check Offers"
              subtitle="2 flagged"
              iconColor="blue"
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" />
                </svg>
              }
              onClick={handleCheckOffers}
            />
            <QuickActionCard
              title="View All"
              subtitle="Dashboard"
              iconColor="blue"
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              }
              onClick={handleViewAllDashboard}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
