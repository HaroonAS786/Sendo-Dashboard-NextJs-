'use client'

import React, { useState } from 'react'
import TradingFeesTab from '@/components/settings/TradingFeesTab'
import AMLComplianceTab from '@/components/settings/AMLComplianceTab'
import PaymentMethodsTab from '@/components/settings/PaymentMethodsTab'
import NotificationsTab from '@/components/settings/NotificationsTab'
import AddPaymentMethodModal from '@/components/settings/AddPaymentMethodModal'

type TabType = 'trading' | 'aml' | 'payment' | 'notifications'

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

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('trading')
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false)
  const [paymentMethodType, setPaymentMethodType] = useState<'instant' | 'bank'>('instant')
  const [settings, setSettings] = useState({
    // Trading & Fees
    xafDepositFee: '1.5',
    xafWithdrawalFee: '0',
    tradeFee: '0',
    dailyTradingLimit: '10000000',
    monthlyTradingLimit: '50000000',
    yearlyTradingLimit: '100000000',
    instantMethodsTimer: '45',
    bankTransferTimer: '180',
    autoRefundTimeout: '48',
    autoBanThreshold: '4',
    eurRate: '643.50',
    usdRate: '610.00',
    cadRate: '575.00',
    gbpRate: '780.00',
    allowNewOffers: true,
    allowNewTrades: true,
    allowDeposits: true,
    allowWithdrawals: true,
    requireKYCForAll: true,
    // AML & Compliance
    requireKYCForTrading: true,
    requireKYCForDeposits: true,
    requireKYCForWithdrawals: true,
    autoRejectSuspiciousDocs: true,
    standardDailyLimit: '10000000',
    standardMonthlyLimit: '50000000',
    standardYearlyLimit: '100000000',
    verifiedBusinessDailyLimit: '50000000',
    verifiedBusinessMonthlyLimit: '500000000',
    verifiedBusinessYearlyLimit: '2000000000',
    premiumTraderDailyLimit: '100000000',
    premiumTraderMonthlyLimit: '1000000000',
    premiumTraderYearlyLimit: '5000000000',
    rapidDepositAlert: '5',
    rapidWithdrawalAlert: '3',
    highCancellationRate: '40',
    multipleAccountDetection: true,
    unusualTradeVolume: '300',
    autoGenerateMonthlyReports: true,
    transactionThreshold: '10000000',
    suspiciousActivityEmailAlerts: true,
    // Notifications
    adminAlerts: {
      newDispute: { email: true, inApp: true },
      criticalDispute: { email: true, inApp: true },
      fraudAlert: { email: true, inApp: true },
      highValueTransaction: { email: true, inApp: true },
      failedDepositWithdrawal: { email: false, inApp: true },
      userApproachingAMLLimit: { email: false, inApp: true },
      flaggedOfferRateDeviation: { email: false, inApp: true },
    },
    userNotifications: {
      tradeStarted: { email: true, inApp: true },
      paymentMarked: { email: true, inApp: true },
      escrowReleased: { email: true, inApp: true },
      timerExpiringSoon: { email: false, inApp: true },
      tradeCancelled: { email: true, inApp: true },
      depositConfirmed: { email: true, inApp: true },
      withdrawalProcessed: { email: true, inApp: true },
      newMessageInChat: { email: false, inApp: true },
    },
    adminEmails: ['hermann@velro.app', 'admin@p2pexchange.com', 'compliance@p2pexchange.com'],
    fromEmail: 'noreply@p2pexchange.com',
    fromName: 'P2P Exchange',
    timerWarningThreshold: '10',
    disputeUrgencyAlert: '12',
    dailySummaryReport: true,
  })

  const [paymentMethods] = useState<{ instant: PaymentMethod[]; bank: PaymentMethod[] }>({
    instant: [
      {
        id: 'wise',
        name: 'Wise',
        type: 'instant',
        currencies: ['EUR', 'USD', 'GBP'],
        timer: '45',
        requiredField: 'IBAN',
        minAmount: '10',
        maxAmount: '50000',
        enabled: true,
      },
      {
        id: 'revolut',
        name: 'Revolut',
        type: 'instant',
        currencies: ['EUR', 'USD', 'GBP', 'CHF'],
        timer: '45',
        requiredField: 'IBAN',
        minAmount: '10',
        maxAmount: '30000',
        enabled: true,
      },
      {
        id: 'paypal',
        name: 'PayPal',
        type: 'instant',
        currencies: ['USD', 'EUR'],
        timer: '45',
        requiredField: 'Email',
        minAmount: '10',
        maxAmount: '25000',
        enabled: true,
      },
      {
        id: 'venmo',
        name: 'Venmo',
        type: 'instant',
        currencies: ['USD'],
        timer: '45',
        requiredField: 'Email',
        minAmount: '10',
        maxAmount: '5000',
        enabled: true,
      },
      {
        id: 'interac',
        name: 'Interac e-Transfer',
        type: 'instant',
        currencies: ['CAD'],
        timer: '45',
        requiredField: 'Email',
        minAmount: '10',
        maxAmount: '10000',
        enabled: true,
      },
      {
        id: 'zelle',
        name: 'Zelle',
        type: 'instant',
        currencies: ['USD'],
        timer: '45',
        requiredField: 'Email',
        minAmount: '10',
        maxAmount: '5000',
        enabled: true,
      },
    ],
    bank: [
      {
        id: 'sepa',
        name: 'SEPA Transfer',
        type: 'bank',
        currencies: ['EUR'],
        timer: '180',
        requiredField: 'IBAN + BIC + Bank Name',
        minAmount: '50',
        maxAmount: '100000',
        enabled: true,
      },
      {
        id: 'ach',
        name: 'ACH Transfer (USD)',
        type: 'bank',
        currencies: ['USD'],
        timer: '180',
        requiredField: 'Account # + Routing # + Bank Name',
        minAmount: '50',
        maxAmount: '100000',
        enabled: true,
      },
      {
        id: 'eft',
        name: 'EFT (Canada)',
        type: 'bank',
        currencies: ['CAD'],
        timer: '180',
        requiredField: 'Account # + Institution # + Transit # + Bank Name',
        minAmount: '50',
        maxAmount: '100000',
        enabled: true,
      },
    ],
  })

  const handleUpdate = (key: string, value: string | boolean | any) => {
    if (key.includes('.')) {
      const [category, subKey] = key.split('.')
      setSettings((prev) => {
        const categoryValue = prev[category as keyof typeof prev] as any
        return {
          ...prev,
          [category]: {
            ...categoryValue,
            [subKey]: value,
          },
        }
      })
    } else {
      setSettings((prev) => ({ ...prev, [key]: value }))
    }
  }

  const handleUpdatePaymentMethod = (id: string, field: string, value: string | boolean) => {
    console.log('Update payment method:', id, field, value)
    // In real app, update payment methods state
  }

  const handleAddPaymentMethod = (type?: 'instant' | 'bank') => {
    setPaymentMethodType(type || 'instant')
    setIsAddPaymentModalOpen(true)
  }

  const handleSavePaymentMethod = (data: any) => {
    console.log('Save payment method:', data)
    // In real app, save the payment method to state/API
    setIsAddPaymentModalOpen(false)
  }

  const handleReset = () => {
    console.log('Reset to defaults')
  }

  const handleSave = () => {
    console.log('Save all changes', settings)
  }

  const handleDiscard = () => {
    console.log('Discard changes')
  }

  const tabs = [
    { id: 'trading' as TabType, label: 'Trading & Fees' },
    { id: 'aml' as TabType, label: 'AML & Compliance' },
    { id: 'payment' as TabType, label: 'Payment Methods' },
    { id: 'notifications' as TabType, label: 'Notifications' },
  ]

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Reset to Defaults
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Save All Changes
          </button>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
        <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        <p className="text-sm text-red-800">
          Configuration Changes Require Admin Approval. Changes to critical settings (fees, limits, timers) must be approved by a Super Admin before taking effect.
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'trading' && <TradingFeesTab settings={settings} onUpdate={handleUpdate} />}
        {activeTab === 'aml' && <AMLComplianceTab settings={settings} onUpdate={handleUpdate} />}
        {activeTab === 'payment' && (
          <PaymentMethodsTab
            instantMethods={paymentMethods.instant}
            bankMethods={paymentMethods.bank}
            onUpdateMethod={handleUpdatePaymentMethod}
            onAddMethod={(type) => handleAddPaymentMethod(type)}
          />
        )}
        {activeTab === 'notifications' && <NotificationsTab settings={settings} onUpdate={handleUpdate} />}
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
        <button
          onClick={handleDiscard}
          className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Discard Changes
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Save All Settings
        </button>
      </div>

      {/* Add Payment Method Modal */}
      <AddPaymentMethodModal
        isOpen={isAddPaymentModalOpen}
        onClose={() => setIsAddPaymentModalOpen(false)}
        onSave={handleSavePaymentMethod}
        type={paymentMethodType}
      />
    </div>
  )
}
