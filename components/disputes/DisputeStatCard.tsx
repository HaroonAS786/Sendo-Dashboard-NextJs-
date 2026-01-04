import React from 'react'

interface DisputeStatCardProps {
  title: string
  value: string
  status?: string
  statusColor?: 'red' | 'green'
}

export default function DisputeStatCard({ title, value, status, statusColor = 'red' }: DisputeStatCardProps) {
  const statusColorClass = statusColor === 'red' ? 'text-red-600' : 'text-green-600'

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      {status && <p className={`text-xs font-medium ${statusColorClass}`}>{status}</p>}
    </div>
  )
}

