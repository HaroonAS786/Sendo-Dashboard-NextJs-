import React from 'react'

interface PaymentMethodsCardProps {
  methods: Array<{ name: string; processingTime?: string }>
}

export default function PaymentMethodsCard({ methods }: PaymentMethodsCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods Accepted</h2>
      <div className="flex flex-wrap gap-2">
        {methods.map((method, index) => (
          <span
            key={index}
            className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-md text-sm font-medium"
          >
            {method.name} {method.processingTime && `(${method.processingTime})`}
          </span>
        ))}
      </div>
    </div>
  )
}

