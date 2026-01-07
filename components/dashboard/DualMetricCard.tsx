import React from 'react'

interface DualMetricCardProps {
  metric1: {
    label: string
    value: string
    change?: {
      value: string
      type: 'positive' | 'negative'
    }
    subtitle?: string
  }
  metric2: {
    label: string
    value: string
  }
}

export default function DualMetricCard({ metric1, metric2 }: DualMetricCardProps) {
  const isPositiveValue1 = metric1.value.startsWith('+')
  const displayValue1 = isPositiveValue1 ? metric1.value.substring(1) : metric1.value

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col gap-3">
        {/* First Metric */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600">{metric1.label}</p>
          <div className="flex items-baseline gap-1.5">
            <p className={`text font-bold ${isPositiveValue1 ? 'text-[#10B981]' : 'text-gray-900'}`}>
              {isPositiveValue1 ? '+' : ''}{displayValue1}
            </p>
            {metric1.change && metric1.change.value && (
              <span className={`text-xs font-medium ${
                metric1.change.type === 'positive' ? 'text-[#10B981]' : 'text-red-600'
              }`}>
                {metric1.change.type === 'positive' ? '+' : ''}{metric1.change.value}
              </span>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200"></div>

        {/* Second Metric */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600">{metric2.label}</p>
          <p className="text-lg font-bold text-gray-900">{metric2.value}</p>
        </div>
      </div>
    </div>
  )
}

