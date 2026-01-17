import { apiClient } from './client'

// Types
export interface FinancialStats {
  total_platform_balance: number
  locked_in_escrow: number
  available_funds: number
  today_deposits: number
  deposits_change: string
  today_withdrawals: number
  withdrawals_change: string
  deposit_fees: number
  fees_change: string
  net_flow: number
  net_flow_label: string
}

export interface RecentDeposit {
  transaction_id: string
  user: string
  amount: number
  fee: number
  credited: number
  method: string
  status: string
  time: string
}

export interface RecentWithdrawal {
  transaction_id: string
  user: string
  amount: number
  method: string
  status: string
  time: string
}

export interface FinancialOverviewResponse {
  stats: FinancialStats
  recent_deposits: RecentDeposit[]
  recent_withdrawals: RecentWithdrawal[]
}

// Fetcher function for SWR
export const financialOverviewFetcher = async (url: string): Promise<FinancialOverviewResponse> => {
  const response = await apiClient.get<FinancialOverviewResponse>(url)
  return response.data
}
