import React from 'react'
import { useRouter } from 'next/navigation'
import UserAvatar from '@/components/transactions/UserAvatar'
import StatusBadge from '@/components/transactions/StatusBadge'

export interface Deposit {
  id: string
  user: { name: string; initials: string; verified: boolean }
  amount: string
  fee: string
  credited: string
  method: string
  status: 'completed' | 'pending' | 'failed'
  statusLabel: string
  time: string
}

interface DepositsTableProps {
  deposits: Deposit[]
  onViewAll?: () => void
}

export default function DepositsTable({ deposits, onViewAll }: DepositsTableProps) {
  const router = useRouter()

  const getStatusType = (status: string): 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit' => {
    if (status === 'completed') return 'completed'
    if (status === 'pending') return 'pending-deposit'
    return 'disputed'
  }

  const handleIdClick = (id: string) => {
    router.push(`/transactions/${id}`)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Recent Deposits</h2>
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">FEE (1.5%)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CREDITED</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">METHOD</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TIME</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {deposits.map((deposit) => (
              <tr key={deposit.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  <button
                    onClick={() => handleIdClick(deposit.id)}
                    className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                  >
                    #{deposit.id}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <UserAvatar
                    name={deposit.user.name}
                    initials={deposit.user.initials}
                    verified={deposit.user.verified}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{deposit.amount}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">{deposit.fee}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">{deposit.credited}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{deposit.method}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={getStatusType(deposit.status)} label={deposit.statusLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{deposit.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

