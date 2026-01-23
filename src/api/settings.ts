import { apiClient } from './client'

// Exchange Rate Types
export interface ExchangeRate {
  currency_pair: string
  rate: number
  last_updated: string
  hours_ago: number
  source: string
}

// Trading Fees Settings Types
export interface TradingFeesSettings {
  kyc_maximum_fee: number
  kyc_percentage_fee: number
  trade_minimum_limit: number
  trade_maximum_limit: number
  payment_method_limits: any[]
  require_id_for_transfer: boolean
  enable_instant_transfer: boolean
  auto_approve: boolean
  free_transfers: boolean
  require_escrow_for_dispute: boolean
  xaf_deposit_fee: number
  xaf_withdrawal_fee: number
  trade_fee: number
  daily_trading_limit: number
  monthly_trading_limit: number
  yearly_trading_limit: number
  instant_payment_timer: number
  bank_transfer_timer: number
  auto_refund_timeout: number
  auto_hire_threshold: number
  allow_offer_creation: boolean
  allow_trades: boolean
  allow_deposits: boolean
  allow_withdrawals: boolean
  require_kyc_all_actions: boolean
  exchange_rates: ExchangeRate[]
}

// Update Trading Fees Request (partial)
export interface UpdateTradingFeesRequest {
  kyc_maximum_fee?: number
  kyc_percentage_fee?: number
  trade_minimum_limit?: number
  trade_maximum_limit?: number
  require_id_for_transfer?: boolean
  enable_instant_transfer?: boolean
  auto_approve?: boolean
  free_transfers?: boolean
  require_escrow_for_dispute?: boolean
  xaf_deposit_fee?: number
  xaf_withdrawal_fee?: number
  trade_fee?: number
  daily_trading_limit?: number
  monthly_trading_limit?: number
  yearly_trading_limit?: number
  instant_payment_timer?: number
  bank_transfer_timer?: number
  auto_refund_timeout?: number
  auto_hire_threshold?: number
  allow_offer_creation?: boolean
  allow_trades?: boolean
  allow_deposits?: boolean
  allow_withdrawals?: boolean
  require_kyc_all_actions?: boolean
}

// Update Exchange Rate Request
export interface UpdateExchangeRateRequest {
  rate: number
}

// API Functions
export const getTradingFeesSettings = async (): Promise<TradingFeesSettings> => {
  const response = await apiClient.get<TradingFeesSettings>('/admin/settings/trading-fees')
  return response.data
}

export const updateTradingFeesSettings = async (
  data: UpdateTradingFeesRequest
): Promise<TradingFeesSettings> => {
  const response = await apiClient.patch<TradingFeesSettings>('/admin/settings/trading-fees', data)
  return response.data
}

export const fetchLatestExchangeRates = async (): Promise<ExchangeRate[]> => {
  const response = await apiClient.post<ExchangeRate[]>('/admin/settings/exchange-rates/fetch')
  return response.data
}

export const updateExchangeRate = async (
  currencyPair: string,
  data: UpdateExchangeRateRequest
): Promise<ExchangeRate> => {
  // URL encode the currency pair (e.g., USD/XAF -> USD%2FXAF)
  const encodedPair = encodeURIComponent(currencyPair)
  const response = await apiClient.patch<ExchangeRate>(
    `/admin/settings/exchange-rates/${encodedPair}`,
    data
  )
  return response.data
}
