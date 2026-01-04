import React from 'react'

interface RiskAssessmentCardProps {
  risk: {
    level: 'low' | 'medium' | 'high'
    message: string
    rateDeviation: string
    deviationStatus: 'normal' | 'high' | 'extreme'
    userHistory: string
    disputes: number
  }
}

export default function RiskAssessmentCard({ risk }: RiskAssessmentCardProps) {
  const riskColors = {
    low: 'text-green-600',
    medium: 'text-yellow-600',
    high: 'text-red-600',
  }

  const deviationColors = {
    normal: 'text-green-600',
    high: 'text-yellow-600',
    extreme: 'text-red-600',
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Risk Assessment</h2>
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <svg className={`w-5 h-5 ${riskColors[risk.level]}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className={`text-sm font-semibold ${riskColors[risk.level]}`}>
            {risk.level.charAt(0).toUpperCase() + risk.level.slice(1)} Risk
          </span>
        </div>
        <p className="text-xs text-gray-600 mb-4">{risk.message}</p>
        <div className="space-y-3 pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Rate Deviation</span>
            <span className={`text-sm font-medium ${deviationColors[risk.deviationStatus]}`}>
              {risk.rateDeviation} ({risk.deviationStatus.charAt(0).toUpperCase() + risk.deviationStatus.slice(1)})
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">User History</span>
            <span className="text-sm font-medium text-gray-900">{risk.userHistory}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-600">Disputes</span>
            <span className="text-sm font-medium text-gray-900">{risk.disputes}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

