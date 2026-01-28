'use client'

import React, { useState, useEffect, useMemo } from 'react'
import useSWR from 'swr'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import ToggleSwitch from './ToggleSwitch'
import {
  getTradingFeesSettings,
  updateTradingFeesSettings,
  fetchLatestExchangeRates,
  updateExchangeRate,
  type TradingFeesSettings,
  type ExchangeRate,
} from '@/src/api/settings'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

interface TradingFeesTabProps {
  // No props needed - component is self-contained
}

export default function TradingFeesTab({}: TradingFeesTabProps) {
  // Fetch initial data
  const {
    data: initialData,
    error: fetchError,
    isLoading: isLoadingData,
    mutate: refetchData,
  } = useSWR('/admin/settings/trading-fees', getTradingFeesSettings, swrConfig)

  // State for current values (what user sees/edits)
  const [currentValues, setCurrentValues] = useState<Partial<TradingFeesSettings>>({})
  // State for original values (from backend)
  const [originalValues, setOriginalValues] = useState<Partial<TradingFeesSettings>>({})
  // State for exchange rates (separate management)
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
  const [originalExchangeRates, setOriginalExchangeRates] = useState<ExchangeRate[]>([])

  // Loading states
  const [isSaving, setIsSaving] = useState(false)
  const [isFetchingRates, setIsFetchingRates] = useState(false)
  const [updatingRate, setUpdatingRate] = useState<string | null>(null)

  // Initialize values when data is fetched
  useEffect(() => {
    if (initialData) {
      const {
        exchange_rates,
        xaf_deposit_fee,
        xaf_withdrawal_fee,
        trade_fee,
        daily_trading_limit,
        monthly_trading_limit,
        yearly_trading_limit,
        instant_payment_timer,
        bank_transfer_timer,
        auto_refund_timeout,
        auto_hire_threshold,
        allow_offer_creation,
        allow_trades,
        allow_deposits,
        allow_withdrawals,
        require_kyc_all_actions,
      } = initialData

      // Set original and current values
      const values = {
        xaf_deposit_fee,
        xaf_withdrawal_fee,
        trade_fee,
        daily_trading_limit,
        monthly_trading_limit,
        yearly_trading_limit,
        instant_payment_timer,
        bank_transfer_timer,
        auto_refund_timeout,
        auto_hire_threshold,
        allow_offer_creation,
        allow_trades,
        allow_deposits,
        allow_withdrawals,
        require_kyc_all_actions,
      }

      setOriginalValues(values)
      setCurrentValues(values)
      setExchangeRates(exchange_rates || [])
      setOriginalExchangeRates(exchange_rates || [])
    }
  }, [initialData])

  // Get exchange rate by currency pair
  const getExchangeRate = (pair: string): number => {
    const rate = exchangeRates.find((r) => r.currency_pair === pair)
    return rate?.rate || 0
  }

  // Get exchange rate last updated info
  const getExchangeRateInfo = (pair: string): { lastUpdated: string; hoursAgo: number } => {
    const rate = exchangeRates.find((r) => r.currency_pair === pair)
    return {
      lastUpdated: rate?.last_updated || '',
      hoursAgo: rate?.hours_ago || 0,
    }
  }

  // Check if there are any changes (only for regular settings, not exchange rates)
  // Exchange rates are saved immediately via their individual Update buttons
  const hasChanges = useMemo(() => {
    return Object.keys(currentValues).some((key) => {
      const current = currentValues[key as keyof typeof currentValues]
      const original = originalValues[key as keyof typeof originalValues]
      return current !== original
    })
  }, [currentValues, originalValues])

  // Update a regular setting value
  const handleUpdate = (key: string, value: string | boolean) => {
    setCurrentValues((prev) => ({
      ...prev,
      [key]: typeof value === 'boolean' ? value : parseFloat(value as string) || 0,
    }))
  }

  // Update an exchange rate value (local only, not saved until Update button is clicked)
  const handleExchangeRateChange = (pair: string, value: string) => {
    const numValue = parseFloat(value) || 0
    setExchangeRates((prev) =>
      prev.map((rate) =>
        rate.currency_pair === pair ? { ...rate, rate: numValue } : rate
      )
    )
  }

  // Handle individual exchange rate update
  const handleUpdateExchangeRate = async (pair: string) => {
    const rate = exchangeRates.find((r) => r.currency_pair === pair)
    if (!rate) return

    setUpdatingRate(pair)
    try {
      const updated = await updateExchangeRate(pair, { rate: rate.rate })
      
      // Update both current and original exchange rates
      setExchangeRates((prev) =>
        prev.map((r) => (r.currency_pair === pair ? updated : r))
      )
      setOriginalExchangeRates((prev) =>
        prev.map((r) => (r.currency_pair === pair ? updated : r))
      )
      
      toast.success(`${pair} rate updated successfully`)
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || `Failed to update ${pair} rate`
      toast.error(errorMessage)
    } finally {
      setUpdatingRate(null)
    }
  }

  // Handle fetch latest rates
  const handleFetchLatestRates = async () => {
    setIsFetchingRates(true)
    try {
      const latestRates = await fetchLatestExchangeRates()
      setExchangeRates(latestRates)
      setOriginalExchangeRates(latestRates)
      toast.success('Exchange rates fetched successfully')
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to fetch latest rates'
      toast.error(errorMessage)
    } finally {
      setIsFetchingRates(false)
    }
  }

  // Handle save all settings
  const handleSave = async () => {
    if (!hasChanges) {
      toast.info('No changes to save')
      return
    }

    setIsSaving(true)
    try {
      // Build update payload with only changed fields
      const updatePayload: any = {}
      
      // Check each field for changes
      Object.keys(currentValues).forEach((key) => {
        const current = currentValues[key as keyof typeof currentValues]
        const original = originalValues[key as keyof typeof originalValues]
        if (current !== original) {
      // Map frontend keys to backend keys
          const backendKey = key
          updatePayload[backendKey] = current
        }
      })

      // Update settings
      if (Object.keys(updatePayload).length > 0) {
        await updateTradingFeesSettings(updatePayload)
      }

      // Refresh data to get latest from backend
      await refetchData()
      
      toast.success('Settings saved successfully')
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to save settings'
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle discard changes (only for regular settings, exchange rates are saved immediately)
  const handleDiscard = () => {
    setCurrentValues({ ...originalValues })
    toast.info('Changes discarded')
  }

  // Loading state
  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Loading settings...</p>
      </div>
    )
  }

  // Error state
  if (fetchError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading settings. Please try again.</p>
      </div>
    )
  }

  // No data state
  if (!initialData || Object.keys(currentValues).length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">No settings data available.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Deposit & Withdrawal Fees */}
      <SettingsSection title="Deposit & Withdrawal Fees">
        <SettingInput
          label="XAF Deposit Fee"
          description="Fee charged when users deposit XAF via Mobile Money or Orange Money. Deducted immediately from deposit amount."
          value={String(currentValues.xaf_deposit_fee || 0)}
          onChange={(value) => handleUpdate('xaf_deposit_fee', value)}
          unit="%"
          type="number"
        />
        <SettingInput
          label="XAF Withdrawal Fee"
          description="Fee charged when users withdraw XAF to Mobile Money or Orange Money."
          value={String(currentValues.xaf_withdrawal_fee || 0)}
          onChange={(value) => handleUpdate('xaf_withdrawal_fee', value)}
          unit="%"
          type="number"
        />
        <SettingInput
          label="Trade Fee"
          description="Additional fee charged on completed trades (currently 0% - fees only from deposits)."
          value={String(currentValues.trade_fee || 0)}
          onChange={(value) => handleUpdate('trade_fee', value)}
          unit="%"
          type="number"
        />
      </SettingsSection>

      {/* Default AML Limits */}
      <SettingsSection title="Default AML Limits (Per User)">
        <SettingInput
          label="Daily Trading Limit"
          description="Maximum XAF amount a user can trade (buy + sell) within 24 hours."
          value={String(currentValues.daily_trading_limit || 0)}
          onChange={(value) => handleUpdate('daily_trading_limit', value)}
          unit="XAF"
          type="number"
        />
        <SettingInput
          label="Monthly Trading Limit"
          description="Maximum XAF amount a user can trade within 30 days."
          value={String(currentValues.monthly_trading_limit || 0)}
          onChange={(value) => handleUpdate('monthly_trading_limit', value)}
          unit="XAF"
          type="number"
        />
        <SettingInput
          label="Yearly Trading Limit"
          description="Maximum XAF amount a user can trade within 365 days."
          value={String(currentValues.yearly_trading_limit || 0)}
          onChange={(value) => handleUpdate('yearly_trading_limit', value)}
          unit="XAF"
          type="number"
        />
      </SettingsSection>

      {/* Payment Method Timers */}
      <SettingsSection title="Payment Method Timers">
        <SettingInput
          label="Instant Methods (Wise, Revolut, PayPal, etc.)"
          description="Time limit for sender to complete payment via instant transfer methods."
          value={String(currentValues.instant_payment_timer || 0)}
          onChange={(value) => handleUpdate('instant_payment_timer', value)}
          unit="minutes"
          type="number"
        />
        <SettingInput
          label="Bank Transfers (SEPA, ACH, EFT)"
          description="Time limit for sender to complete payment via bank transfer methods."
          value={String(currentValues.bank_transfer_timer || 0)}
          onChange={(value) => handleUpdate('bank_transfer_timer', value)}
          unit="minutes"
          type="number"
        />
      </SettingsSection>

      {/* Dispute Resolution Settings */}
      <SettingsSection title="Dispute Resolution Settings">
        <SettingInput
          label="Auto-Refund Timeout"
          description="If admin doesn't resolve dispute within this timeframe, automatically refund XAF to buyer."
          value={String(currentValues.auto_refund_timeout || 0)}
          onChange={(value) => handleUpdate('auto_refund_timeout', value)}
          unit="hours"
          type="number"
        />
        <SettingInput
          label="Auto-Ban Threshold"
          description="Automatically freeze account if user has this many active disputes."
          value={String(currentValues.auto_hire_threshold || 0)}
          onChange={(value) => handleUpdate('auto_hire_threshold', value)}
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
          {/* EUR/XAF */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">EUR/XAF</label>
              <span className="text-xs text-gray-500">
                Current: {getExchangeRate('EUR/XAF').toFixed(2)}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={getExchangeRate('EUR/XAF')}
                onChange={(e) => handleExchangeRateChange('EUR/XAF', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                disabled={updatingRate === 'EUR/XAF'}
              />
              <button 
                onClick={() => handleUpdateExchangeRate('EUR/XAF')}
                disabled={updatingRate === 'EUR/XAF'}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updatingRate === 'EUR/XAF' ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>

          {/* USD/XAF */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">USD/XAF</label>
              <span className="text-xs text-gray-500">
                Current: {getExchangeRate('USD/XAF').toFixed(2)}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={getExchangeRate('USD/XAF')}
                onChange={(e) => handleExchangeRateChange('USD/XAF', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                disabled={updatingRate === 'USD/XAF'}
              />
              <button 
                onClick={() => handleUpdateExchangeRate('USD/XAF')}
                disabled={updatingRate === 'USD/XAF'}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updatingRate === 'USD/XAF' ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>

          {/* CAD/XAF */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">CAD/XAF</label>
              <span className="text-xs text-gray-500">
                Current: {getExchangeRate('CAD/XAF').toFixed(2)}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={getExchangeRate('CAD/XAF')}
                onChange={(e) => handleExchangeRateChange('CAD/XAF', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                disabled={updatingRate === 'CAD/XAF'}
              />
              <button 
                onClick={() => handleUpdateExchangeRate('CAD/XAF')}
                disabled={updatingRate === 'CAD/XAF'}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updatingRate === 'CAD/XAF' ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>

          {/* GBP/XAF */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">GBP/XAF</label>
              <span className="text-xs text-gray-500">
                Current: {getExchangeRate('GBP/XAF').toFixed(2)}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={getExchangeRate('GBP/XAF')}
                onChange={(e) => handleExchangeRateChange('GBP/XAF', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                disabled={updatingRate === 'GBP/XAF'}
              />
              <button 
                onClick={() => handleUpdateExchangeRate('GBP/XAF')}
                disabled={updatingRate === 'GBP/XAF'}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updatingRate === 'GBP/XAF' ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>
        </div>
        <button 
          onClick={handleFetchLatestRates}
          disabled={isFetchingRates}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isFetchingRates ? 'Fetching...' : 'Fetch Latest Rates from API'}
        </button>
      </SettingsSection>

      {/* Platform Controls */}
      <SettingsSection title="Platform Controls">
        <ToggleSwitch
          label="Allow New Offer Creation"
          description="Enable or disable users from creating new buy/sell offers. Existing offers remain active."
          checked={currentValues.allow_offer_creation ?? false}
          onChange={(checked) => handleUpdate('allow_offer_creation', checked)}
        />
        <ToggleSwitch
          label="Allow New Trades"
          description="Enable or disable users from starting new trades. Use for maintenance mode."
          checked={currentValues.allow_trades ?? false}
          onChange={(checked) => handleUpdate('allow_trades', checked)}
        />
        <ToggleSwitch
          label="Allow Deposits"
          description="Enable or disable XAF deposits. Use during payment provider maintenance."
          checked={currentValues.allow_deposits ?? false}
          onChange={(checked) => handleUpdate('allow_deposits', checked)}
        />
        <ToggleSwitch
          label="Allow Withdrawals"
          description="Enable or disable XAF withdrawals. Use for security lockdown if needed."
          checked={currentValues.allow_withdrawals ?? false}
          onChange={(checked) => handleUpdate('allow_withdrawals', checked)}
        />
        <ToggleSwitch
          label="Require KYC for All Actions"
          description="Force KYC verification before any money-related action (currently enforced)."
          checked={currentValues.require_kyc_all_actions ?? false}
          onChange={(checked) => handleUpdate('require_kyc_all_actions', checked)}
        />
      </SettingsSection>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={handleDiscard}
          disabled={!hasChanges || isSaving}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Discard Changes
          </button>
          <button
            onClick={handleSave}
          disabled={!hasChanges || isSaving}
          className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
            <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Saving...
            </span>
            ) : (
              'Save All Settings'
            )}
          </button>
        </div>
    </div>
  )
}
