import React from 'react'
import StatusBadge from './StatusBadge'

interface TransactionInfoProps {
  transaction: {
    id: string
    status: 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit'
    statusLabel: string
    currencyPair: string
    exchangeRate: string
    fromCurrency: string
    toCurrency: string
    amountFrom: string
    amountTo: string
    escrowStatus: string
    paymentMethod: string
    timer: string
    created: string
  }
}

export default function TransactionInfo({ transaction }: TransactionInfoProps) {
  const remainingHoursMatch = transaction.timer.match(/^(\d+)h/)
  const remainingHours = remainingHoursMatch ? parseInt(remainingHoursMatch[1], 10) : null
  const isTimerUrgent =
    transaction.timer.includes('remaining') &&
    remainingHours !== null &&
    remainingHours < 10

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaction Information</h2>
      <div className="space-y-4">
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Trade ID</span>
          <span className="text-sm font-medium text-gray-900">#{transaction.id}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Status</span>
          <StatusBadge status={transaction.status} label={transaction.statusLabel} />
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Currency Pair</span>
          <span className="text-sm font-medium text-gray-900">{transaction.currencyPair}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Exchange Rate</span>
          <span className="text-sm font-medium text-gray-900">{transaction.exchangeRate}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Amount ({transaction.fromCurrency})</span>
          <span className="text-sm font-medium text-gray-900">{transaction.amountFrom}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Amount ({transaction.toCurrency})</span>
          <span className="text-sm font-medium text-gray-900">{transaction.amountTo}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Escrow Status</span>
          <span className="text-sm font-medium text-blue-600">{transaction.escrowStatus}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Payment Method</span>
          <span className="text-sm font-medium text-gray-900">{transaction.paymentMethod}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Timer</span>
          <span className={`text-sm font-medium ${isTimerUrgent ? 'text-red-600' : 'text-gray-900'}`}>
            {transaction.timer}
          </span>
        </div>
        <div className="flex justify-between items-center py-2">
          <span className="text-sm text-gray-600">Created</span>
          <span className="text-sm font-medium text-gray-900">{transaction.created}</span>
        </div>
      </div>
    </div>
  )
}
