import React from 'react'
import { useRouter } from 'next/navigation'
import KYCStatusBadge from './KYCStatusBadge'
import ProgressBar from './ProgressBar'

export interface User {
  id: string
  name: string
  initials: string
  email: string
  verified: boolean
  kycStatus: 'verified' | 'pending' | 'frozen' | 'rejected'
  kycStatusLabel: string
  walletBalance: string
  lockedAmount: string
  monthlyLimit: {
    current: number
    total: number
    percentage: number
  }
  trades: {
    total: number
    completionRate: string
  }
  rating: {
    score: number
    reviews: number
  }
  proBadge?: boolean
}

interface UserTableProps {
  users: User[]
}

export default function UserTable({ users }: UserTableProps) {
  const router = useRouter()

  const handleViewDetails = (id: string) => {
    router.push(`/users/${id}`)
  }

  const handleHistory = (id: string) => {
    router.push(`/users/${id}/history`)
  }

  const handleFreeze = (id: string) => {
    console.log('Freeze user:', id)
  }

  const handleReviewKYC = (id: string) => {
    console.log('Review KYC for:', id)
  }

  const handleUnfreeze = (id: string) => {
    console.log('Unfreeze user:', id)
  }

  const getProgressColor = (percentage: number): 'blue' | 'orange' | 'red' => {
    if (percentage >= 100) return 'red'
    if (percentage >= 80) return 'orange'
    return 'blue'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">USER</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">KYC STATUS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">WALLET BALANCE</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">MONTHLY LIMIT</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADES</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">RATING</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white text-sm font-semibold">
                      {user.initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{user.name}</span>
                        {user.verified && (
                          <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                        {user.proBadge && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">
                            PRO
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <KYCStatusBadge status={user.kycStatus} label={user.kycStatusLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.walletBalance}</p>
                    {user.lockedAmount && (
                      <p className={`text-xs ${user.lockedAmount.includes('All locked') ? 'text-red-600' : 'text-gray-500'}`}>
                        {user.lockedAmount}
                      </p>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="w-48">
                    <ProgressBar
                      current={user.monthlyLimit.current}
                      total={user.monthlyLimit.total}
                      percentage={user.monthlyLimit.percentage}
                      color={getProgressColor(user.monthlyLimit.percentage)}
                    />
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.trades.total}</p>
                    <p className={`text-xs ${user.trades.completionRate.includes('disputes') ? 'text-red-600' : 'text-gray-500'}`}>
                      {user.trades.completionRate}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    {user.rating.score > 0 ? (
                      <>
                        <p className="text-sm font-medium text-gray-900">
                          {user.rating.score} ★
                        </p>
                        <p className="text-xs text-gray-500">{user.rating.reviews} reviews</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-gray-400">—</p>
                        <p className="text-xs text-gray-400">No ratings</p>
                      </>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleViewDetails(user.id)}
                    className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-medium"
                  >
                    View Details
                  </button>
                  {user.kycStatus === 'pending' ? (
                    <button
                      onClick={() => handleReviewKYC(user.id)}
                      className="text-white bg-[#F59E0B] rounded-md px-2 py-1 text-sm font-medium"
                    >
                      Review KYC
                    </button>
                  ) : (
                    <button
                      onClick={() => handleHistory(user.id)}
                      className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-medium"
                    >
                      History
                    </button>
                  )}
                  {user.kycStatus === 'frozen' ? (
                    <button
                      onClick={() => handleUnfreeze(user.id)}
                      className="text-white bg-[#10B981] rounded-md px-2 py-1 text-sm font-medium"
                    >
                      Unfreeze
                    </button>
                  ) : (
                    <button
                      onClick={() => handleFreeze(user.id)}
                      className="text-white bg-[#EF4444] rounded-md px-2 py-1 text-sm font-medium"
                    >
                      Freeze
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

