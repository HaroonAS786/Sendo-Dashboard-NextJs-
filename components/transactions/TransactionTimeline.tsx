import React from 'react'

interface TimelineEvent {
  time: string
  event: string
  description: string
  status: 'completed' | 'in-progress' | 'pending'
}

interface TransactionTimelineProps {
  timeline: TimelineEvent[]
  onReleaseEscrow: () => void
  onCancelTrade: () => void
  onFreezeFunds: () => void
}

export default function TransactionTimeline({ timeline, onReleaseEscrow, onCancelTrade, onFreezeFunds }: TransactionTimelineProps) {
  return (
    <div className="bg-gray-100 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction Timeline</h3>
      
      <div className="space-y-4 mb-6">
        {timeline.map((event, index) => {
          const isCompleted = event.status === 'completed'
          const isInProgress = event.status === 'in-progress'
          
          return (
            <div key={index} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isCompleted
                      ? 'bg-green-500'
                      : isInProgress
                      ? 'bg-orange-500'
                      : 'bg-gray-300'
                  }`}
                />
                {index < timeline.length - 1 && (
                  <div className="w-0.5 h-full bg-gray-300 mt-1" />
                )}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900">{event.time}</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{event.event}</p>
                <p className="text-xs text-gray-600">{event.description}</p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="space-y-2 pt-4 border-t border-gray-300">
        <button
          onClick={onReleaseEscrow}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Release Escrow
        </button>
        <button
          onClick={onCancelTrade}
          className="w-full px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
        >
          Cancel Trade
        </button>
        <button
          onClick={onFreezeFunds}
          className="w-full px-4 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          Freeze Funds
        </button>
      </div>
    </div>
  )
}

