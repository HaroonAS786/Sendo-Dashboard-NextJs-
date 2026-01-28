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

// AML Compliance Types
export interface AMLLimitTier {
  daily: number
  monthly: number
  yearly: number
}

export interface AMLLimits {
  standard_user: AMLLimitTier
  verified_business: AMLLimitTier
  premium_trader: AMLLimitTier
}

export interface AMLComplianceSettings {
  require_kyc_trading: boolean
  require_kyc_deposits: boolean
  require_kyc_withdrawals: boolean
  auto_reject_suspicious_docs: boolean
  aml_limits: AMLLimits
  rapid_deposit_alert: number
  rapid_withdrawal_alert: number
  high_cancellation_rate: number
  multiple_account_detection: boolean
  unusual_trade_volume: number
  auto_generate_monthly_reports: boolean
  transaction_threshold_reporting: number
  suspicious_activity_email_alerts: boolean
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

export const getAMLComplianceSettings = async (): Promise<AMLComplianceSettings> => {
  const response = await apiClient.get<AMLComplianceSettings>('/admin/settings/aml-compliance')
  return response.data
}

export const updateAMLComplianceSettings = async (
  data: AMLComplianceSettings
): Promise<AMLComplianceSettings> => {
  const response = await apiClient.patch<AMLComplianceSettings>('/admin/settings/aml-compliance', data)
  return response.data
}

// Notifications Types
export interface NotificationConfig {
  notification_key: string
  category: 'ADMIN_ALERT' | 'USER_NOTIFICATION'
  label: string
  description: string
  email_enabled: boolean
  in_app_enabled: boolean
}

export interface NotificationsSettings {
  admin_alerts: NotificationConfig[]
  user_notifications: NotificationConfig[]
  admin_email_recipients: string[]
  from_email: string
  from_name: string
  trade_warning_threshold: number
  dispute_urgency_alert: number
  daily_summary_report: boolean
}

export interface UpdateNotificationsRequest {
  notifications: NotificationConfig[]
  admin_email_recipients: string[]
  from_email: string
  from_name: string
  trade_warning_threshold: number
  dispute_urgency_alert: number
  daily_summary_report: boolean
}

export const getNotificationsSettings = async (): Promise<NotificationsSettings> => {
  const response = await apiClient.get<NotificationsSettings>('/admin/settings/notifications')
  return response.data
}

export const updateNotificationsSettings = async (
  data: UpdateNotificationsRequest
): Promise<NotificationsSettings> => {
  const response = await apiClient.patch<NotificationsSettings>('/admin/settings/notifications', data)
  return response.data
}

// Payment Method Types
export interface PaymentMethod {
  id: string
  method: string
  name: string
  enabled: boolean
  category: 'INSTANT' | 'BANK_TRANSFER'
  payment_time_minutes: number
  required_field_type: string
  custom_fields: any | null
  min_trade_amount: number
  max_trade_amount: number
  trade_currency: string
  min_trade_amount_xaf: number
  max_trade_amount_xaf: number
  supported_currencies: string[]
  requires_kyc: boolean
  kyc_verified_only: boolean
  enable_fees: boolean
  created_at: string
  updated_at: string
}

export interface CreatePaymentMethodRequest {
  method: string
  name: string
  category: 'INSTANT' | 'BANK_TRANSFER'
  payment_time_minutes: number
  required_field_type: string
  custom_fields?: any
  min_trade_amount: number
  max_trade_amount: number
  trade_currency: string
  min_trade_amount_xaf: number
  max_trade_amount_xaf: number
  supported_currencies: string[]
  requires_kyc: boolean
  kyc_verified_only: boolean
  enable_fees: boolean
}

export interface UpdatePaymentMethodRequest {
  name?: string
  enabled?: boolean
  payment_time_minutes?: number
  required_field_type?: string
  custom_fields?: any
  min_trade_amount?: number
  max_trade_amount?: number
  min_trade_amount_xaf?: number
  max_trade_amount_xaf?: number
  supported_currencies?: string[]
  requires_kyc?: boolean
  kyc_verified_only?: boolean
  enable_fees?: boolean
}

// Payment Method API Functions
export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const response = await apiClient.get<PaymentMethod[]>('/admin/settings/payment-methods')
  return response.data
}

export const createPaymentMethod = async (
  data: CreatePaymentMethodRequest
): Promise<PaymentMethod> => {
  const response = await apiClient.post<PaymentMethod>('/admin/settings/payment-methods', data)
  return response.data
}

export const updatePaymentMethod = async (
  method: string,
  data: UpdatePaymentMethodRequest
): Promise<PaymentMethod> => {
  const response = await apiClient.patch<PaymentMethod>(
    `/admin/settings/payment-methods/${method}`,
    data
  )
  return response.data
}

export const deletePaymentMethod = async (method: string): Promise<void> => {
  await apiClient.delete(`/admin/settings/payment-methods/${method}`)
}
