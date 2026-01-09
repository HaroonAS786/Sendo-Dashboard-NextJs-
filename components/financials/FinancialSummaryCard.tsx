import React from 'react'

interface FinancialSummaryCardProps {
  title: string
  value: string
  subtitle: string
  variant?: 'default' | 'primary'
}

export default function FinancialSummaryCard({ title, value, subtitle, variant = 'default' }: FinancialSummaryCardProps) {
  if (variant === 'primary') {
    return (
      <div className="bg-[#3B82F6] rounded-lg shadow-sm border border-[#3B82F6] p-6">
        <p className="text-sm text-blue-100 mb-2">{title}</p>
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        <p className="text-xs text-blue-100">{subtitle}</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-xs text-gray-500">{subtitle}</p>
    </div>
  )
}

