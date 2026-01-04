import React from 'react'

interface MetricCardProps {
  label: string
  value: string
  change?: {
    value: string
    type: 'positive' | 'negative'
  }
  subtitle?: string
}

export default function MetricCard({ label, value, change, subtitle }: MetricCardProps) {
  // Check if value itself is positive (starts with +)
  const isPositiveValue = value.startsWith('+')
  const displayValue = isPositiveValue ? value.substring(1) : value

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col">
        <p className="text-xs text-gray-600 mb-1">{label}</p>
        <div className="flex items-baseline gap-2">
          <p className={`text-xl font-bold ${isPositiveValue ? 'text-green-600' : 'text-gray-900'}`}>
            {isPositiveValue ? '+' : ''}{displayValue}
          </p>
          {change && change.value && (
            <span className={`text-xs font-medium ${
              change.type === 'positive' ? 'text-green-600' : 'text-red-600'
            }`}>
              {change.type === 'positive' ? '+' : ''}{change.value}
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  )
}

