import React from 'react'

type KYCStatus = 'verified' | 'pending' | 'frozen' | 'rejected'

interface KYCStatusBadgeProps {
  status: KYCStatus
  label: string
}

const statusConfig: Record<KYCStatus, { bg: string; text: string }> = {
  verified: { bg: 'bg-green-100', text: 'text-green-700' },
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  frozen: { bg: 'bg-red-100', text: 'text-red-700' },
  rejected: { bg: 'bg-red-100', text: 'text-red-700' },
}

export default function KYCStatusBadge({ status, label }: KYCStatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {label}
    </span>
  )
}

