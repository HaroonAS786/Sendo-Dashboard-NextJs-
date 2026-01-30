'use client'

import React, { useState } from 'react'
import { assignRole, type AssignRoleRequest } from '@/src/api/admins'
import { toast } from 'sonner'

interface ChangeRoleModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  adminId: string
  currentRole: 'SUPER_ADMIN' | 'ADMIN' | 'VIEWER' | 'SUPPORT' | 'MODERATOR'
}

const ROLE_OPTIONS: Array<{
  value: 'SUPER_ADMIN' | 'ADMIN' | 'VIEWER' | 'SUPPORT' | 'MODERATOR'
  label: string
  description: string
}> = [
  { value: 'SUPER_ADMIN', label: 'Super Administrator', description: 'Full system access' },
  { value: 'ADMIN', label: 'Admin', description: 'Standard admin access' },
  { value: 'MODERATOR', label: 'Moderator', description: 'Limited moderation access' },
  { value: 'SUPPORT', label: 'Support', description: 'Customer support access' },
]

export default function ChangeRoleModal({
  isOpen,
  onClose,
  onSuccess,
  adminId,
  currentRole,
}: ChangeRoleModalProps) {
  const [selectedRole, setSelectedRole] = useState<AssignRoleRequest['role']>(currentRole)
  const [isSaving, setIsSaving] = useState(false)

  // Reset to current role when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedRole(currentRole)
    }
  }, [isOpen, currentRole])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedRole) {
      toast.error('Please select a role')
      return
    }

    setIsSaving(true)
    try {
      await assignRole(adminId, { role: selectedRole })
      onSuccess()
    } catch (error: any) {
      const errorMessage = 'Failed to change role'
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-[9999] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative z-[10000]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Change Role</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isSaving}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Role <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as AssignRoleRequest['role'])}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isSaving}
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label} - {option.description}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Current role: <span className="font-medium">{currentRole}</span>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || selectedRole === currentRole}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Updating...
                </span>
              ) : (
                'Update Role'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
