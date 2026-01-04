import React from 'react'

interface ActionQueueCardProps {
  title: string
  count: number
  icon?: React.ReactNode
  onClick: () => void
  countColor?: 'red' | 'green' | 'default'
}

export default function ActionQueueCard({ title, count, icon, onClick, countColor = 'default' }: ActionQueueCardProps) {
  const colorClasses = {
    red: 'text-red-600',
    green: 'text-green-600',
    default: 'text-gray-900',
  }

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow text-left w-full"
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        {icon}
      </div>
      <p className={`text-4xl font-bold ${colorClasses[countColor]}`}>{count}</p>
    </button>
  )
}

