import React from 'react'

type StatusType = 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit'

interface StatusBadgeProps {
  status: StatusType
  label: string
}

const statusConfig: Record<StatusType, { bg: string; text: string }> = {
  'active': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'buyer-paid': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'disputed': { bg: 'bg-red-100', text: 'text-red-700' },
  'completed': { bg: 'bg-green-100', text: 'text-green-700' },
  'pending-deposit': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {label}
    </span>
  )
}

