'use client'

import React, { useState } from 'react'
import ToggleSwitch from './ToggleSwitch'

interface AddPaymentMethodModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: any) => void
  type?: 'instant' | 'bank'
}

export default function AddPaymentMethodModal({ isOpen, onClose, onSave, type = 'instant' }: AddPaymentMethodModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: type === 'instant' ? 'Instant Payment (45 min timer)' : 'Bank Transfer (180 min timer)',
    timer: type === 'instant' ? '45' : '180',
    description: '',
    fieldType: 'Email Address',
    customFields: [] as Array<{ id: string; name: string }>,
    minTradeAmount: '10',
    maxTradeAmount: '50000',
    primaryCurrency: 'EUR - Euro',
    supportedCurrencies: {
      EUR: true,
      USD: true,
      CAD: false,
      GBP: false,
      CHF: false,
      AUD: false,
      JPY: false,
      CNY: false,
    },
    enabled: true,
    requireAccountVerification: true,
    kycVerifiedOnly: false,
  })

  const [customFieldName, setCustomFieldName] = useState('')

  if (!isOpen) return null

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleCurrencyToggle = (currency: string) => {
    setFormData((prev) => ({
      ...prev,
      supportedCurrencies: {
        ...prev.supportedCurrencies,
        [currency]: !prev.supportedCurrencies[currency as keyof typeof prev.supportedCurrencies],
      },
    }))
  }

  const handleAddCustomField = () => {
    if (customFieldName.trim()) {
      setFormData((prev) => ({
        ...prev,
        customFields: [...prev.customFields, { id: Date.now().toString(), name: customFieldName }],
      }))
      setCustomFieldName('')
    }
  }

  const handleRemoveCustomField = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((field) => field.id !== id),
    }))
  }

  const handleSave = () => {
    onSave(formData)
    onClose()
  }

  const currencies = ['EUR', 'USD', 'CAD', 'GBP', 'CHF', 'AUD', 'JPY', 'CNY']

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-[9999] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative z-[10000]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">Add Payment Method</h2>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm font-medium">
              {type === 'instant' ? 'INSTANT' : 'BANK TRANSFER'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Method Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Venmo, Zelle, Interac e-Transfer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Display name that users will see when selecting payment methods
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => {
                    handleInputChange('category', e.target.value)
                    if (e.target.value.includes('45 min')) {
                      handleInputChange('timer', '45')
                    } else if (e.target.value.includes('180 min')) {
                      handleInputChange('timer', '180')
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Instant Payment (45 min timer)</option>
                  <option>Bank Transfer (180 min timer)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Timer (minutes)
                </label>
                <input
                  type="number"
                  value={formData.timer}
                  onChange={(e) => handleInputChange('timer', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Time allowed for payment confirmation</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Additional information about this payment method..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Required Account Fields */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Required Account Fields</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Field Type</label>
                <select
                  value={formData.fieldType}
                  onChange={(e) => handleInputChange('fieldType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Email Address</option>
                  <option>Phone Number</option>
                  <option>IBAN</option>
                  <option>Account Number</option>
                  <option>Username</option>
                </select>
              </div>

              {formData.customFields.map((field) => (
                <div key={field.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={field.name}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                  />
                  <button
                    onClick={() => handleRemoveCustomField(field.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customFieldName}
                  onChange={(e) => setCustomFieldName(e.target.value)}
                  placeholder="Field name (e.g., 'Institution Number')"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleAddCustomField}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Custom Field
                </button>
              </div>
            </div>
          </div>

          {/* Trading Limits */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Trading Limits</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Trade Amount</label>
                <input
                  type="number"
                  value={formData.minTradeAmount}
                  onChange={(e) => handleInputChange('minTradeAmount', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Trade Amount</label>
                <input
                  type="number"
                  value={formData.maxTradeAmount}
                  onChange={(e) => handleInputChange('maxTradeAmount', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Currency</label>
                <select
                  value={formData.primaryCurrency}
                  onChange={(e) => handleInputChange('primaryCurrency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>EUR - Euro</option>
                  <option>USD - US Dollar</option>
                  <option>CAD - Canadian Dollar</option>
                  <option>GBP - British Pound</option>
                  <option>CHF - Swiss Franc</option>
                  <option>AUD - Australian Dollar</option>
                  <option>JPY - Japanese Yen</option>
                  <option>CNY - Chinese Yuan</option>
                </select>
              </div>
            </div>
          </div>

          {/* Supported Currencies */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Supported Currencies</h3>
            <div className="grid grid-cols-4 gap-4">
              {currencies.map((currency) => (
                <label key={currency} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.supportedCurrencies[currency as keyof typeof formData.supportedCurrencies]}
                    onChange={() => handleCurrencyToggle(currency)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{currency}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Method Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Method Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900">Enable this payment method</label>
                  <p className="text-xs text-gray-600 mt-1">Users will be able to use this method for trading</p>
                </div>
                <ToggleSwitch
                  checked={formData.enabled}
                  onChange={(checked) => handleInputChange('enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900">Require account verification</label>
                  <p className="text-xs text-gray-600 mt-1">Users must verify their payment account before using</p>
                </div>
                <ToggleSwitch
                  checked={formData.requireAccountVerification}
                  onChange={(checked) => handleInputChange('requireAccountVerification', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900">Allow for KYC-verified users only</label>
                  <p className="text-xs text-gray-600 mt-1">Restrict to users who completed identity verification</p>
                </div>
                <ToggleSwitch
                  checked={formData.kycVerifiedOnly}
                  onChange={(checked) => handleInputChange('kycVerifiedOnly', checked)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Delete Method
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Save Payment Method
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

