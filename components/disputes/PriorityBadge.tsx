import React from 'react'

type PriorityType = 'critical' | 'high' | 'normal'

interface PriorityBadgeProps {
  priority: PriorityType
  label: string
}

const priorityConfig: Record<PriorityType, { bg: string; text: string }> = {
  'critical': { bg: 'bg-red-100', text: 'text-red-700' },
  'high': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  'normal': { bg: 'bg-blue-100', text: 'text-blue-700' },
}

export default function PriorityBadge({ priority, label }: PriorityBadgeProps) {
  const config = priorityConfig[priority]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {label}
    </span>
  )
}

