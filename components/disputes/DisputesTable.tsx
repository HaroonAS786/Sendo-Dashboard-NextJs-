import React from 'react'
import UserAvatar from '@/components/transactions/UserAvatar'
import PriorityBadge from './PriorityBadge'
import { useRouter } from 'next/navigation'

export interface Dispute {
  id: string
  priority: 'critical' | 'high' | 'normal'
  priorityLabel: string
  tradeId: string
  seller: { id: string; name: string; initials: string; verified: boolean }
  buyer: { id: string; name: string; initials: string; verified: boolean }
  amount: string
  lockedAmount: string
  issue: string
  issueDetail: string
  timeOpen: string
  deadline: string
  deadlineColor?: 'red' | 'orange' | 'green'
  isUrgent?: boolean
}

interface DisputesTableProps {
  disputes: Dispute[]
  onResolve: (id: string) => void
  onViewEvidence: (id: string) => void
}

export default function DisputesTable({ disputes, onResolve, onViewEvidence }: DisputesTableProps) {
  const router = useRouter()

  const handleUserClick = (userId: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent row click if there is one
    router.push(`/users/${userId}`)
  }
  const getDeadlineColor = (color?: 'red' | 'orange' | 'green') => {
    switch (color) {
      case 'red':
        return 'text-red-600'
      case 'orange':
        return 'text-orange-600'
      case 'green':
        return 'text-green-600'
      default:
        return 'text-gray-900'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DISPUTE ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PRIORITY</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADE ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PARTIES</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AMOUNT</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ISSUE</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TIME OPEN</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DEADLINE</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {disputes.map((dispute) => (
              <tr
                key={dispute.id}
                className={`hover:bg-gray-50 ${
                  dispute.isUrgent && dispute.priority === 'critical' ? 'bg-red-50' : 
                  dispute.isUrgent && dispute.priority === 'high' ? 'bg-yellow-50' : ''
                }`}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{dispute.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <PriorityBadge priority={dispute.priority} label={dispute.priorityLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">#{dispute.tradeId}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleUserClick(dispute.seller.id, e)}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <UserAvatar
                      name={dispute.seller.name}
                      initials={dispute.seller.initials}
                      verified={dispute.seller.verified}
                    />
                    <span className="text-xs text-gray-500">(Seller)</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      onClick={(e) => handleUserClick(dispute.buyer.id, e)}
                      className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <UserAvatar
                        name={dispute.buyer.name}
                        initials={dispute.buyer.initials}
                        verified={dispute.buyer.verified}
                      />
                      <span className="text-xs text-gray-500">(Buyer)</span>
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex flex-col">
                    <span>{dispute.amount}</span>
                    <span className="text-xs text-gray-500">{dispute.lockedAmount} locked</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">{dispute.issue}</span>
                    <span className="text-xs text-gray-500">{dispute.issueDetail}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{dispute.timeOpen}</td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${getDeadlineColor(dispute.deadlineColor)}`}>
                  {dispute.deadline}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => onResolve(dispute.id)}
                    className="px-3 py-1 bg-[#3B82F6] text-white rounded-md hover:bg-[#3B82F6] text-xs font-medium"
                  >
                    Resolve Now
                  </button>
                  <button
                    onClick={() => onViewEvidence(dispute.id)}
                    className="px-3 py-1 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 text-xs font-medium"
                  >
                    View Evidence
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

