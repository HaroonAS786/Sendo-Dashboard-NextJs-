'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import useSWR from 'swr'
import { ArrowLeft } from 'lucide-react'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import UpdateAdminModal from '@/components/settings/UpdateAdminModal'
import ChangeRoleModal from '@/components/settings/ChangeRoleModal'
import ChangePasswordModal from '@/components/settings/ChangePasswordModal'
import {
  getAdminDetail,
  updateAdmin,
  assignRole,
  changePassword,
  deactivateAdmin,
  type AdminDetail,
} from '@/src/api/admins'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

export default function AdminDetailPage() {
  const router = useRouter()
  const params = useParams()
  const adminId = params.id as string

  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
  const [isChangeRoleModalOpen, setIsChangeRoleModalOpen] = useState(false)
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false)
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false)
  const [isDeactivating, setIsDeactivating] = useState(false)

  // Fetch admin details
  const { data: adminData, isLoading, error, mutate } = useSWR(
    adminId ? `/admin/admins/${adminId}` : null,
    () => getAdminDetail(adminId),
    swrConfig
  )

  const handleUpdateSuccess = () => {
    setIsUpdateModalOpen(false)
    mutate()
    toast.success('Admin updated successfully')
  }

  const handleChangeRoleSuccess = () => {
    setIsChangeRoleModalOpen(false)
    mutate()
    toast.success('Admin role updated successfully')
  }

  const handleChangePasswordSuccess = () => {
    setIsChangePasswordModalOpen(false)
    toast.success('Admin password changed successfully')
  }

  const handleDeactivateConfirm = async () => {
    if (!adminId) return

    setIsDeactivating(true)
    try {
      await deactivateAdmin(adminId)
      toast.success('Admin deactivated successfully')
      setIsDeactivateModalOpen(false)
      mutate()
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to deactivate admin'
      toast.error(errorMessage)
    } finally {
      setIsDeactivating(false)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getInitials = (name: string) => {
    if (!name || !name.trim()) return '—'
    return name
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (isLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-600">Loading admin details...</p>
        </div>
      </div>
    )
  }

  if (error || !adminData) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading admin details. Please try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Admins</span>
        </button>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-xl font-medium text-blue-700">{getInitials(adminData.name)}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{adminData.name}</h1>
              <p className="text-gray-600">{adminData.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsUpdateModalOpen(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Update Admin
            </button>
            <button
              onClick={() => setIsChangeRoleModalOpen(true)}
              className="px-4 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors"
            >
              Change Role
            </button>
            <button
              onClick={() => setIsChangePasswordModalOpen(true)}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md text-sm font-medium hover:bg-yellow-700 transition-colors"
            >
              Change Password
            </button>
            {adminData.status === 'ACTIVE' && (
            <button
              onClick={() => setIsDeactivateModalOpen(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Deactivate Admin
            </button>
            )}
          </div>
        </div>
      </div>

      {/* Admin Details Card */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Admin Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-medium text-gray-500">Email</label>
            <p className="text-sm text-gray-900 mt-1">{adminData.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Name</label>
            <p className="text-sm text-gray-900 mt-1">{adminData.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Role</label>
            <div className="mt-1">
              <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                {adminData.role.code}
              </span>
              <p className="text-sm text-gray-900 mt-1">{adminData.role.name}</p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Status</label>
            <p className="mt-1">
              <span
                className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  adminData.status === 'ACTIVE'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {adminData.status}
              </span>
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Last Login</label>
            <p className="text-sm text-gray-900 mt-1">{formatDate(adminData.last_login_at)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Created At</label>
            <p className="text-sm text-gray-900 mt-1">{formatDate(adminData.created_at)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Failed Login Attempts</label>
            <p className="text-sm text-gray-900 mt-1">{adminData.failed_login_attempts}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Last Failed Login</label>
            <p className="text-sm text-gray-900 mt-1">{formatDate(adminData.last_failed_login_at)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Permissions Count</label>
            <p className="text-sm text-gray-900 mt-1">{adminData.role.permissions_count} permissions</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Role Description</label>
            <p className="text-sm text-gray-900 mt-1">{adminData.role.description}</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <UpdateAdminModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        onSuccess={handleUpdateSuccess}
        admin={adminData}
      />

      <ChangeRoleModal
        isOpen={isChangeRoleModalOpen}
        onClose={() => setIsChangeRoleModalOpen(false)}
        onSuccess={handleChangeRoleSuccess}
        adminId={adminId}
        currentRole={adminData.role.code}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
        onSuccess={handleChangePasswordSuccess}
        adminId={adminId}
      />

      <ConfirmationModal
        isOpen={isDeactivateModalOpen}
        onClose={() => setIsDeactivateModalOpen(false)}
        onConfirm={handleDeactivateConfirm}
        title="Deactivate Admin"
        description={`Are you sure you want to deactivate ${adminData.name}? They will lose access to the system.`}
        confirmText="Deactivate"
        cancelText="Cancel"
        variant="destructive"
        isLoading={isDeactivating}
      />
    </div>
  )
}
