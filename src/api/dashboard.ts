import apiClient from './client'

// Types
export interface DashboardAlert {
  severity: 'URGENT' | 'WARNING' | 'INFO'
  title: string
  description: string
  action_label: string
  action_url: string
}

export interface ActionQueues {
  open_disputes: number
  flagged_users: number
  escrow_discrepancies: number
  flagged_offers: number
}

export interface TodayOperations {
  deposits_amount: number
  deposits_change: string
  deposits_count: number
  withdrawals_amount: number
  withdrawals_change: string
  withdrawals_count: number
  trades_completed: number
  success_rate: number
  new_users: number
  active_trades: number
  net_flow: number
  revenue: number
}

export interface LiveActivity {
  type: string
  title: string
  description: string
  timestamp: string
  icon_color: string
}

export interface SystemHealth {
  service: string
  value: string
  status: string
  status_color: string
}

export interface QuickAction {
  label: string
  subtitle: string
  url: string
  icon: string
}

export interface DashboardResponse {
  alerts: DashboardAlert[]
  action_queues: ActionQueues
  today_operations: TodayOperations
  live_activity: LiveActivity[]
  system_health: SystemHealth[]
  quick_actions: QuickAction[]
}

// Fetcher function for SWR
export const dashboardFetcher = async (url: string): Promise<DashboardResponse> => {
  const response = await apiClient.get<DashboardResponse>(url)
  return response.data
}
