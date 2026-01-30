'use client'

import React, { useState } from 'react'
import TradingFeesTab from '@/components/settings/TradingFeesTab'
import AMLComplianceTab from '@/components/settings/AMLComplianceTab'
import PaymentMethodsTab from '@/components/settings/PaymentMethodsTab'
import NotificationsTab from '@/components/settings/NotificationsTab'
import CreateAdminTab from '@/components/settings/CreateAdminTab'

type TabType = 'trading' | 'aml' | 'payment' | 'notifications' | 'admins'

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('trading')


  const tabs = [
    { id: 'trading' as TabType, label: 'Trading & Fees' },
    { id: 'aml' as TabType, label: 'AML & Compliance' },
    { id: 'payment' as TabType, label: 'Payment Methods' },
    { id: 'notifications' as TabType, label: 'Notifications' },
    { id: 'admins' as TabType, label: 'Create Admin' },
  ]

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
        {/* <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Reset to Defaults
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors"
          >
            Save All Changes
          </button>
        </div> */}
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
        {activeTab === 'trading' && <TradingFeesTab />}
        {activeTab === 'aml' && <AMLComplianceTab />}
        {activeTab === 'payment' && <PaymentMethodsTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
        {activeTab === 'admins' && <CreateAdminTab />}
      </div>

    </div>
  )
}
