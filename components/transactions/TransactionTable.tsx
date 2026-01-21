import React from 'react'
import StatusBadge from './StatusBadge'
import UserAvatar from './UserAvatar'

export interface Transaction {
  id: string
  status: 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit'
  statusLabel: string
  seller: {
    name: string
    initials: string
    verified?: boolean
  }
  buyer: {
    name: string
    initials: string
    verified?: boolean
  }
  currencyPair: string
  amountToReceive: string
  amountToSend: string
  paymentMethod: string
  timeRemaining: string
}

interface TransactionTableProps {
  transactions: Transaction[]
  onViewDetails: (id: string) => void
  onChat: (id: string) => void
  onResolve?: (id: string) => void
}

export default function TransactionTable({ transactions, onViewDetails, onChat, onResolve }: TransactionTableProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADE ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SELLER</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">BUYER</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CURRENCY PAIR</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AMOUNT TO RECEIVE</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AMOUNT TO SEND</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PAYMENT METHOD</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TIME REMAINING</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{transaction.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={transaction.status} label={transaction.statusLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <UserAvatar
                    name={transaction.seller.name}
                    initials={transaction.seller.initials}
                    verified={transaction.seller.verified}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <UserAvatar
                    name={transaction.buyer.name}
                    initials={transaction.buyer.initials}
                    verified={transaction.buyer.verified}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.currencyPair}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.amountToReceive}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.amountToSend}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.paymentMethod}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.timeRemaining}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => onViewDetails(transaction.id)}
                    className="text-white bg-[#3B82F6] rounded-md px-2 py-1"
                  >
                    View Details
                  </button>
                  {transaction.status === 'disputed' && onResolve ? (
                    <button
                      onClick={() => onResolve(transaction.id)}
                      className="text-white bg-[#EF4444] rounded-md px-2 py-1"
                    >
                      Resolve
                    </button>
                  ) : (
                    <button
                      onClick={() => onChat(transaction.id)}
                      className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1"
                    >
                      Chat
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

