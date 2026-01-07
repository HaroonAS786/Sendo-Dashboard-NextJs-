import React from 'react'

interface MetricCardProps {
  label: string
  value: string
  change?: {
    value: string
    type: 'positive' | 'negative'
  }
  secondaryLabel?: string
  secondaryValue?: string
}

export default function MetricCard({ label, value, change, secondaryLabel, secondaryValue }: MetricCardProps) {
  // Check if value itself is positive (starts with +)
  const isPositiveValue = value.startsWith('+')
  const displayValue = isPositiveValue ? value.substring(1) : value

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col gap-3">
        {/* Primary Metric */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600">{label}</p>
          <div className="flex items-baseline gap-1.5">
            <p className={`text font-bold ${isPositiveValue ? 'text-[#10B981]' : 'text-gray-900'}`}>
              {isPositiveValue ? '+' : ''}{displayValue}
            </p>
            {change && change.value && (
              <span className={`text-[10px] font-bold ${
                change.type === 'positive' ? 'text-[#10B981]' : 'text-red-600'
              }`}>
                {change.type === 'positive' ? '+' : ''}{change.value}
              </span>
            )}
          </div>
        </div>

        {/* Secondary Metric */}
        {secondaryLabel && secondaryValue && (
          <div className="flex flex-row  justify-between gap-8">
            <p className="text-xs text-gray-600">{secondaryLabel}</p>
            <p className="text-xs font-bold text-gray-900">{secondaryValue}</p>
          </div>
        )}
      </div>
    </div>
  )
}

