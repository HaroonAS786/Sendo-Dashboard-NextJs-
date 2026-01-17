'use client'

import React, { useState } from 'react'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import ToggleSwitch from './ToggleSwitch'

interface NotificationSetting {
  email: boolean
  inApp: boolean
}

interface NotificationsTabProps {
  settings: {
    adminAlerts: {
      newDispute: NotificationSetting
      criticalDispute: NotificationSetting
      fraudAlert: NotificationSetting
      highValueTransaction: NotificationSetting
      failedDepositWithdrawal: NotificationSetting
      userApproachingAMLLimit: NotificationSetting
      flaggedOfferRateDeviation: NotificationSetting
    }
    userNotifications: {
      tradeStarted: NotificationSetting
      paymentMarked: NotificationSetting
      escrowReleased: NotificationSetting
      timerExpiringSoon: NotificationSetting
      tradeCancelled: NotificationSetting
      depositConfirmed: NotificationSetting
      withdrawalProcessed: NotificationSetting
      newMessageInChat: NotificationSetting
    }
    adminEmails: string[]
    fromEmail: string
    fromName: string
    timerWarningThreshold: string
    disputeUrgencyAlert: string
    dailySummaryReport: boolean
  }
  onUpdate: (key: string, value: string | boolean | NotificationSetting | string[]) => void
}

export default function NotificationsTab({ settings, onUpdate }: NotificationsTabProps) {
  const [newEmail, setNewEmail] = useState('')

  const handleAddEmail = () => {
    if (newEmail.trim()) {
      const updated = [...settings.adminEmails, newEmail.trim()]
      onUpdate('adminEmails', updated)
      setNewEmail('')
    }
  }

  const handleRemoveEmail = (email: string) => {
    const updated = settings.adminEmails.filter((e) => e !== email)
    onUpdate('adminEmails', updated)
  }

  const updateNotification = (category: 'adminAlerts' | 'userNotifications', key: string, field: 'email' | 'inApp', value: boolean) => {
    const categorySettings = settings[category]
    const current = (categorySettings as Record<string, NotificationSetting>)[key]
    if (!current) return
    const updated = { ...current, [field]: value }
    onUpdate(`${category}.${key}`, updated)
  }

  return (
    <div className="space-y-6">
      {/* Admin Alert Notifications */}
      <SettingsSection title="Admin Alert Notifications">
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">New Dispute Opened</label>
              <p className="text-xs text-gray-600 mt-1">Notify admins immediately when a user opens a dispute.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'newDispute', 'email', !settings.adminAlerts.newDispute.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.newDispute.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.newDispute.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'newDispute', 'inApp', !settings.adminAlerts.newDispute.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.newDispute.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.newDispute.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Critical Dispute ({'>'}36h)</label>
              <p className="text-xs text-gray-600 mt-1">Urgent alert when dispute approaches 48h auto-refund deadline.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'criticalDispute', 'email', !settings.adminAlerts.criticalDispute.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.criticalDispute.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.criticalDispute.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'criticalDispute', 'inApp', !settings.adminAlerts.criticalDispute.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.criticalDispute.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.criticalDispute.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Fraud Alert Triggered</label>
              <p className="text-xs text-gray-600 mt-1">Notify when automatic fraud detection flags suspicious activity.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'fraudAlert', 'email', !settings.adminAlerts.fraudAlert.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.fraudAlert.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.fraudAlert.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'fraudAlert', 'inApp', !settings.adminAlerts.fraudAlert.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.fraudAlert.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.fraudAlert.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">High-Value Transaction</label>
              <p className="text-xs text-gray-600 mt-1">Alert when single trade exceeds threshold amount.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'highValueTransaction', 'email', !settings.adminAlerts.highValueTransaction.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.highValueTransaction.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.highValueTransaction.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('adminAlerts', 'highValueTransaction', 'inApp', !settings.adminAlerts.highValueTransaction.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.adminAlerts.highValueTransaction.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.adminAlerts.highValueTransaction.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Failed Deposit/Withdrawal</label>
              <p className="text-xs text-gray-600 mt-1">Notify when Mobile Money transaction fails.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">IN-APP</span>
              <button
                type="button"
                onClick={() => updateNotification('adminAlerts', 'failedDepositWithdrawal', 'inApp', !settings.adminAlerts.failedDepositWithdrawal.inApp)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.adminAlerts.failedDepositWithdrawal.inApp ? 'bg-green-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.adminAlerts.failedDepositWithdrawal.inApp ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">User Approaching AML Limit</label>
              <p className="text-xs text-gray-600 mt-1">Alert when user reaches 90% of daily/monthly limit.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">IN-APP</span>
              <button
                type="button"
                onClick={() => updateNotification('adminAlerts', 'userApproachingAMLLimit', 'inApp', !settings.adminAlerts.userApproachingAMLLimit.inApp)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.adminAlerts.userApproachingAMLLimit.inApp ? 'bg-green-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.adminAlerts.userApproachingAMLLimit.inApp ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between py-3">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Flagged Offer Rate Deviation</label>
              <p className="text-xs text-gray-600 mt-1">Alert when offer rate deviates {'>'}10% from market rate.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">IN-APP</span>
              <button
                type="button"
                onClick={() => updateNotification('adminAlerts', 'flaggedOfferRateDeviation', 'inApp', !settings.adminAlerts.flaggedOfferRateDeviation.inApp)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.adminAlerts.flaggedOfferRateDeviation.inApp ? 'bg-green-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.adminAlerts.flaggedOfferRateDeviation.inApp ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </SettingsSection>

      {/* User Notifications */}
      <SettingsSection title="User Notifications (Platform-to-User)">
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Trade Started</label>
              <p className="text-xs text-gray-600 mt-1">Notify buyer and seller when trade begins and escrow locks.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'tradeStarted', 'email', !settings.userNotifications.tradeStarted.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.tradeStarted.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.tradeStarted.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'tradeStarted', 'inApp', !settings.userNotifications.tradeStarted.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.tradeStarted.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.tradeStarted.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Payment Marked</label>
              <p className="text-xs text-gray-600 mt-1">Notify seller when buyer marks payment as sent.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'paymentMarked', 'email', !settings.userNotifications.paymentMarked.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.paymentMarked.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.paymentMarked.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'paymentMarked', 'inApp', !settings.userNotifications.paymentMarked.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.paymentMarked.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.paymentMarked.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Escrow Released</label>
              <p className="text-xs text-gray-600 mt-1">Notify buyer when seller confirms payment and releases XAF.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'escrowReleased', 'email', !settings.userNotifications.escrowReleased.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.escrowReleased.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.escrowReleased.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'escrowReleased', 'inApp', !settings.userNotifications.escrowReleased.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.escrowReleased.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.escrowReleased.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Timer Expiring Soon</label>
              <p className="text-xs text-gray-600 mt-1">Warn buyer 10 minutes before payment timer expires.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">IN-APP</span>
              <button
                type="button"
                onClick={() => updateNotification('userNotifications', 'timerExpiringSoon', 'inApp', !settings.userNotifications.timerExpiringSoon.inApp)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.userNotifications.timerExpiringSoon.inApp ? 'bg-green-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.userNotifications.timerExpiringSoon.inApp ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Trade Cancelled</label>
              <p className="text-xs text-gray-600 mt-1">Notify both parties when trade is cancelled (timer expiry or manual).</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'tradeCancelled', 'email', !settings.userNotifications.tradeCancelled.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.tradeCancelled.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.tradeCancelled.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'tradeCancelled', 'inApp', !settings.userNotifications.tradeCancelled.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.tradeCancelled.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.tradeCancelled.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Deposit Confirmed</label>
              <p className="text-xs text-gray-600 mt-1">Notify user when XAF deposit is confirmed and credited.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'depositConfirmed', 'email', !settings.userNotifications.depositConfirmed.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.depositConfirmed.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.depositConfirmed.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'depositConfirmed', 'inApp', !settings.userNotifications.depositConfirmed.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.depositConfirmed.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.depositConfirmed.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">Withdrawal Processed</label>
              <p className="text-xs text-gray-600 mt-1">Notify user when withdrawal is sent to their Mobile Money account.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">EMAIL</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'withdrawalProcessed', 'email', !settings.userNotifications.withdrawalProcessed.email)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.withdrawalProcessed.email ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.withdrawalProcessed.email ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">IN-APP</span>
                <button
                  type="button"
                  onClick={() => updateNotification('userNotifications', 'withdrawalProcessed', 'inApp', !settings.userNotifications.withdrawalProcessed.inApp)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.userNotifications.withdrawalProcessed.inApp ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.userNotifications.withdrawalProcessed.inApp ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-3">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-900">New Message in Trade Chat</label>
              <p className="text-xs text-gray-600 mt-1">Notify user when counterparty sends message in trade room.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">IN-APP</span>
              <button
                type="button"
                onClick={() => updateNotification('userNotifications', 'newMessageInChat', 'inApp', !settings.userNotifications.newMessageInChat.inApp)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.userNotifications.newMessageInChat.inApp ? 'bg-green-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.userNotifications.newMessageInChat.inApp ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </SettingsSection>

      {/* Email Configuration */}
      <SettingsSection title="Email Configuration">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Admin Alert Email Recipients</label>
            <p className="text-xs text-gray-600 mb-2">Add email addresses to receive critical admin notifications.</p>
            <div className="flex gap-2 mb-3">
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Enter email address"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && handleAddEmail()}
              />
              <button
                onClick={handleAddEmail}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Add Email
              </button>
            </div>
            <div className="space-y-2">
              {settings.adminEmails.map((email) => (
                <div key={email} className="flex items-center justify-between bg-gray-50 rounded-md p-2">
                  <span className="text-sm text-gray-900">{email}</span>
                  <button
                    onClick={() => handleRemoveEmail(email)}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <SettingInput
            label="From Email Address"
            description="Email address shown in 'From' field for all platform emails."
            value={settings.fromEmail}
            onChange={(value) => onUpdate('fromEmail', value)}
            type="text"
          />

          <SettingInput
            label="From Name"
            description="Display name for platform emails."
            value={settings.fromName}
            onChange={(value) => onUpdate('fromName', value)}
            type="text"
          />
        </div>
      </SettingsSection>

      {/* Notification Timing */}
      <SettingsSection title="Notification Timing">
        <SettingInput
          label="Timer Warning Threshold"
          description="Alert buyer X minutes before payment timer expires."
          value={settings.timerWarningThreshold}
          onChange={(value) => onUpdate('timerWarningThreshold', value)}
          unit="minutes"
          type="number"
        />
        <SettingInput
          label="Dispute Urgency Alert"
          description="Send urgent email X hours before 48h auto-refund deadline."
          value={settings.disputeUrgencyAlert}
          onChange={(value) => onUpdate('disputeUrgencyAlert', value)}
          unit="hours"
          type="number"
        />
        <div className="flex items-center justify-between py-3 border-b border-gray-200">
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-900">Daily Summary Report</label>
            <p className="text-xs text-gray-600 mt-1">Send daily platform activity summary to admins.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">EMAIL</span>
            <button
              type="button"
              onClick={() => onUpdate('dailySummaryReport', !settings.dailySummaryReport)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.dailySummaryReport ? 'bg-green-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.dailySummaryReport ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </SettingsSection>
    </div>
  )
}

