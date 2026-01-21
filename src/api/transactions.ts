import { apiClient } from './client'

export interface TransactionUser {
  id: string
  name: string
  email: string
}

export interface BackendTransaction {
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
  source: string
  balance_after: string
  user?: TransactionUser
  participants?: {
    seller: {
      id: string
      name: string
      email: string
    }
    buyer: {
      id: string
      name: string
      email: string
    }
  }
  created_at: string
  updated_at: string
}

export interface TransactionStats {
  total_count: number
  total_volume: string
  deposits_count: number
  deposits_volume: string
  withdrawals_count: number
  withdrawals_volume: string
  exchanges_count: number
  exchanges_volume: string
  total_fees_collected: string
  pending_count: number
  failed_count: number
  review_count: number
}

export interface TransactionsResponse {
  transactions: BackendTransaction[]
  stats: TransactionStats
  total: number
  page: number
  limit: number
  total_pages: number
}

export type TransactionFilterStatus = 'ALL' | 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'EXCHANGE' | 'SYSTEM'
export type TransactionFilterType =
  | 'ALL'
  | 'IN_PROGRESS'
  | 'PROCESSING'
  | 'PENDING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'REVIEW'

export interface TransactionsQueryParams {
  page?: number
  limit?: number
  status?: TransactionFilterStatus
  type?: TransactionFilterType
  search?: string
}

export function buildTransactionsQuery(params: TransactionsQueryParams): string {
  const searchParams = new URLSearchParams()

  searchParams.set('page', String(params.page ?? 1))
  searchParams.set('limit', String(params.limit ?? 20))

  if (params.type) {
    searchParams.set('type', params.type)
  }

  if (params.status) {
    searchParams.set('status', params.status)
  }

  if (params.search) {
    searchParams.set('search', params.search)
  }

  return `/admin/transactions?${searchParams.toString()}`
}

export const transactionsFetcher = async (url: string): Promise<TransactionsResponse> => {
  const response = await apiClient.get<TransactionsResponse>(url)
  return response.data
}

// Transaction Detail Types
export interface TransactionDetailMetadata {
  type?: string
  exchange_id?: string
  exchange_request_id?: string
  wallet_hold_balance_id?: string
}

export interface TransactionDetailTradeInfo {
  exchange_request_id?: string
  exchange_id?: string
  status?: string
  from_currency?: string
  to_currency?: string
}

export interface TransactionDetailParticipant {
  id: string
  name: string
  email: string
  payment_method?: Record<string, any>
}

export interface TransactionDetailParticipants {
  seller?: TransactionDetailParticipant
  buyer?: TransactionDetailParticipant
}

export interface TransactionDetail {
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
  source: string
  balance_after: string
  wallet_id?: string
  metadata?: TransactionDetailMetadata
  user?: TransactionUser
  created_at: string
  updated_at: string
  participants?: TransactionDetailParticipants
  trade_info?: TransactionDetailTradeInfo
}

// Timeline Types
export interface TimelineEvent {
  timestamp: string
  event: string
  description: string
  status: string
}

export interface TransactionTimelineResponse {
  transaction_id: string
  type: string
  current_status: string
  timeline: TimelineEvent[]
}

// Fetcher functions
export const transactionDetailFetcher = async (url: string): Promise<TransactionDetail> => {
  const response = await apiClient.get<TransactionDetail>(url)
  return response.data
}

export const transactionTimelineFetcher = async (url: string): Promise<TransactionTimelineResponse> => {
  const response = await apiClient.get<TransactionTimelineResponse>(url)
  return response.data
}
