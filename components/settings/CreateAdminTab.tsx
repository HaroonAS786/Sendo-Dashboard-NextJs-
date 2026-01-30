'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import SearchBar from '@/components/transactions/SearchBar'
import { Pagination } from '@/components/ui/pagination'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import CreateAdminModal from './CreateAdminModal'
import {
  adminsFetcher,
  rolesAndPermissionsFetcher,
  deleteAdmin,
  activateAdmin,
  type Admin,
  type AdminRole,
} from '@/src/api/admins'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

export default function CreateAdminTab() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [deleteAdminId, setDeleteAdminId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [activateAdminId, setActivateAdminId] = useState<string | null>(null)
  const [isActivating, setIsActivating] = useState(false)

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
      setCurrentPage(1) // Reset to first page on new search
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Build query parameters
  const queryParams = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', currentPage.toString())
    params.set('limit', '20')

    if (debouncedSearch) {
      params.set('search', debouncedSearch)
    }

    return params.toString()
  }, [currentPage, debouncedSearch])

  // Fetch admins data using SWR
  const { data, isLoading, error, mutate } = useSWR(
    `/admin/admins?${queryParams}`,
    adminsFetcher,
    swrConfig
  )

  // Fetch roles and permissions data using SWR
  const {
    data: rolesData,
    isLoading: isLoadingRoles,
    error: rolesError,
  } = useSWR('/admin/admins/roles-and-permissions', rolesAndPermissionsFetcher, swrConfig)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleView = (adminId: string) => {
    router.push(`/admins/${adminId}`)
  }

  const handleDeleteClick = (adminId: string) => {
    setDeleteAdminId(adminId)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteAdminId) return

    setIsDeleting(true)
    try {
      await deleteAdmin(deleteAdminId)
      toast.success('Admin deleted successfully')
      setDeleteAdminId(null)
      mutate() // Refresh the list
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete admin'
      toast.error(errorMessage)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCreateSuccess = () => {
    setIsCreateModalOpen(false)
    mutate() // Refresh the list
  }

  const handleActivateClick = (adminId: string) => {
    setActivateAdminId(adminId)
  }

  const handleActivateConfirm = async () => {
    if (!activateAdminId) return

    setIsActivating(true)
    try {
      await activateAdmin(activateAdminId)
      toast.success('Admin activated successfully')
      setActivateAdminId(null)
      mutate() // Refresh the list
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to activate admin'
      toast.error(errorMessage)
    } finally {
      setIsActivating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Role Permission Cards */}
      {rolesData && rolesData.roles && rolesData.roles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {rolesData.roles.map((role) => (
            <div
              key={role.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{role.name}</h3>
                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                  {role.code}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-4 line-clamp-3">{role.description}</p>
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <span className="text-sm font-medium text-gray-900">
                  {role.permissions_count} {role.permissions_count === 1 ? 'Permission' : 'Permissions'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loading State for Roles */}
      {isLoadingRoles && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-3"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
              <div className="h-5 bg-gray-200 rounded w-24"></div>
            </div>
          ))}
        </div>
      )}

      {/* Error State for Roles */}
      {rolesError && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">Unable to load role information</p>
        </div>
      )}

      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Admins</h2>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Create Admin
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex gap-4">
        <SearchBar
          placeholder="Search by name, email..."
          value={searchQuery}
          onChange={setSearchQuery}
        />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-600">Loading admins...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading admins. Please try again.</p>
        </div>
      )}

      {/* Table */}
      {!isLoading && !error && data && (
        <>
          {data.admins.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <p className="text-gray-600">No admins found</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Admin
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.admins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-700">{admin.initials}</span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{admin.name}</div>
                            <div className="text-sm text-gray-500">{admin.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{admin.role.name}</div>
                          <div className="text-sm text-gray-500">{admin.role.code}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            admin.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {admin.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {admin.last_active
                          ? new Date(admin.last_active).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Never'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {admin.actions_count} actions
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleView(admin.id)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View
                          </button>
                          {admin.status === 'INACTIVE' ? (
                            <button
                              onClick={() => handleActivateClick(admin.id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Activate
                            </button>
                          ): (
                            <button
                                onClick={() => handleDeleteClick(admin.id)}
                                className="text-red-600 hover:text-red-900"
                             >
                                Delete
                             </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {data.total_pages > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={data.page}
                totalPages={data.total_pages}
                hasPrevious={data.page > 1}
                hasNext={data.page < data.total_pages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}

      {/* Create Admin Modal */}
      <CreateAdminModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteAdminId !== null}
        onClose={() => setDeleteAdminId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Admin"
        description={`Are you sure you want to delete this admin? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        isLoading={isDeleting}
      />

      {/* Activate Confirmation Modal */}
      <ConfirmationModal
        isOpen={activateAdminId !== null}
        onClose={() => setActivateAdminId(null)}
        onConfirm={handleActivateConfirm}
        title="Activate Admin"
        description={`Are you sure you want to activate this admin? They will regain access to the system.`}
        confirmText="Activate"
        cancelText="Cancel"
        variant="default"
        isLoading={isActivating}
      />
    </div>
  )
}
