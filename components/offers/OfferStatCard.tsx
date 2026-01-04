import React from 'react'

interface OfferStatCardProps {
  title: string
  value: string
  detail?: string
  detailColor?: 'green' | 'red'
}

export default function OfferStatCard({ title, value, detail, detailColor = 'green' }: OfferStatCardProps) {
  const colorClasses = {
    green: 'text-green-600',
    red: 'text-red-600',
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      {detail && <p className={`text-xs font-medium ${colorClasses[detailColor]}`}>{detail}</p>}
    </div>
  )
}

