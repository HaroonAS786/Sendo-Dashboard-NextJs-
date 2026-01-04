import React from 'react'

interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  indicator?: {
    text: string
    type: 'positive' | 'negative' | 'warning'
  }
}

export default function StatCard({ title, value, subtitle, indicator }: StatCardProps) {
  const indicatorColors = {
    positive: 'text-green-600 bg-green-50',
    negative: 'text-red-600 bg-red-50',
    warning: 'text-orange-600 bg-orange-50',
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      {subtitle && <p className="text-xs text-gray-500 mb-2">{subtitle}</p>}
      {indicator && (
        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${indicatorColors[indicator.type]}`}>
          {indicator.text}
        </span>
      )}
    </div>
  )
}

