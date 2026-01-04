import React from 'react'

interface QuickActionCardProps {
  title: string
  subtitle: string
  icon: React.ReactNode
  iconColor?: 'red' | 'blue' | 'green' | 'default'
  onClick: () => void
}

export default function QuickActionCard({ title, subtitle, icon, iconColor = 'default', onClick }: QuickActionCardProps) {
  const colorClasses = {
    red: 'bg-red-100 text-red-600',
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    default: 'bg-blue-100 text-blue-600',
  }

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow text-center w-full"
    >
      <div className="flex flex-col items-center">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${colorClasses[iconColor]}`}>
          {icon}
        </div>
        <p className="text-sm font-semibold text-gray-900 mb-1">{title}</p>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
    </button>
  )
}

