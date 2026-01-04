import React from 'react'

interface AnalyticsMetricCardProps {
  title: string
  value: string
  trend: {
    value: string
    direction: 'up' | 'down'
  }
}

export default function AnalyticsMetricCard({ title, value, trend }: AnalyticsMetricCardProps) {
  const trendColor = trend.direction === 'up' ? 'text-green-600' : 'text-red-600'
  const trendIcon = trend.direction === 'up' ? '↑' : '↓'

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      <p className={`text-xs font-medium ${trendColor}`}>
        {trendIcon} {trend.value}
      </p>
    </div>
  )
}

