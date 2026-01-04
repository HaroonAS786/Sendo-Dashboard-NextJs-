import React from 'react'

interface ConversationStatCardProps {
  title: string
  value: string
  subtitle: string
  valueColor?: 'default' | 'green'
  change?: {
    text: string
    type: 'positive' | 'negative'
  }
}

export default function ConversationStatCard({ title, value, subtitle, valueColor = 'default', change }: ConversationStatCardProps) {
  const valueColorClass = valueColor === 'green' ? 'text-green-600' : 'text-gray-900'

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className={`text-3xl font-bold ${valueColorClass} mb-1`}>{value}</p>
      <p className="text-xs text-gray-500">{subtitle}</p>
      {change && (
        <p className={`text-xs font-medium mt-1 ${change.type === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
          {change.text}
        </p>
      )}
    </div>
  )
}

