'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import AlertCard from '@/components/dashboard/AlertCard'
import ActionQueueCard from '@/components/dashboard/ActionQueueCard'
import MetricCard from '@/components/dashboard/MetricCard'
import DualMetricCard from '@/components/dashboard/DualMetricCard'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import SystemHealth from '@/components/dashboard/SystemHealth'
import QuickActionCard from '@/components/dashboard/QuickActionCard'
import { dashboardFetcher } from '@/api/dashboard'
import { swrConfig } from '@/lib/swr-config'

export default function DashboardPage() {
  const router = useRouter()

  // Fetch dashboard data using SWR
  const { data, isLoading, error, mutate } = useSWR(
    '/admin/dashboard',
    dashboardFetcher,
    swrConfig
  )

  // console.log("is loading", data);

  const handleRefresh = () => {
    mutate()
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
    router.push('/dashboard')
  }

  // Map API activity types to component types
  const mapActivityType = (type: string): 'dispute' | 'trade-started' | 'withdrawal' | 'user-frozen' | 'offer-flagged' | 'trade-completed' => {
    const typeMap: Record<string, 'dispute' | 'trade-started' | 'withdrawal' | 'user-frozen' | 'offer-flagged' | 'trade-completed'> = {
      'dispute_opened': 'dispute',
      'trade_started': 'trade-started',
      'withdrawal_completed': 'withdrawal',
      'user_frozen': 'user-frozen',
      'offer_flagged': 'offer-flagged',
      'trade_completed': 'trade-completed',
    }
    return typeMap[type] || 'trade-started'
  }

  // Map system health status colors to component status
  const mapSystemStatus = (statusColor: string): 'operational' | 'warning' | 'error' => {
    if (statusColor === 'success') return 'operational'
    if (statusColor === 'warning') return 'warning'
    if (statusColor === 'danger' || statusColor === 'error') return 'error'
    return 'operational'
  }

  // Format number with units
  const formatAmount = (amount: number): string => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M`
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K`
    }
    return amount.toString()
  }

  // Format percentage change
  const parseChange = (change: string): { value: string; type: 'positive' | 'negative' } => {
    const num = parseFloat(change.replace('%', ''))
    return {
      value: change,
      type: num >= 0 ? 'positive' : 'negative',
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load dashboard</h2>
          <p className="text-gray-600 mb-4">{error instanceof Error ? error.message : 'An error occurred'}</p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  // No data state
  if (!data) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No data available</p>
        </div>
      </div>
    )
  }

  // Map activities for ActivityFeed component
  const activities = data.live_activity.map((activity, index) => ({
    id: `activity-${index}`,
    type: mapActivityType(activity.type),
    title: activity.title,
    description: activity.description,
    time: activity.timestamp,
  }))

  // Map system health for SystemHealth component
  const systemStatuses = data.system_health.map((health) => ({
    name: health.service,
    status: mapSystemStatus(health.status_color),
    value: health.value || health.status,
  }))

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors"
          disabled={isLoading}
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Alerts Section */}
      {data.alerts && data.alerts.length > 0 && (
        <div className="space-y-3 mb-6">
          {data.alerts.map((alert, index) => (
            <AlertCard
              key={index}
              type={alert.severity.toLowerCase() as 'urgent' | 'warning' | 'info'}
              title={alert.title}
              description={alert.description}
              buttonText={alert.action_label}
              onButtonClick={() => {
                if (alert.action_url) {
                  const result = alert.action_url.replace('/admin', '');
                  if (result) {
                    router.push(result)
                  }
                }
              }}
            />
          ))}
        </div>
      )}

      {/* Action Queues */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Action Queues</h2>
        <div className="grid grid-cols-4 gap-4">
          <ActionQueueCard
            title="Open Disputes"
            count={data.action_queues.open_disputes}
            countColor={data.action_queues.open_disputes > 0 ? 'red' : 'green'}
            onClick={handleResolveDisputes}
          />
          <ActionQueueCard
            title="Flagged Users"
            count={data.action_queues.flagged_users}
            countColor={data.action_queues.flagged_users > 0 ? 'red' : 'green'}
            onClick={handleReviewUsers}
          />
          <ActionQueueCard
            title="Offers"
            count={data.action_queues.flagged_offers}
            countColor={data.action_queues.flagged_offers > 0 ? 'red' : 'green'}
            onClick={handleCheckOffers}
          />
          <ActionQueueCard
            title="Escrow Discrepancies"
            count={data.action_queues.escrow_discrepancies}
            countColor={data.action_queues.escrow_discrepancies > 0 ? 'red' : 'green'}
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
                value={`${formatAmount(data.today_operations.deposits_amount)} XAF`}
                change={parseChange(data.today_operations.deposits_change)}
                secondaryLabel="Count"
                secondaryValue={`${data.today_operations.deposits_count} transactions`}
              />
            </div>
            <div className="md:col-span-2">
              <MetricCard
                label="Withdrawals"
                value={`${formatAmount(data.today_operations.withdrawals_amount)} XAF`}
                change={parseChange(data.today_operations.withdrawals_change)}
                secondaryLabel="Count"
                secondaryValue={`${data.today_operations.withdrawals_count} transactions`}
              />
            </div>
            <div className="md:col-span-2">
              <DualMetricCard
                metric1={{
                  label: 'Net Flow',
                  value: `${data.today_operations.net_flow >= 0 ? '+' : ''}${formatAmount(data.today_operations.net_flow)} XAF`,
                }}
                metric2={{
                  label: 'Revenue',
                  value: `${formatAmount(data.today_operations.revenue)} XAF`,
                }}
              />
            </div>
            {/* Bottom Row: 2 cards (each spans 3 columns) */}
            <div className="md:col-span-3">
              <DualMetricCard
                metric1={{
                  label: 'Trades Completed',
                  value: data.today_operations.trades_completed.toString(),
                }}
                metric2={{
                  label: 'Success Rate',
                  value: `${data.today_operations.success_rate.toFixed(1)}%`,
                }}
              />
            </div>
            <div className="md:col-span-3">
              <DualMetricCard
                metric1={{
                  label: 'New Users',
                  value: data.today_operations.new_users.toString(),
                }}
                metric2={{
                  label: 'Active Trades',
                  value: data.today_operations.active_trades.toString(),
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
            {data.quick_actions.map((action, index) => {
              const getIcon = () => {
                switch (action.icon) {
                  case 'shield':
                    return (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    )
                  case 'users':
                    return (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                      </svg>
                    )
                  case 'alert-circle':
                    return (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" />
                      </svg>
                    )
                  case 'eye':
                    return (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )
                  default:
                    return (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )
                }
              }

              const handleClick = () => {
                const result = action.url.replace('/admin', '');
                if (action.url) {
                  router.push(result)
                }
              }

              return (
                <QuickActionCard
                  key={index}
                  title={action.label}
                  subtitle={action.subtitle}
                  iconColor="blue"
                  icon={getIcon()}
                  onClick={handleClick}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
