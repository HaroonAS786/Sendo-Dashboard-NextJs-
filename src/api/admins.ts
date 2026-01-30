import { apiClient } from './client'

// Admin Role Types
export interface AdminRole {
  id: string
  name: string
  code: 'SUPER_ADMIN' | 'ADMIN' | 'VIEWER' | 'SUPPORT' | 'MODERATOR'
  description: string
  permissions_count: number
}

// Roles and Permissions Response
export interface RolesAndPermissionsResponse {
  roles: AdminRole[]
  recent_admins?: Admin[]
  recent_activities?: any[]
}

// Admin Types
export interface Admin {
  id: string
  name: string
  email: string
  initials: string
  role: AdminRole
  last_active: string
  actions_count: number
  status: 'ACTIVE' | 'INACTIVE'
  status_color: string
}

// Admin Detail (extended Admin with more fields)
export interface AdminDetail {
  id: string
  email: string
  name: string
  status: 'ACTIVE' | 'INACTIVE'
  role_id: string
  role: AdminRole
  last_login_at: string | null
  created_at: string
  updated_at: string
  failed_login_attempts: number
  last_failed_login_at: string | null
}

export interface AdminsListResponse {
  admins: Admin[]
  total: number
  page: number
  limit: number
  total_pages: number
}

// Create Admin Request
export interface CreateAdminRequest {
  email: string
  password: string
  name: string
  role: 'SUPER_ADMIN' | 'ADMIN' | "VIEWER" | "SUPPORT"
}

// Update Admin Request
export interface UpdateAdminRequest {
  email: string
  name: string
}

// Assign Role Request
export interface AssignRoleRequest {
  role: 'SUPER_ADMIN' | 'ADMIN' | 'VIEWER' | 'SUPPORT' | 'MODERATOR'
}

// Change Password Request
export interface ChangePasswordRequest {
  new_password: string
}

// API Functions
export const getAdmins = async (queryParams?: string): Promise<AdminsListResponse> => {
  const url = queryParams ? `/admin/admins?${queryParams}` : '/admin/admins'
  const response = await apiClient.get<AdminsListResponse>(url)
  return response.data
}

export const createAdmin = async (data: CreateAdminRequest): Promise<Admin> => {
  const response = await apiClient.post<Admin>('/admin/admins', data)
  return response.data
}

export const deleteAdmin = async (adminId: string): Promise<void> => {
  await apiClient.delete(`/admin/admins/${adminId}`)
}

export const activateAdmin = async (adminId: string): Promise<Admin> => {
  const response = await apiClient.patch<Admin>(`/admin/admins/${adminId}/activate`)
  return response.data
}

export const getRolesAndPermissions = async (): Promise<RolesAndPermissionsResponse> => {
  const response = await apiClient.get<RolesAndPermissionsResponse>('/admin/admins/roles-and-permissions')
  return response.data
}

export const getAdminDetail = async (adminId: string): Promise<AdminDetail> => {
  const response = await apiClient.get<AdminDetail>(`/admin/admins/${adminId}`)
  return response.data
}

export const updateAdmin = async (adminId: string, data: UpdateAdminRequest): Promise<AdminDetail> => {
  const response = await apiClient.patch<AdminDetail>(`/admin/admins/${adminId}`, data)
  return response.data
}

export const assignRole = async (adminId: string, data: AssignRoleRequest): Promise<AdminDetail> => {
  const response = await apiClient.patch<AdminDetail>(`/admin/admins/${adminId}/assign-role`, data)
  return response.data
}

export const changePassword = async (adminId: string, data: ChangePasswordRequest): Promise<void> => {
  await apiClient.patch(`/admin/admins/${adminId}/change-password`, data)
}

export const deactivateAdmin = async (adminId: string): Promise<AdminDetail> => {
  const response = await apiClient.patch<AdminDetail>(`/admin/admins/${adminId}/deactivate`)
  return response.data
}

// SWR Fetchers
export const adminsFetcher = async (url: string): Promise<AdminsListResponse> => {
  return getAdmins(url.split('?')[1])
}

export const rolesAndPermissionsFetcher = async (): Promise<RolesAndPermissionsResponse> => {
  return getRolesAndPermissions()
}
