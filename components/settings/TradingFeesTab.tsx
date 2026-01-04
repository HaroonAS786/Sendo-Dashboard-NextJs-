'use client'

import React from 'react'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import ToggleSwitch from './ToggleSwitch'

interface TradingFeesTabProps {
  settings: {
    xafDepositFee: string
    xafWithdrawalFee: string
    tradeFee: string
    dailyTradingLimit: string
    monthlyTradingLimit: string
    yearlyTradingLimit: string
    instantMethodsTimer: string
    bankTransferTimer: string
    autoRefundTimeout: string
    autoBanThreshold: string
    eurRate: string
    usdRate: string
    cadRate: string
    gbpRate: string
    allowNewOffers: boolean
    allowNewTrades: boolean
    allowDeposits: boolean
    allowWithdrawals: boolean
    requireKYCForAll: boolean
  }
  onUpdate: (key: string, value: string | boolean) => void
}

export default function TradingFeesTab({ settings, onUpdate }: TradingFeesTabProps) {
  return (
    <div className="space-y-6">
      {/* Deposit & Withdrawal Fees */}
      <SettingsSection title="Deposit & Withdrawal Fees">
        <SettingInput
          label="XAF Deposit Fee"
          description="Fee charged when users deposit XAF via Mobile Money or Orange Money. Deducted immediately from deposit amount."
          value={settings.xafDepositFee}
          onChange={(value) => onUpdate('xafDepositFee', value)}
          unit="%"
          type="number"
        />
        <SettingInput
          label="XAF Withdrawal Fee"
          description="Fee charged when users withdraw XAF to Mobile Money or Orange Money."
          value={settings.xafWithdrawalFee}
          onChange={(value) => onUpdate('xafWithdrawalFee', value)}
          unit="%"
          type="number"
        />
        <SettingInput
          label="Trade Fee"
          description="Additional fee charged on completed trades (currently 0% - fees only from deposits)."
          value={settings.tradeFee}
          onChange={(value) => onUpdate('tradeFee', value)}
          unit="%"
          type="number"
        />
      </SettingsSection>

      {/* Default AML Limits */}
      <SettingsSection title="Default AML Limits (Per User)">
        <SettingInput
          label="Daily Trading Limit"
          description="Maximum XAF amount a user can trade (buy + sell) within 24 hours."
          value={settings.dailyTradingLimit}
          onChange={(value) => onUpdate('dailyTradingLimit', value)}
          unit="XAF"
          type="number"
        />
        <SettingInput
          label="Monthly Trading Limit"
          description="Maximum XAF amount a user can trade within 30 days."
          value={settings.monthlyTradingLimit}
          onChange={(value) => onUpdate('monthlyTradingLimit', value)}
          unit="XAF"
          type="number"
        />
        <SettingInput
          label="Yearly Trading Limit"
          description="Maximum XAF amount a user can trade within 365 days."
          value={settings.yearlyTradingLimit}
          onChange={(value) => onUpdate('yearlyTradingLimit', value)}
          unit="XAF"
          type="number"
        />
      </SettingsSection>

      {/* Payment Method Timers */}
      <SettingsSection title="Payment Method Timers">
        <SettingInput
          label="Instant Methods (Wise, Revolut, PayPal, etc.)"
          description="Time limit for sender to complete payment via instant transfer methods."
          value={settings.instantMethodsTimer}
          onChange={(value) => onUpdate('instantMethodsTimer', value)}
          unit="minutes"
          type="number"
        />
        <SettingInput
          label="Bank Transfers (SEPA, ACH, EFT)"
          description="Time limit for sender to complete payment via bank transfer methods."
          value={settings.bankTransferTimer}
          onChange={(value) => onUpdate('bankTransferTimer', value)}
          unit="minutes"
          type="number"
        />
      </SettingsSection>

      {/* Dispute Resolution Settings */}
      <SettingsSection title="Dispute Resolution Settings">
        <SettingInput
          label="Auto-Refund Timeout"
          description="If admin doesn't resolve dispute within this timeframe, automatically refund XAF to buyer."
          value={settings.autoRefundTimeout}
          onChange={(value) => onUpdate('autoRefundTimeout', value)}
          unit="hours"
          type="number"
        />
        <SettingInput
          label="Auto-Ban Threshold"
          description="Automatically freeze account if user has this many active disputes."
          value={settings.autoBanThreshold}
          onChange={(value) => onUpdate('autoBanThreshold', value)}
          unit="disputes"
          type="number"
        />
      </SettingsSection>

      {/* Reference Exchange Rates */}
      <SettingsSection
        title="Reference Exchange Rates"
        description="These rates are used to detect suspicious offers ({'>'}10% deviation triggers flag). Update these daily or connect to live API."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">EUR/XAF</label>
              <span className="text-xs text-gray-500">Current: 643.50</span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={settings.eurRate}
                onChange={(e) => onUpdate('eurRate', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
                Update
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">USD/XAF</label>
              <span className="text-xs text-gray-500">Current: 610.00</span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={settings.usdRate}
                onChange={(e) => onUpdate('usdRate', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
                Update
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">CAD/XAF</label>
              <span className="text-xs text-gray-500">Current: 575.00</span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={settings.cadRate}
                onChange={(e) => onUpdate('cadRate', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
                Update
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">GBP/XAF</label>
              <span className="text-xs text-gray-500">Current: 780.00</span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={settings.gbpRate}
                onChange={(e) => onUpdate('gbpRate', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
                Update
              </button>
            </div>
          </div>
        </div>
        <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
          Fetch Latest Rates from API
        </button>
      </SettingsSection>

      {/* Platform Controls */}
      <SettingsSection title="Platform Controls">
        <ToggleSwitch
          label="Allow New Offer Creation"
          description="Enable or disable users from creating new buy/sell offers. Existing offers remain active."
          checked={settings.allowNewOffers}
          onChange={(checked) => onUpdate('allowNewOffers', checked)}
        />
        <ToggleSwitch
          label="Allow New Trades"
          description="Enable or disable users from starting new trades. Use for maintenance mode."
          checked={settings.allowNewTrades}
          onChange={(checked) => onUpdate('allowNewTrades', checked)}
        />
        <ToggleSwitch
          label="Allow Deposits"
          description="Enable or disable XAF deposits. Use during payment provider maintenance."
          checked={settings.allowDeposits}
          onChange={(checked) => onUpdate('allowDeposits', checked)}
        />
        <ToggleSwitch
          label="Allow Withdrawals"
          description="Enable or disable XAF withdrawals. Use for security lockdown if needed."
          checked={settings.allowWithdrawals}
          onChange={(checked) => onUpdate('allowWithdrawals', checked)}
        />
        <ToggleSwitch
          label="Require KYC for All Actions"
          description="Force KYC verification before any money-related action (currently enforced)."
          checked={settings.requireKYCForAll}
          onChange={(checked) => onUpdate('requireKYCForAll', checked)}
        />
      </SettingsSection>
    </div>
  )
}

