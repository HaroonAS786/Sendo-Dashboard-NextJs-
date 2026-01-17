import { apiClient } from './client'

// Types
export interface AnalyticsStats {
  total_volume: number
  volume_change: string
  completed_trades: number
  trades_change: string
  avg_trade_value: number
  avg_value_change: string
  success_rate: number
  success_rate_change: string
}

export interface TradeVolumeTrend {
  date: string
  deposits: number
  trades: number
  withdrawals: number
}

export interface VolumeByCurrency {
  pair: string
  volume: number
  trades: number
  share: number
}

export interface CompletionByPaymentMethod {
  method: string
  trades: number
  completion_rate: number
  avg_time_minutes: number
}

export interface TopPerformingUser {
  user_id: string
  name: string
  total_volume: number
  trades: number
  success_rate: number
  avg_rating: number
  fee_revenue: number
}

export interface AnalyticsDashboardResponse {
  stats: AnalyticsStats
  trade_volume_trend: TradeVolumeTrend[]
  volume_by_currency: VolumeByCurrency[]
  completion_by_payment_method: CompletionByPaymentMethod[]
  top_performing_users: TopPerformingUser[]
}

// Fetcher function for SWR
export const analyticsDashboardFetcher = async (url: string): Promise<AnalyticsDashboardResponse> => {
  const response = await apiClient.get<AnalyticsDashboardResponse>(url)
  return response.data
}
