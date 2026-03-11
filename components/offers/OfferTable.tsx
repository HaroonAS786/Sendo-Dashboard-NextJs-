import React from 'react'
import UserAvatar from '@/components/transactions/UserAvatar'
import OfferTypeBadge from './OfferTypeBadge'
import OfferStatusBadge from './OfferStatusBadge'
import { useRouter } from 'next/navigation'

export interface Offer {
  id: string
  type: 'sell' | 'buy'
  currency: string
  user: { id: string; name: string; initials: string; verified: boolean }
  pair: string
  rate: string
  rateChange: string
  rateChangeType?: 'positive' | 'negative' | 'warning'
  availableAmount: string
  minAmount: string
  maxAmount: string
  paymentMethod: string
  status: 'active' | 'reserved' | 'flagged'
  statusLabel: string
  isFlagged?: boolean
}

interface OfferTableProps {
  offers: Offer[]
  onView: (id: string) => void
  onSuspend?: (id: string) => void
  onReview?: (id: string) => void
  onRemove?: (id: string) => void
}

export default function OfferTable({ offers, onView, onSuspend, onReview, onRemove }: OfferTableProps) {
  const router = useRouter()

  const handleUserClick = (userId: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent row click if there is one
    router.push(`/users/${userId}`)
  }
  const getRateColor = (changeType?: 'positive' | 'negative' | 'warning') => {
    switch (changeType) {
      case 'positive':
        return 'text-green-600'
      case 'negative':
        return 'text-red-600'
      case 'warning':
        return 'text-yellow-600'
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">OFFER ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">OFFER SIDE</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">USER</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PAIR</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">RATE</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AVAILABLE / LIMITS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PAYMENT METHOD</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {offers.map((offer) => (
              <tr
                key={offer.id}
                className={`hover:bg-gray-50 ${offer.isFlagged ? 'bg-red-50' : ''}`}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{offer.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <OfferTypeBadge type={offer.type} currency={offer.currency} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={(e) => handleUserClick(offer.user.id, e)}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                  >
                  <UserAvatar
                    name={offer.user.name}
                    initials={offer.user.initials}
                    verified={offer.user.verified}
                  />
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{offer.pair}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${getRateColor(offer.rateChangeType)}`}>
                      {offer.rate}
                    </span>
                    <span className={`text-xs font-medium ${getRateColor(offer.rateChangeType)}`}>
                      {offer.rateChange}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex flex-col">
                    <span>{offer.availableAmount}</span>
                    <span className="text-xs text-gray-500">Per trade: {offer.minAmount} - {offer.maxAmount}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{offer.paymentMethod}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <OfferStatusBadge status={offer.status} label={offer.statusLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  {offer.status === 'flagged' ? (
                    <>
                      <button
                        onClick={() => onReview?.(offer.id)}
                        className="px-3 py-1 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 text-xs font-medium"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => onRemove?.(offer.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-xs font-medium"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => onView(offer.id)}
                        className="px-3 py-1 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 text-xs font-medium"
                      >
                        View
                      </button>
                      {/* <button
                        onClick={() => onSuspend?.(offer.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-xs font-medium"
                      >
                        Suspend
                      </button> */}
                    </>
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
