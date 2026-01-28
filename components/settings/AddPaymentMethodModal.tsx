'use client'

import React, { useEffect, useState } from 'react'
import ToggleSwitch from './ToggleSwitch'

export interface PaymentMethodFormValues {
  method: string
  name: string
  category: 'INSTANT' | 'BANK_TRANSFER'
  payment_time_minutes: number
  required_field_type: string
  min_trade_amount: number
  max_trade_amount: number
  trade_currency: string
  min_trade_amount_xaf: number
  max_trade_amount_xaf: number
  supported_currencies: string[]
  requires_kyc: boolean
  kyc_verified_only: boolean
  enable_fees: boolean
  enabled: boolean
}

interface AddPaymentMethodModalProps {
  isOpen: boolean
  mode: 'add' | 'edit'
  initialValues: PaymentMethodFormValues | null
  isSaving?: boolean
  isDeleting?: boolean
  onClose: () => void
  onSave: (data: PaymentMethodFormValues) => void
  onDelete?: () => void
}

const ALL_METHOD_CODES = [
  'WISE',
  'REVOLUT',
  'PAYPAL',
  'VENMO',
  'INTERAC',
  'SEPA',
  'ACH_TRANSFER',
  'EFT_TRANSFER',
  'ZELLE',
  'WALLET',
  'ORANGE_MONEY',
  'MTN_MONEY',
]

const CURRENCY_OPTIONS = ['EUR', 'USD', 'CAD', 'GBP', 'CHF', 'AUD', 'JPY', 'CNY', "XAF"]

export default function AddPaymentMethodModal({
  isOpen,
  mode,
  initialValues,
  isSaving = false,
  isDeleting = false,
  onClose,
  onSave,
  onDelete,
}: AddPaymentMethodModalProps) {
  const [formData, setFormData] = useState<PaymentMethodFormValues | null>(initialValues)

  useEffect(() => {
    if (initialValues && isOpen) {
      setFormData(initialValues)
    }
  }, [initialValues, isOpen])

  if (!isOpen || !formData) return null

  const handleInputChange = (field: keyof PaymentMethodFormValues, value: string | number | boolean) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : prev))
  }

  const handleCurrencyToggle = (currency: string) => {
    setFormData((prev) => {
      if (!prev) return prev
      const exists = prev.supported_currencies.includes(currency)
      return {
        ...prev,
        supported_currencies: exists
          ? prev.supported_currencies.filter((c) => c !== currency)
          : [...prev.supported_currencies, currency],
      }
    })
  }

  const handleSave = () => {
    if (!formData) return
    onSave(formData)
  }

  const headerLabel = mode === 'add' ? 'Add Payment Method' : 'Edit Payment Method'
  const categoryLabel = formData.category === 'INSTANT' ? 'INSTANT' : 'BANK TRANSFER'

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-[9999] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving && !isDeleting) {
          onClose()
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative z-[10000]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">{headerLabel}</h2>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm font-medium">
              {categoryLabel}
            </span>
          </div>
          <button
            onClick={onClose}
            disabled={isSaving || isDeleting}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Backend Method Code</label>
                <select
                  value={formData.method}
                  onChange={(e) => handleInputChange('method', e.target.value)}
                  disabled={mode === 'edit'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                >
                  {ALL_METHOD_CODES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Must match one of the supported backend methods.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Method Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Wise, PayPal, Interac e-Transfer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    handleInputChange('category', e.target.value === 'INSTANT' ? 'INSTANT' : 'BANK_TRANSFER')
                  }
                  disabled={mode === 'edit'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="INSTANT">INSTANT</option>
                  <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Timer (minutes)
                </label>
                <input
                  type="number"
                  value={formData.payment_time_minutes}
                  onChange={(e) =>
                    handleInputChange('payment_time_minutes', parseInt(e.target.value || '0', 10) || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Required Account Fields */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Required Account Fields</h3>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Field Type / Format</label>
              <input
                type="text"
                value={formData.required_field_type}
                onChange={(e) => handleInputChange('required_field_type', e.target.value)}
                placeholder="e.g., IBAN, Email, IBAN + BIC + Bank Name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500">
                Shown to users when they enter payment account details.
              </p>
            </div>
          </div>

          {/* Trading Limits */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Trading Limits</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Trade Amount</label>
                <input
                  type="number"
                  value={formData.min_trade_amount}
                  onChange={(e) =>
                    handleInputChange('min_trade_amount', parseFloat(e.target.value || '0') || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Trade Amount</label>
                <input
                  type="number"
                  value={formData.max_trade_amount}
                  onChange={(e) =>
                    handleInputChange('max_trade_amount', parseFloat(e.target.value || '0') || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trade Currency</label>
                <select
                  value={formData.trade_currency}
                  onChange={(e) => handleInputChange('trade_currency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Amount (XAF)</label>
                <input
                  type="number"
                  value={formData.min_trade_amount_xaf}
                  onChange={(e) =>
                    handleInputChange('min_trade_amount_xaf', parseFloat(e.target.value || '0') || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Amount (XAF)</label>
                <input
                  type="number"
                  value={formData.max_trade_amount_xaf}
                  onChange={(e) =>
                    handleInputChange('max_trade_amount_xaf', parseFloat(e.target.value || '0') || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Supported Currencies */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Supported Currencies</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {CURRENCY_OPTIONS.map((currency) => (
                <label key={currency} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.supported_currencies.includes(currency)}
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
                  <p className="text-xs text-gray-600 mt-1">Users can select this method in trades.</p>
                </div>
                <ToggleSwitch
                  checked={formData.enabled}
                  onChange={(checked) => handleInputChange('enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900">Requires KYC</label>
                  <p className="text-xs text-gray-600 mt-1">
                    Users must have basic identity verification to use this method.
                  </p>
                </div>
                <ToggleSwitch
                  checked={formData.requires_kyc}
                  onChange={(checked) => handleInputChange('requires_kyc', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900">KYC-verified users only</label>
                  <p className="text-xs text-gray-600 mt-1">
                    Restrict this method to fully verified users only.
                  </p>
                </div>
                <ToggleSwitch
                  checked={formData.kyc_verified_only}
                  onChange={(checked) => handleInputChange('kyc_verified_only', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900">Enable fees</label>
                  <p className="text-xs text-gray-600 mt-1">
                    Apply configured platform fees for this payment method.
                  </p>
                </div>
                <ToggleSwitch
                  checked={formData.enable_fees}
                  onChange={(checked) => handleInputChange('enable_fees', checked)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={isSaving || isDeleting}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <div className="flex gap-3">
            {mode === 'edit' && onDelete && (
              <button
                onClick={onDelete}
                disabled={isSaving || isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? 'Deleting...' : 'Delete Method'}
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={isSaving || isDeleting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Saving...' : 'Save Payment Method'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
