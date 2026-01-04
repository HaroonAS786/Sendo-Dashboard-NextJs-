import React from 'react'
import UserAvatar from '@/components/transactions/UserAvatar'
import StatusBadge from '@/components/transactions/StatusBadge'

export interface OfferTrade {
  id: string
  user: { name: string; initials: string; verified: boolean }
  amount: string
  status: 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit'
  statusLabel: string
  started: string
}

interface OfferTradesTableProps {
  trades: OfferTrade[]
  tradeType: 'sell' | 'buy'
  onViewTrade: (id: string) => void
}

export default function OfferTradesTable({ trades, tradeType, onViewTrade }: OfferTradesTableProps) {
  const userColumnLabel = tradeType === 'sell' ? 'BUYER' : 'SELLER'

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Trades from This Offer</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADE ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{userColumnLabel}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AMOUNT</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STARTED</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {trades.map((trade) => (
              <tr key={trade.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => onViewTrade(trade.id)}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{trade.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <UserAvatar
                    name={trade.user.name}
                    initials={trade.user.initials}
                    verified={trade.user.verified}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{trade.amount}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={trade.status} label={trade.statusLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{trade.started}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

