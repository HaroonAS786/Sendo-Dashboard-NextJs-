import React from 'react'

interface AlertCardProps {
  type: 'urgent' | 'warning' | 'info'
  title: string
  description: string
  buttonText: string
  onButtonClick: () => void
}

export default function AlertCard({ type, title, description, buttonText, onButtonClick }: AlertCardProps) {
  const typeStyles = {
    urgent: 'bg-red-50 border-red-200',
    warning: 'bg-yellow-50 border-yellow-200',
    info: 'bg-blue-50 border-blue-200',
  }

  const buttonStyles = {
    urgent: 'bg-red-600 hover:bg-red-700 text-white',
    warning: 'bg-yellow-600 hover:bg-yellow-700 text-white',
    info: 'bg-blue-600 hover:bg-blue-700 text-white',
  }

  return (
    <div className={`rounded-lg border p-4 ${typeStyles[type]}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-sm font-semibold ${
              type === 'urgent' ? 'text-red-800' : type === 'warning' ? 'text-yellow-800' : 'text-blue-800'
            }`}>
              {type === 'urgent' ? 'URGENT:' : type === 'warning' ? 'WARNING:' : 'INFO:'} {title}
            </span>
          </div>
          <p className="text-sm text-gray-700">{description}</p>
        </div>
        <button
          onClick={onButtonClick}
          className={`ml-4 px-4 py-2 rounded-md text-sm font-medium transition-colors ${buttonStyles[type]}`}
        >
          {buttonText}
        </button>
      </div>
    </div>
  )
}

