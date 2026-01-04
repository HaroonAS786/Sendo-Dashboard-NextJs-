import React from 'react'

interface TodayMetricCardProps {
  title: string
  value: string
  change?: {
    text: string
    type: 'positive' | 'negative'
  }
  subtitle?: string
  valueColor?: 'default' | 'green'
}

export default function TodayMetricCard({ title, value, change, subtitle, valueColor = 'default' }: TodayMetricCardProps) {
  const valueColorClass = valueColor === 'green' ? 'text-green-600' : 'text-gray-900'

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className={`text-2xl font-bold ${valueColorClass} mb-1`}>{value}</p>
      {change && (
        <p className={`text-xs font-medium ${change.type === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
          {change.text}
        </p>
      )}
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  )
}

