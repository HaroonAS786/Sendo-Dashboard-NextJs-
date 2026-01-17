'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import KYCStatusBadge from './KYCStatusBadge'
import ProgressBar from './ProgressBar'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import { performUserAction } from '@/api/users'
import { toast } from 'sonner'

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
  isLocked: boolean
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
  onUserAction?: () => void // Callback to refresh data after action
}

export default function UserTable({ users, onUserAction }: UserTableProps) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [selectedUserName, setSelectedUserName] = useState<string>('')
  const [actionType, setActionType] = useState<'FREEZE' | 'UNFREEZE'>('FREEZE')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleViewDetails = (id: string) => {
    router.push(`/users/${id}`)
  }

  const handleHistory = (id: string) => {
    router.push(`/users/${id}/history`)
  }

  const handleFreezeClick = (id: string, name: string) => {
    setSelectedUserId(id)
    setSelectedUserName(name)
    setActionType('FREEZE')
    setModalOpen(true)
  }

  const handleUnfreezeClick = (id: string, name: string) => {
    setSelectedUserId(id)
    setSelectedUserName(name)
    setActionType('UNFREEZE')
    setModalOpen(true)
  }

  const handleConfirm = async () => {
    if (!selectedUserId) return

    setIsProcessing(true)
    try {
      const reason = actionType === 'FREEZE' 
        ? 'Suspicious activity detected - multiple disputes reported'
        : 'Manual unfreeze by admin'

      await performUserAction(selectedUserId, actionType, reason)
      
      toast.success(
        actionType === 'FREEZE' ? 'User frozen successfully' : 'User unfrozen successfully',
        {
          description: actionType === 'FREEZE'
            ? `${selectedUserName}'s account has been frozen.`
            : `${selectedUserName}'s wallet has been unfrozen.`,
        }
      )
      
      // Refresh data if callback provided
      if (onUserAction) {
        onUserAction()
      }
    } catch (error: any) {
      toast.error(
        actionType === 'FREEZE' ? 'Failed to freeze user' : 'Failed to unfreeze user',
        {
          description: error?.response?.data?.message || `An error occurred while ${actionType === 'FREEZE' ? 'freezing' : 'unfreezing'} the user.`,
        }
      )
    } finally {
      setIsProcessing(false)
      setModalOpen(false)
      setSelectedUserId(null)
      setSelectedUserName('')
    }
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setSelectedUserId(null)
    setSelectedUserName('')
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
        <div className="max-h-[600px] overflow-y-auto">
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
                    <></>
                    // <button
                    //   onClick={() => handleReviewKYC(user.id)}
                    //   className="text-white bg-[#F59E0B] rounded-md px-2 py-1 text-sm font-medium"
                    // >
                    //   Review KYC
                    // </button>
                  ) : (
                    <button
                      onClick={() => handleHistory(user.id)}
                      className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-medium"
                    >
                      History
                    </button>
                  )}
                  {user.isLocked ? (
                    <button
                      onClick={() => handleUnfreezeClick(user.id, user.name)}
                      disabled={isProcessing}
                      className="text-white bg-[#10B981] rounded-md px-2 py-1 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Unfreeze
                    </button>
                  ) : (
                    <button
                      onClick={() => handleFreezeClick(user.id, user.name)}
                      disabled={isProcessing}
                      className="text-white bg-[#EF4444] rounded-md px-2 py-1 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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

      <ConfirmationModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirm}
        title={actionType === 'FREEZE' ? 'Freeze User Account' : 'Unfreeze Wallet'}
        description={
          actionType === 'FREEZE'
            ? `Are you sure you want to freeze ${selectedUserName}'s account? This action will prevent them from accessing their account and performing transactions.`
            : `Are you sure you want to unfreeze ${selectedUserName}'s wallet? This will restore their ability to use funds.`
        }
        confirmText={actionType === 'FREEZE' ? 'Freeze Account' : 'Unfreeze Wallet'}
        cancelText="Cancel"
        variant={actionType === 'FREEZE' ? 'destructive' : 'default'}
      />
    </div>
  )
}

