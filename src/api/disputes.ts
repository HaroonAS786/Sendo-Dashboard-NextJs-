import { apiClient } from './client'

// Types
export interface DisputeParty {
  id: string
  initials: string
  name: string
  role: string
}

export interface DisputeParties {
  buyer: DisputeParty
  seller: DisputeParty
}

export interface ApiDispute {
  dispute_id: string
  case_id: string
  priority: string
  trade_id: string
  parties: DisputeParties
  amount: string
  issue: string
  time_open: string
  deadline: string
  status: string
  created_at: string
}

export interface DisputesStats {
  open_disputes: number
  open_disputes_subtitle: string
  critical_disputes: number
  critical_disputes_subtitle: string
  resolved_today: number
  resolved_today_subtitle: string
  total_disputed_volume: string
  total_disputed_volume_subtitle: string
}

export interface DisputesResponse {
  disputes: ApiDispute[]
  stats: DisputesStats
  total: number
  page: number
  limit: number
  total_pages: number
}

// Fetcher function for SWR
export const disputesFetcher = async (url: string): Promise<DisputesResponse> => {
  const response = await apiClient.get<DisputesResponse>(url)
  return response.data
}

// Dispute Detail Types
export interface DisputeInfo {
  issue_type: string
  reported_by: string
  against: string
  trade_amount: string
  payment_method: string
  escrow_status: string
  opened: string
}

export interface ResolutionOption {
  amount?: string
  description: string
}

export interface ResolutionOptions {
  release_to_buyer: ResolutionOption
  release_to_seller: ResolutionOption
  split_escrow: ResolutionOption
  request_more_evidence: ResolutionOption
}

export interface DisputeDetailResponse {
  dispute_id: string
  case_id: string
  trade_id: string
  time_opened: string
  parties: DisputeParties
  countdown: string
  auto_refund_warning: string
  dispute_info: DisputeInfo
  evidence: any[]
  chat_history: any[]
  resolution_options: ResolutionOptions
  escrow_amount_xaf: number
  foreign_amount: number
  foreign_currency: string
  admin_notes: string | null
  status: string
  resolution: string | null
  resolution_note: string | null
  resolved_at: string | null
}

// Fetcher function for dispute details
export const disputeDetailFetcher = async (url: string): Promise<DisputeDetailResponse> => {
  const response = await apiClient.get<DisputeDetailResponse>(url)
  return response.data
}

// Flag Users Types
export interface FlagUsersRequest {
  reason: string
  flag_users: 'BUYER' | 'SELLER' | 'BOTH'
}

export interface FlagUsersResponse {
  message: string
  success: boolean
}

/**
 * Flag users in a dispute
 */
export async function flagDisputeUsers(
  disputeId: string,
  flagData: FlagUsersRequest
): Promise<FlagUsersResponse> {
  const response = await apiClient.post<FlagUsersResponse>(
    `/admin/disputes/${disputeId}/flag-users`,
    flagData
  )
  return response.data
}

// Ban User Types
export interface BanUserRequest {
  reason: string
  ban_user: 'BUYER' | 'SELLER'
  duration_days: number
}

export interface BanUserResponse {
  message: string
  success: boolean
}

/**
 * Ban a user in a dispute
 */
export async function banDisputeUser(
  disputeId: string,
  banData: BanUserRequest
): Promise<BanUserResponse> {
  const response = await apiClient.post<BanUserResponse>(
    `/admin/disputes/${disputeId}/ban-user`,
    banData
  )
  return response.data
}

// Admin Notes Types
export interface AdminNoteRequest {
  note: string
}

export interface AdminNoteResponse {
  message: string
  success: boolean
}

/**
 * Add admin note to a dispute
 */
export async function addDisputeNote(
  disputeId: string,
  noteData: AdminNoteRequest
): Promise<AdminNoteResponse> {
  const response = await apiClient.post<AdminNoteResponse>(
    `/admin/disputes/${disputeId}/notes`,
    noteData
  )
  return response.data
}

// Request Evidence Types
export interface RequestEvidenceRequest {
  message: string
  request_from: 'BUYER' | 'SELLER' | 'BOTH'
}

export interface RequestEvidenceResponse {
  message: string
  success: boolean
}

/**
 * Request evidence from parties in a dispute
 */
export async function requestDisputeEvidence(
  disputeId: string,
  evidenceData: RequestEvidenceRequest
): Promise<RequestEvidenceResponse> {
  const response = await apiClient.post<RequestEvidenceResponse>(
    `/admin/disputes/${disputeId}/request-evidence`,
    evidenceData
  )
  return response.data
}

// Resolve Dispute Types
export interface ResolveDisputeRequest {
  resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT'
  resolution_note?: string
  buyer_amount_xaf?: number
  seller_amount_xaf?: number
}

export interface ResolveDisputeResponse {
  message: string
  success: boolean
}

/**
 * Resolve a dispute
 */
export async function resolveDispute(
  disputeId: string,
  resolveData: ResolveDisputeRequest
): Promise<ResolveDisputeResponse> {
  const response = await apiClient.post<ResolveDisputeResponse>(
    `/admin/disputes/${disputeId}/resolve`,
    resolveData
  )
  return response.data
}
