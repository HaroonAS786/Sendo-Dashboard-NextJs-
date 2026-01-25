'use client'

import React, { useState, useEffect, useMemo } from 'react'
import useSWR from 'swr'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import ToggleSwitch from './ToggleSwitch'
import {
  getAMLComplianceSettings,
  updateAMLComplianceSettings,
  type AMLComplianceSettings,
} from '@/src/api/settings'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

interface AMLComplianceTabProps {
  // No props needed - component is self-contained
}

export default function AMLComplianceTab({}: AMLComplianceTabProps) {
  // Fetch initial data
  const {
    data: initialData,
    error: fetchError,
    isLoading: isLoadingData,
    mutate: refetchData,
  } = useSWR('/admin/settings/aml-compliance', getAMLComplianceSettings, swrConfig)

  // State for current values (what user sees/edits)
  const [currentValues, setCurrentValues] = useState<AMLComplianceSettings | null>(null)
  // State for original values (from backend)
  const [originalValues, setOriginalValues] = useState<AMLComplianceSettings | null>(null)

  // Loading states
  const [isSaving, setIsSaving] = useState(false)

  // Initialize values when data is fetched
  useEffect(() => {
    if (initialData) {
      setOriginalValues(initialData)
      setCurrentValues(JSON.parse(JSON.stringify(initialData))) // Deep copy
    }
  }, [initialData])

  // Check if there are any changes
  const hasChanges = useMemo(() => {
    if (!currentValues || !originalValues) return false
    return JSON.stringify(currentValues) !== JSON.stringify(originalValues)
  }, [currentValues, originalValues])

  // Update a setting value
  const handleUpdate = (key: keyof AMLComplianceSettings, value: any) => {
    if (!currentValues) return
    setCurrentValues((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  // Update nested AML limit
  const handleUpdateAMLLimit = (
    tier: 'standard_user' | 'verified_business' | 'premium_trader',
    period: 'daily' | 'monthly' | 'yearly',
    value: string
  ) => {
    if (!currentValues) return
    const numValue = parseFloat(value) || 0
    setCurrentValues((prev) =>
      prev
        ? {
            ...prev,
            aml_limits: {
              ...prev.aml_limits,
              [tier]: {
                ...prev.aml_limits[tier],
                [period]: numValue,
              },
            },
          }
        : prev
    )
  }

  // Handle save all settings
  const handleSave = async () => {
    if (!hasChanges || !currentValues) {
      toast.info('No changes to save')
      return
    }

    setIsSaving(true)
    try {
      // Send all data to backend
      await updateAMLComplianceSettings(currentValues)

      // Refresh data to get latest from backend
      await refetchData()

      toast.success('AML Compliance settings saved successfully')
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to save settings'
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle discard changes
  const handleDiscard = () => {
    if (originalValues) {
      setCurrentValues(JSON.parse(JSON.stringify(originalValues)))
      toast.info('Changes discarded')
    }
  }

  // Loading state
  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Loading AML Compliance settings...</p>
      </div>
    )
  }

  // Error state
  if (fetchError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading AML Compliance settings. Please try again.</p>
      </div>
    )
  }

  // No data state
  if (!currentValues) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">No AML Compliance settings data available.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* User Verification Requirements */}
      <SettingsSection title="User Verification Requirements">
        <ToggleSwitch
          label="Require KYC for Trading"
          description="Force users to complete KYC verification before creating offers or starting trades."
          checked={currentValues.require_kyc_trading}
          onChange={(checked) => handleUpdate('require_kyc_trading', checked)}
        />
        <ToggleSwitch
          label="Require KYC for Deposits"
          description="Force users to complete KYC before depositing XAF into their wallet."
          checked={currentValues.require_kyc_deposits}
          onChange={(checked) => handleUpdate('require_kyc_deposits', checked)}
        />
        <ToggleSwitch
          label="Require KYC for Withdrawals"
          description="Force users to complete KYC before withdrawing XAF from platform."
          checked={currentValues.require_kyc_withdrawals}
          onChange={(checked) => handleUpdate('require_kyc_withdrawals', checked)}
        />
        <ToggleSwitch
          label="Auto-Reject Suspicious Documents"
          description="Automatically reject KYC applications that fail Sumsub fraud checks."
          checked={currentValues.auto_reject_suspicious_docs}
          onChange={(checked) => handleUpdate('auto_reject_suspicious_docs', checked)}
        />
      </SettingsSection>

      {/* AML Limit Tiers */}
      <SettingsSection
        title="AML Limit Tiers"
        description="Configure different limit tiers for different user verification levels. Higher verification = higher limits."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Standard User */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Standard User</h4>
            <div className="space-y-3">
              <div className="text-xs text-gray-600 mb-2">Daily (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.standard_user.daily || 0)}
                onChange={(value) => handleUpdateAMLLimit('standard_user', 'daily', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Monthly (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.standard_user.monthly || 0)}
                onChange={(value) => handleUpdateAMLLimit('standard_user', 'monthly', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Yearly (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.standard_user.yearly || 0)}
                onChange={(value) => handleUpdateAMLLimit('standard_user', 'yearly', value)}
                type="number"
              />
            </div>
          </div>

          {/* Verified Business */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Verified Business</h4>
            <div className="space-y-3">
              <div className="text-xs text-gray-600 mb-2">Daily (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.verified_business.daily || 0)}
                onChange={(value) => handleUpdateAMLLimit('verified_business', 'daily', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Monthly (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.verified_business.monthly || 0)}
                onChange={(value) => handleUpdateAMLLimit('verified_business', 'monthly', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Yearly (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.verified_business.yearly || 0)}
                onChange={(value) => handleUpdateAMLLimit('verified_business', 'yearly', value)}
                type="number"
              />
            </div>
          </div>

          {/* Premium Trader */}
          <div className="border-2 border-orange-500 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Premium Trader</h4>
            <div className="space-y-3">
              <div className="text-xs text-gray-600 mb-2">Daily (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.premium_trader.daily || 0)}
                onChange={(value) => handleUpdateAMLLimit('premium_trader', 'daily', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Monthly (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.premium_trader.monthly || 0)}
                onChange={(value) => handleUpdateAMLLimit('premium_trader', 'monthly', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Yearly (XAF)</div>
              <SettingInput
                label=""
                value={String(currentValues.aml_limits.premium_trader.yearly || 0)}
                onChange={(value) => handleUpdateAMLLimit('premium_trader', 'yearly', value)}
                type="number"
              />
            </div>
          </div>
        </div>
      </SettingsSection>

      {/* Fraud Detection Thresholds */}
      <SettingsSection title="Fraud Detection Thresholds">
        <SettingInput
          label="Rapid Deposit Alert"
          description="Flag user if they make multiple deposits within short timeframe."
          value={String(currentValues.rapid_deposit_alert || 0)}
          onChange={(value) => handleUpdate('rapid_deposit_alert', parseFloat(value) || 0)}
          unit="deposits / hour"
          type="number"
        />
        <SettingInput
          label="Rapid Withdrawal Alert"
          description="Flag user if they make multiple withdrawals within short timeframe."
          value={String(currentValues.rapid_withdrawal_alert || 0)}
          onChange={(value) => handleUpdate('rapid_withdrawal_alert', parseFloat(value) || 0)}
          unit="withdrawals / hour"
          type="number"
        />
        <SettingInput
          label="High Cancellation Rate"
          description="Flag user if they cancel too many trades before completion."
          value={String(currentValues.high_cancellation_rate || 0)}
          onChange={(value) => handleUpdate('high_cancellation_rate', parseFloat(value) || 0)}
          unit="% cancellation"
          type="number"
        />
        <ToggleSwitch
          label="Multiple Account Detection"
          description="Flag if multiple accounts share same IP, device, or payment details."
          checked={currentValues.multiple_account_detection}
          onChange={(checked) => handleUpdate('multiple_account_detection', checked)}
        />
        <SettingInput
          label="Unusual Trade Volume"
          description="Flag if user's trade volume suddenly increases beyond normal pattern."
          value={String(currentValues.unusual_trade_volume || 0)}
          onChange={(value) => handleUpdate('unusual_trade_volume', parseFloat(value) || 0)}
          unit="% increase"
          type="number"
        />
      </SettingsSection>

      {/* Compliance Reporting */}
      <SettingsSection title="Compliance Reporting">
        <ToggleSwitch
          label="Auto-Generate Monthly Reports"
          description="Automatically generate compliance reports on the 1st of each month."
          checked={currentValues.auto_generate_monthly_reports}
          onChange={(checked) => handleUpdate('auto_generate_monthly_reports', checked)}
        />
        <SettingInput
          label="Transaction Threshold for Reporting"
          description="Automatically flag large transactions for regulatory reporting."
          value={String(currentValues.transaction_threshold_reporting || 0)}
          onChange={(value) => handleUpdate('transaction_threshold_reporting', parseFloat(value) || 0)}
          unit="XAF"
          type="number"
        />
        <ToggleSwitch
          label="Suspicious Activity Email Alerts"
          description="Send email to compliance team when fraud flags are triggered."
          checked={currentValues.suspicious_activity_email_alerts}
          onChange={(checked) => handleUpdate('suspicious_activity_email_alerts', checked)}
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
