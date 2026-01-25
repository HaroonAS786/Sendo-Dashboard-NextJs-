'use client'

import React, { useState, useEffect, useMemo } from 'react'
import useSWR from 'swr'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import {
  getNotificationsSettings,
  updateNotificationsSettings,
  type NotificationsSettings,
  type NotificationConfig,
  type UpdateNotificationsRequest,
} from '@/src/api/settings'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

interface NotificationsTabProps {
  // No props needed - component is self-contained
}

export default function NotificationsTab({}: NotificationsTabProps) {
  // Fetch initial data
  const {
    data: initialData,
    error: fetchError,
    isLoading: isLoadingData,
    mutate: refetchData,
  } = useSWR('/admin/settings/notifications', getNotificationsSettings, swrConfig)

  // State for current values (what user sees/edits)
  const [currentValues, setCurrentValues] = useState<NotificationsSettings | null>(null)
  // State for original values (from backend)
  const [originalValues, setOriginalValues] = useState<NotificationsSettings | null>(null)

  // Loading states
  const [isSaving, setIsSaving] = useState(false)
  const [newEmail, setNewEmail] = useState('')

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

  // Update notification toggle (email or in_app)
  const handleUpdateNotification = (
    notificationKey: string,
    field: 'email_enabled' | 'in_app_enabled',
    value: boolean
  ) => {
    if (!currentValues) return

    const allNotifications = [
      ...currentValues.admin_alerts,
      ...currentValues.user_notifications,
    ]

    const updatedNotifications = allNotifications.map((notif) =>
      notif.notification_key === notificationKey ? { ...notif, [field]: value } : notif
    )

    // Separate back into admin and user notifications
    const updatedAdminAlerts = updatedNotifications.filter((n) => n.category === 'ADMIN_ALERT')
    const updatedUserNotifications = updatedNotifications.filter((n) => n.category === 'USER_NOTIFICATION')

    setCurrentValues((prev) =>
      prev
        ? {
            ...prev,
            admin_alerts: updatedAdminAlerts,
            user_notifications: updatedUserNotifications,
          }
        : prev
    )
  }

  // Add email to admin recipients
  const handleAddEmail = () => {
    if (!newEmail.trim() || !currentValues) return

    const updated = [...currentValues.admin_email_recipients, newEmail.trim()]
    setCurrentValues((prev) => (prev ? { ...prev, admin_email_recipients: updated } : prev))
    setNewEmail('')
  }

  // Remove email from admin recipients
  const handleRemoveEmail = (email: string) => {
    if (!currentValues) return
    const updated = currentValues.admin_email_recipients.filter((e) => e !== email)
    setCurrentValues((prev) => (prev ? { ...prev, admin_email_recipients: updated } : prev))
  }

  // Update simple fields
  const handleUpdate = (key: keyof Omit<NotificationsSettings, 'admin_alerts' | 'user_notifications'>, value: any) => {
    if (!currentValues) return
    setCurrentValues((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  // Handle save all settings
  const handleSave = async () => {
    if (!hasChanges || !currentValues) {
      toast.info('No changes to save')
      return
    }

    setIsSaving(true)
    try {
      // Combine admin and user notifications
      const allNotifications = [
        ...currentValues.admin_alerts,
        ...currentValues.user_notifications,
      ]

      const updatePayload: UpdateNotificationsRequest = {
        notifications: allNotifications,
        admin_email_recipients: currentValues.admin_email_recipients,
        from_email: currentValues.from_email,
        from_name: currentValues.from_name,
        trade_warning_threshold: currentValues.trade_warning_threshold,
        dispute_urgency_alert: currentValues.dispute_urgency_alert,
        daily_summary_report: currentValues.daily_summary_report,
      }

      // Send to backend
      await updateNotificationsSettings(updatePayload)

      // Refresh data to get latest from backend
      await refetchData()

      toast.success('Notification settings saved successfully')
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
      setNewEmail('')
      toast.info('Changes discarded')
    }
  }

  // Loading state
  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Loading notification settings...</p>
      </div>
    )
  }

  // Error state
  if (fetchError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading notification settings. Please try again.</p>
      </div>
    )
  }

  // No data state
  if (!currentValues) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">No notification settings data available.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Admin Alert Notifications */}
      <SettingsSection title="Admin Alert Notifications">
        <div className="space-y-4">
          {currentValues.admin_alerts.map((notification) => (
            <div key={notification.notification_key} className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-900">{notification.label}</label>
                <p className="text-xs text-gray-600 mt-1">{notification.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">EMAIL</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateNotification(
                        notification.notification_key,
                        'email_enabled',
                        !notification.email_enabled
                      )
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      notification.email_enabled ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notification.email_enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">IN-APP</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateNotification(
                        notification.notification_key,
                        'in_app_enabled',
                        !notification.in_app_enabled
                      )
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      notification.in_app_enabled ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notification.in_app_enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </SettingsSection>

      {/* User Notifications */}
      <SettingsSection title="User Notifications (Platform-to-User)">
        <div className="space-y-4">
          {currentValues.user_notifications.map((notification) => (
            <div key={notification.notification_key} className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-900">{notification.label}</label>
                <p className="text-xs text-gray-600 mt-1">{notification.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">EMAIL</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateNotification(
                        notification.notification_key,
                        'email_enabled',
                        !notification.email_enabled
                      )
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      notification.email_enabled ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notification.email_enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">IN-APP</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateNotification(
                        notification.notification_key,
                        'in_app_enabled',
                        !notification.in_app_enabled
                      )
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      notification.in_app_enabled ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notification.in_app_enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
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
              {currentValues.admin_email_recipients.map((email) => (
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
            value={currentValues.from_email}
            onChange={(value) => handleUpdate('from_email', value)}
            type="text"
          />

          <SettingInput
            label="From Name"
            description="Display name for platform emails."
            value={currentValues.from_name}
            onChange={(value) => handleUpdate('from_name', value)}
            type="text"
          />
        </div>
      </SettingsSection>

      {/* Notification Timing */}
      <SettingsSection title="Notification Timing">
        <SettingInput
          label="Trade Warning Threshold"
          description="Alert buyer X minutes before payment timer expires. The minimum should be 1"
          value={String(currentValues.trade_warning_threshold || 0)}
          onChange={(value) => handleUpdate('trade_warning_threshold', parseFloat(value) || 1)}
          unit="minutes"
          type="number"
        />
        <SettingInput
          label="Dispute Urgency Alert"
          description="Send urgent alert X hours before auto-refund deadline. The minimum should be 1"
          value={String(currentValues.dispute_urgency_alert || 0)}
          onChange={(value) => handleUpdate('dispute_urgency_alert', parseFloat(value) || 1)}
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
              onClick={() => handleUpdate('daily_summary_report', !currentValues.daily_summary_report)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                currentValues.daily_summary_report ? 'bg-green-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  currentValues.daily_summary_report ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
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
