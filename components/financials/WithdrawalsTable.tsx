import React from 'react'
import { useRouter } from 'next/navigation'
import UserAvatar from '@/components/transactions/UserAvatar'
import StatusBadge from '@/components/transactions/StatusBadge'

export interface Withdrawal {
  id: string
  user: { name: string; initials: string; verified: boolean }
  amount: string
  method: string
  status: 'completed' | 'processing' | 'failed'
  statusLabel: string
  time: string
}

interface WithdrawalsTableProps {
  withdrawals: Withdrawal[]
  onViewAll?: () => void
}

export default function WithdrawalsTable({ withdrawals, onViewAll }: WithdrawalsTableProps) {
  const router = useRouter()

  const getStatusType = (status: string): 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit' => {
    if (status === 'completed') return 'completed'
    if (status === 'processing') return 'pending-deposit'
    return 'disputed'
  }

  const handleIdClick = (id: string) => {
    router.push(`/transactions/${id}`)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Recent Withdrawals</h2>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View All
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRANSACTION ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">USER</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AMOUNT</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">METHOD</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TIME</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {withdrawals.map((withdrawal) => (
              <tr key={withdrawal.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleIdClick(withdrawal.id)}
                    className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                  >
                    #{withdrawal.id}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <UserAvatar
                    name={withdrawal.user.name}
                    initials={withdrawal.user.initials}
                    verified={withdrawal.user.verified}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">{withdrawal.amount}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{withdrawal.method}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={getStatusType(withdrawal.status)} label={withdrawal.statusLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{withdrawal.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

