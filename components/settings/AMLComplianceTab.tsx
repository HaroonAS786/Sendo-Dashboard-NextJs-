'use client'

import React from 'react'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import ToggleSwitch from './ToggleSwitch'

interface AMLComplianceTabProps {
  settings: {
    requireKYCForTrading: boolean
    requireKYCForDeposits: boolean
    requireKYCForWithdrawals: boolean
    autoRejectSuspiciousDocs: boolean
    standardDailyLimit: string
    standardMonthlyLimit: string
    standardYearlyLimit: string
    verifiedBusinessDailyLimit: string
    verifiedBusinessMonthlyLimit: string
    verifiedBusinessYearlyLimit: string
    premiumTraderDailyLimit: string
    premiumTraderMonthlyLimit: string
    premiumTraderYearlyLimit: string
    rapidDepositAlert: string
    rapidWithdrawalAlert: string
    highCancellationRate: string
    multipleAccountDetection: boolean
    unusualTradeVolume: string
    autoGenerateMonthlyReports: boolean
    transactionThreshold: string
    suspiciousActivityEmailAlerts: boolean
  }
  onUpdate: (key: string, value: string | boolean) => void
}

export default function AMLComplianceTab({ settings, onUpdate }: AMLComplianceTabProps) {
  return (
    <div className="space-y-6">
      {/* User Verification Requirements */}
      <SettingsSection title="User Verification Requirements">
        <ToggleSwitch
          label="Require KYC for Trading"
          description="Force users to complete KYC verification before creating offers or starting trades."
          checked={settings.requireKYCForTrading}
          onChange={(checked) => onUpdate('requireKYCForTrading', checked)}
        />
        <ToggleSwitch
          label="Require KYC for Deposits"
          description="Force users to complete KYC before depositing XAF into their wallet."
          checked={settings.requireKYCForDeposits}
          onChange={(checked) => onUpdate('requireKYCForDeposits', checked)}
        />
        <ToggleSwitch
          label="Require KYC for Withdrawals"
          description="Force users to complete KYC before withdrawing XAF from platform."
          checked={settings.requireKYCForWithdrawals}
          onChange={(checked) => onUpdate('requireKYCForWithdrawals', checked)}
        />
        <ToggleSwitch
          label="Auto-Reject Suspicious Documents"
          description="Automatically reject KYC applications that fail Sumsub fraud checks."
          checked={settings.autoRejectSuspiciousDocs}
          onChange={(checked) => onUpdate('autoRejectSuspiciousDocs', checked)}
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
              <div className="text-xs text-gray-600 mb-2">Daily: 10M XAF</div>
              <SettingInput
                label=""
                value={settings.standardDailyLimit}
                onChange={(value) => onUpdate('standardDailyLimit', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Monthly: 50M XAF</div>
              <SettingInput
                label=""
                value={settings.standardMonthlyLimit}
                onChange={(value) => onUpdate('standardMonthlyLimit', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Yearly: 100M XAF</div>
              <SettingInput
                label=""
                value={settings.standardYearlyLimit}
                onChange={(value) => onUpdate('standardYearlyLimit', value)}
                type="number"
              />
            </div>
          </div>

          {/* Verified Business */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Verified Business</h4>
            <div className="space-y-3">
              <div className="text-xs text-gray-600 mb-2">Daily: 50M XAF</div>
              <SettingInput
                label=""
                value={settings.verifiedBusinessDailyLimit}
                onChange={(value) => onUpdate('verifiedBusinessDailyLimit', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Monthly: 500M XAF</div>
              <SettingInput
                label=""
                value={settings.verifiedBusinessMonthlyLimit}
                onChange={(value) => onUpdate('verifiedBusinessMonthlyLimit', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Yearly: 2B XAF</div>
              <SettingInput
                label=""
                value={settings.verifiedBusinessYearlyLimit}
                onChange={(value) => onUpdate('verifiedBusinessYearlyLimit', value)}
                type="number"
              />
            </div>
          </div>

          {/* Premium Trader */}
          <div className="border-2 border-orange-500 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Premium Trader</h4>
            <div className="space-y-3">
              <div className="text-xs text-gray-600 mb-2">Daily: 100M XAF</div>
              <SettingInput
                label=""
                value={settings.premiumTraderDailyLimit}
                onChange={(value) => onUpdate('premiumTraderDailyLimit', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Monthly: 1B XAF</div>
              <SettingInput
                label=""
                value={settings.premiumTraderMonthlyLimit}
                onChange={(value) => onUpdate('premiumTraderMonthlyLimit', value)}
                type="number"
              />
              <div className="text-xs text-gray-600 mb-2">Yearly: 5B XAF</div>
              <SettingInput
                label=""
                value={settings.premiumTraderYearlyLimit}
                onChange={(value) => onUpdate('premiumTraderYearlyLimit', value)}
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
          value={settings.rapidDepositAlert}
          onChange={(value) => onUpdate('rapidDepositAlert', value)}
          unit="deposits / hour"
          type="number"
        />
        <SettingInput
          label="Rapid Withdrawal Alert"
          description="Flag user if they make multiple withdrawals within short timeframe."
          value={settings.rapidWithdrawalAlert}
          onChange={(value) => onUpdate('rapidWithdrawalAlert', value)}
          unit="withdrawals / hour"
          type="number"
        />
        <SettingInput
          label="High Cancellation Rate"
          description="Flag user if they cancel too many trades before completion."
          value={settings.highCancellationRate}
          onChange={(value) => onUpdate('highCancellationRate', value)}
          unit="% cancellation"
          type="number"
        />
        <ToggleSwitch
          label="Multiple Account Detection"
          description="Flag if multiple accounts share same IP, device, or payment details."
          checked={settings.multipleAccountDetection}
          onChange={(checked) => onUpdate('multipleAccountDetection', checked)}
        />
        <SettingInput
          label="Unusual Trade Volume"
          description="Flag if user's trade volume suddenly increases beyond normal pattern."
          value={settings.unusualTradeVolume}
          onChange={(value) => onUpdate('unusualTradeVolume', value)}
          unit="% increase"
          type="number"
        />
      </SettingsSection>

      {/* Compliance Reporting */}
      <SettingsSection title="Compliance Reporting">
        <ToggleSwitch
          label="Auto-Generate Monthly Reports"
          description="Automatically generate compliance reports on the 1st of each month."
          checked={settings.autoGenerateMonthlyReports}
          onChange={(checked) => onUpdate('autoGenerateMonthlyReports', checked)}
        />
        <SettingInput
          label="Transaction Threshold for Reporting"
          description="Automatically flag large transactions for regulatory reporting."
          value={settings.transactionThreshold}
          onChange={(value) => onUpdate('transactionThreshold', value)}
          unit="XAF"
          type="number"
        />
        <ToggleSwitch
          label="Suspicious Activity Email Alerts"
          description="Send email to compliance team when fraud flags are triggered."
          checked={settings.suspiciousActivityEmailAlerts}
          onChange={(checked) => onUpdate('suspiciousActivityEmailAlerts', checked)}
        />
      </SettingsSection>
    </div>
  )
}

