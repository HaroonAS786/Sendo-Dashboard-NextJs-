import React from 'react'
import UserAvatar from './UserAvatar'

interface PaymentDetails {
  type: string
  account: string
  iban: string
}

interface Participant {
  name: string
  initials: string
  verified: boolean
  email: string
  paymentDetails: PaymentDetails
}

interface ParticipantsProps {
  seller?: Participant
  buyer?: Participant
  fromCurrency?: string
}

export default function Participants({ seller, buyer, fromCurrency }: ParticipantsProps) {
  const currency = fromCurrency || 'N/A'
  return (
    <div className="bg-gray-100 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Participants</h3>

      {/* Seller */}
      <div className="mb-6">
        <p className="text-xs font-medium text-gray-500 uppercase mb-3">SELLER (SENDING {currency})</p>
        <div className="bg-white rounded-lg p-4 mb-3">
          <div className="flex items-center gap-3 mb-3">
            {seller?.initials && (
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                {seller?.initials}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900">{seller?.name}</span>
                {seller?.verified && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                    Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500">{seller?.email}</p>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-3 mt-3">
            <p className="text-xs font-medium text-gray-500 uppercase mb-2">PAYMENT DETAILS</p>
            <div className="space-y-1">
              <p className="text-sm text-gray-900">{seller?.paymentDetails.type}</p>
              <p className="text-sm text-gray-600">Account: {seller?.paymentDetails.account}</p>
              <p className="text-sm text-gray-600">IBAN: {seller?.paymentDetails.iban}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Buyer */}
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase mb-3">BUYER (RECEIVING {currency})</p>
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            {buyer?.initials && (
              <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-semibold">
                {buyer?.initials}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900">{buyer?.name}</span>
                {buyer?.verified && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                    Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500">{buyer?.email}</p>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-3 mt-3">
            <p className="text-xs font-medium text-gray-500 uppercase mb-2">PAYMENT DETAILS</p>
            <div className="space-y-1">
              <p className="text-sm text-gray-900">{buyer?.paymentDetails.type}</p>
              <p className="text-sm text-gray-600">Account: {buyer?.paymentDetails.account}</p>
              <p className="text-sm text-gray-600">IBAN: {buyer?.paymentDetails.iban}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

