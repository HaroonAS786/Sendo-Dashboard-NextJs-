import apiClient from './client'

// Types
export interface UserStats {
  total_users: number
  total_users_growth: string
  verified_users: number
  verified_users_growth: string
  pending_kyc: number
  pending_kyc_growth: string
  frozen_accounts: number
  frozen_accounts_growth: string
}

export interface MonthlyLimit {
  limit: string
  used: string
  percentage: number
  currency: string
}

export interface User {
  id: string
  username: string
  email: string
  full_name: string
  phone: string
  kyc_status: 'NOT_STARTED' | 'IN_PROGRESS' | 'APPROVED' | 'DECLINED' | 'VERIFIED' | 'REJECTED' | 'NOT_VERIFIED'
  account_status: 'ALL' | 'ACTIVE' | 'FROZEN'
  wallet_balance: string | null
  currency: string | null
  wallet_locked: boolean
  monthly_limit: MonthlyLimit | null
  total_trades: number
  completion_rate: number
  rating: number | null
  review_count: number | null
  created_at: string
  last_login_at: string | null
  is_pro: boolean
}

export interface Pagination {
  current_page: number
  per_page: number
  total_items: number
  total_pages: number
  has_previous: boolean
  has_next: boolean
}

export interface UsersResponse {
  stats: UserStats
  users: User[]
  pagination: Pagination
}

export interface UsersQueryParams {
  page?: number
  limit?: number
  search?: string
  kyc_status?: string
  account_status?: string
  aml_status?: string
}

// Fetcher function for SWR
export const usersFetcher = async (url: string): Promise<UsersResponse> => {
  const response = await apiClient.get<UsersResponse>(url)
  return response.data
}

// User Details Types
export interface UserDetails {
  id: string
  username: string
  email: string
  first_name: string
  last_name: string
  phone_country_code: string
  phone_number: string
  full_phone: string
  language: string
  is_email_verified: boolean
  kyc_status: string
  is_licensed_money_exchanger: boolean
  failed_login_attempts: number
  last_login_at: string | null
  last_failed_login_at: string | null
  dispute_count: number
  country: string | null
  registered_ip: string | null
  created_at: string
  updated_at: string
  statistics: {
    total_trades: number
    trades_last_30_days: number
    rating: number | null
    review_count: number | null
    completion_rate: number
    avg_response_time: number
  }
  wallet: {
    id: string
    balance: string
    hold_balance: string
    locked_in_escrow: string
    total_balance: string
    state: string
    total_deposits: string
    total_withdrawals: string
    total_fees_paid: string
    currency: string
    created_at: string
  }
  kyc_info: {
    status: string
    provider: string
    didit_session_id: string
    verified_at: string
    expires_at: string
    rejection_reason: string | null
  }
  aml_compliance: {
    daily_limit: {
      type: string
      limit: string
      used: string
      percentage: number
      currency: string
      is_approaching: boolean
      resets_at: string
    }
    monthly_limit: {
      type: string
      limit: string
      used: string
      percentage: number
      currency: string
      is_approaching: boolean
      resets_at: string
    }
    yearly_limit: {
      type: string
      limit: string
      used: string
      percentage: number
      currency: string
      is_approaching: boolean
      resets_at: string
    }
    has_warnings: boolean
    warning_message: string | null
  }
  activity_flags: any[]
  account_status: string,
  registered_business_name: string | null
  tax_id_registration_number: string | null
  business_verification_status: string | null
  business_address: string | null
  account_tier: string
}

export interface Trade {
  trade_id: string
  type: string
  amount: string
  partner: string
  payment_method: string | null
  status: string
  date: string
  timestamp: string
}

export interface TradesResponse {
  trades: Trade[]
  total: number
  page: number
  limit: number
  total_pages: number
}

export interface Dispute {
  id: string
  case_id: string
  exchange_request_id: string
  reported_by_id: string
  partner_id: string
  assigned_admin_id: string | null
  assigned_at: string | null
  issue_type: string
  description: string
  status: string
  resolution: string | null
  resolution_note: string | null
  resolved_by: string | null
  resolved_at: string | null
  submitted_at: string
  under_review_at: string | null
  partner_contacted_at: string | null
  auto_refund_at: string
  created_at: string
  updated_at: string
  reported_by: {
    username: string
    email: string
  }
  partner: {
    username: string
    email: string
  }
  exchange_request: {
    id: string
    requested_amount: string
    paid_amount: string
    payment_currency: string
    exchange_currency: string
  }
}

export interface DisputesResponse {
  disputes: Dispute[]
  total: number
  page: number
  limit: number
  total_pages: number
}

export interface PaymentMethod {
  id: string
  method: string
  account_name: string
  email: string | null
  identifier: string | null
  iban: string | null
  bic_swift_code: string | null
  is_verified: boolean
  status: string
  flagged_reason: string | null
  usage_count: number
  total_volume: string
  success_rate: number
  created_at: string
}

export interface PaymentMethodsResponse {
  payment_methods: PaymentMethod[]
  total: number
  page: number
  limit: number
  total_pages: number
}

// Fetcher functions for SWR
export const userDetailsFetcher = async (url: string): Promise<UserDetails> => {
  const response = await apiClient.get<UserDetails>(url)
  return response.data
}

export const userTradesFetcher = async (url: string): Promise<TradesResponse> => {
  const response = await apiClient.get<TradesResponse>(url)
  return response.data
}

export const userDisputesFetcher = async (url: string): Promise<DisputesResponse> => {
  const response = await apiClient.get<DisputesResponse>(url)
  return response.data
}

export const userPaymentMethodsFetcher = async (url: string): Promise<PaymentMethodsResponse> => {
  const response = await apiClient.get<PaymentMethodsResponse>(url)
  return response.data
}

// Activity Timeline Types
export interface Activity {
  timestamp: string
  activity_type: string
  description: string
  metadata: Record<string, any>
  severity: 'success' | 'warning' | 'info' | 'danger'
}

export interface ActivityTimelineResponse {
  activities: Activity[]
  total: number
  page: number
  limit: number
}

// Transactions Types
export interface Transaction {
  id: string
  type: string
  status: string
  amount_requested: string
  fee_applied: string
  amount_paid: string
  currency: string
  reference: string
  description: string
  payment_method: string
  balance_after: string
  created_at: string
}

export interface TransactionsResponse {
  transactions: Transaction[]
  summary: {
    total_in: string
    total_out: string
    net_change: string
    current_balance: string
    currency: string
  }
  total: number
  page: number
  limit: number
  total_pages: number
}

// Reviews Types
export interface Review {
  id: string
  reviewer_id: string
  reviewer_username: string
  reviewer_email: string
  rating: number
  comment: string
  trade_id: string
  trade_amount: string
  created_at: string
}

export interface RatingBreakdown {
  stars: number
  count: number
  percentage: number
}

export interface ReviewsResponse {
  total: number
  page: number
  limit: number
  total_pages: number
  average_rating: number | null
  rating_breakdown: RatingBreakdown[]
  reviews: Review[]
}

// Fetcher functions for SWR
export const userActivityTimelineFetcher = async (url: string): Promise<ActivityTimelineResponse> => {
  const response = await apiClient.get<ActivityTimelineResponse>(url)
  return response.data
}

export const userTransactionsFetcher = async (url: string): Promise<TransactionsResponse> => {
  const response = await apiClient.get<TransactionsResponse>(url)
  return response.data
}

export const userReviewsFetcher = async (url: string): Promise<ReviewsResponse> => {
  const response = await apiClient.get<ReviewsResponse>(url)
  return response.data
}

// User Action Types
export interface UserActionRequest {
  action: string
  reason: string
}

export interface UserActionResponse {
  message: string
  success: boolean
}

/**
 * Perform an action on a user (e.g., FREEZE, UNFREEZE, etc.)
 */
export async function performUserAction(
  userId: string,
  action: string,
  reason: string
): Promise<UserActionResponse> {
  const response = await apiClient.post<UserActionResponse>(
    `/admin/users/${userId}/action`,
    {
      action,
      reason,
    }
  )
  return response.data
}

// AML Limits Types
export interface AMLLimitsRequest {
  daily_limit: number
  monthly_limit: number
  yearly_limit: number
  notes: string
}

export interface AMLLimitsResponse {
  message: string
  success: boolean
}

/**
 * Update AML limits for a user
 */
export async function updateAMLLimits(
  userId: string,
  limits: AMLLimitsRequest
): Promise<AMLLimitsResponse> {
  const response = await apiClient.patch<AMLLimitsResponse>(
    `/admin/users/${userId}/aml-limits`,
    limits
  )
  return response.data
}

// Warning Email Types
export interface WarningEmailRequest {
  subject: string
  message: string
  severity: 'HIGH' | 'LOW'
}

export interface WarningEmailResponse {
  message: string
  success: boolean
}

/**
 * Send warning email to a user
 */
export async function sendWarningEmail(
  userId: string,
  warning: WarningEmailRequest
): Promise<WarningEmailResponse> {
  const response = await apiClient.post<WarningEmailResponse>(
    `/admin/users/${userId}/send-warning`,
    warning
  )
  return response.data
}
