'use client'

import React, { useState } from 'react'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import ToggleSwitch from './ToggleSwitch'

interface PaymentMethod {
  id: string
  name: string
  type: 'instant' | 'bank'
  currencies: string[]
  timer: string
  requiredField: string
  minAmount: string
  maxAmount: string
  enabled: boolean
}

interface PaymentMethodsTabProps {
  instantMethods: PaymentMethod[]
  bankMethods: PaymentMethod[]
  onUpdateMethod: (id: string, field: string, value: string | boolean) => void
  onAddMethod: (type?: 'instant' | 'bank') => void
}

export default function PaymentMethodsTab({ instantMethods, bankMethods, onUpdateMethod, onAddMethod }: PaymentMethodsTabProps) {
  const renderMethodCard = (method: PaymentMethod) => {
    const typeColor = method.type === 'instant' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
    const typeLabel = method.type === 'instant' ? 'INSTANT' : 'BANK TRANSFER'

    return (
      <div key={method.id} className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-gray-900">{method.name}</h4>
            <span className={`px-2 py-1 rounded text-xs font-medium ${typeColor}`}>
              {typeLabel}
            </span>
            <div className="flex gap-1">
              {method.currencies.map((currency) => (
                <span key={currency} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                  {currency}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm text-gray-600 hover:text-gray-900">Edit</button>
            <button
              type="button"
              onClick={() => onUpdateMethod(method.id, 'enabled', !method.enabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                method.enabled ? 'bg-green-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  method.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SettingInput
            label="PAYMENT TIMER"
            value={method.timer}
            onChange={(value) => onUpdateMethod(method.id, 'timer', value)}
            unit="min"
            type="number"
          />
          <SettingInput
            label="REQUIRED FIELD TYPE"
            value={method.requiredField}
            onChange={(value) => onUpdateMethod(method.id, 'requiredField', value)}
            type="text"
          />
          <SettingInput
            label={`MIN TRADE AMOUNT (${method.currencies[0] || 'EUR'})`}
            value={method.minAmount}
            onChange={(value) => onUpdateMethod(method.id, 'minAmount', value)}
            type="number"
          />
          <SettingInput
            label={`MAX TRADE AMOUNT (${method.currencies[0] || 'EUR'})`}
            value={method.maxAmount}
            onChange={(value) => onUpdateMethod(method.id, 'maxAmount', value)}
            type="number"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Instant Payment Methods */}
      <SettingsSection title="Instant Payment Methods (45 min timer)">
        <div className="flex justify-end mb-4">
          <button
            onClick={() => onAddMethod('instant')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
          >
            + Add Payment Method
          </button>
        </div>
        <div className="space-y-4">
          {instantMethods.map(renderMethodCard)}
        </div>
      </SettingsSection>

      {/* Bank Transfer Methods */}
      <SettingsSection title="Bank Transfer Methods (180 min timer)">
        <div className="flex justify-end mb-4">
          <button
            onClick={() => onAddMethod('bank')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
          >
            + Add Payment Method
          </button>
        </div>
        <div className="space-y-4">
          {bankMethods.map(renderMethodCard)}
        </div>
      </SettingsSection>

      {/* Add New Payment Method */}
      <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center bg-blue-50">
        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Add New Payment Method</h3>
        <p className="text-sm text-gray-600 mb-4">Configure a new payment method for users to send/receive funds.</p>
        <button
          onClick={() => onAddMethod()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
        >
          + Add Payment Method
        </button>
      </div>
    </div>
  )
}

