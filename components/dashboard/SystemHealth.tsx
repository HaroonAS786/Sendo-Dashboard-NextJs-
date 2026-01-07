import React from 'react'

interface SystemStatus {
  name: string
  status: 'operational' | 'warning' | 'error'
  value?: string
}

interface SystemHealthProps {
  statuses: SystemStatus[]
}

export default function SystemHealth({ statuses }: SystemHealthProps) {
  const getStatusColor = (status: SystemStatus['status']) => {
    switch (status) {
      case 'operational':
        return 'text-green-600'
      case 'warning':
        return 'text-yellow-600'
      case 'error':
        return 'text-red-600'
    }
  }

  const getStatusIcon = (status: SystemStatus['status']) => {
    switch (status) {
      case 'operational':
        return (
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
        )
      case 'warning':
        return (
          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
        )
      case 'error':
        return (
          <div className="w-2 h-2 rounded-full bg-red-500"></div>
        )
    }
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-2 gap-4">
          {statuses.map((status, index) => (
            <div key={index} className="bg-gray-100 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-900">{status.name}</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.status)}
                  <span className="text-sm font-medium text-[#10B981]">
                    {status.value || (status.status === 'operational' ? 'Operational' : 'Issue')}
                  </span>
                  {status.name === 'Escrow Balance' && status.status === 'operational' && (
                    <div className="w-5 h-5 rounded-full bg-[#10B981] flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

