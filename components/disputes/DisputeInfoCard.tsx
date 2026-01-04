import React from 'react'
import PriorityBadge from './PriorityBadge'

interface DisputeInfoCardProps {
  dispute: {
    id: string
    priority: 'critical' | 'high' | 'normal'
    priorityLabel: string
    tradeId: string
    issueType: string
    reportedBy: { name: string; role: string }
    against: { name: string; role: string }
    tradeAmount: string
    paymentMethod: string
    escrowStatus: string
    opened: string
  }
}

export default function DisputeInfoCard({ dispute }: DisputeInfoCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Dispute Information</h2>
        <PriorityBadge priority={dispute.priority} label={dispute.priorityLabel} />
      </div>
      <div className="space-y-3">
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Issue Type</span>
          <span className="text-sm font-medium text-gray-900">{dispute.issueType}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Reported By</span>
          <span className="text-sm font-medium text-gray-900">{dispute.reportedBy.name} ({dispute.reportedBy.role})</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Against</span>
          <span className="text-sm font-medium text-gray-900">{dispute.against.name} ({dispute.against.role})</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Trade Amount</span>
          <span className="text-sm font-medium text-gray-900">{dispute.tradeAmount}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Payment Method</span>
          <span className="text-sm font-medium text-gray-900">{dispute.paymentMethod}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Escrow Status</span>
          <span className="text-sm font-medium text-blue-600">{dispute.escrowStatus}</span>
        </div>
        <div className="flex justify-between items-center py-2">
          <span className="text-sm text-gray-600">Opened</span>
          <span className="text-sm font-medium text-gray-900">{dispute.opened}</span>
        </div>
      </div>
    </div>
  )
}

