import React from 'react'

type OfferStatusType = 'active' | 'reserved' | 'flagged'

interface OfferStatusBadgeProps {
  status: OfferStatusType
  label: string
}

const statusConfig: Record<OfferStatusType, { bg: string; text: string }> = {
  'active': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'reserved': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  'flagged': { bg: 'bg-red-100', text: 'text-red-700' },
}

export default function OfferStatusBadge({ status, label }: OfferStatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {label}
    </span>
  )
}

