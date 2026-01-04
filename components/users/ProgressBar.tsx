import React from 'react'

interface ProgressBarProps {
  current: number
  total: number
  percentage: number
  color?: 'blue' | 'orange' | 'red' | 'green'
}

export default function ProgressBar({ current, total, percentage, color = 'blue' }: ProgressBarProps) {
  const colorClasses = {
    blue: 'bg-blue-600',
    orange: 'bg-orange-500',
    red: 'bg-red-600',
    green: 'bg-green-600',
  }

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-gray-600 mb-1">
        <span>{current.toLocaleString()} / {total.toLocaleString()} XAF ({percentage}%)</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${colorClasses[color]}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  )
}

