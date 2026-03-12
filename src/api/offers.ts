import { apiClient } from './client'

// Types
export interface OfferUser {
  id: string
  name: string
  verified: boolean
}

export interface AvailableAmount {
  amount: string
  min: string
  max: string
}

export interface ApiOffer {
  offer_id: string
  type: 'Buy' | 'Sell'
  user: OfferUser
  pair: string
  rate: string
  rate_change: string
  available_amount: AvailableAmount
  payment_method: string
  status: string
  created_at: string
}

export interface OffersStats {
  active_offers: number
  active_offers_change: string
  sell_offers: number
  sell_pairs_subtitle: string
  buy_offers: number
  buy_pairs_subtitle: string
  flagged_offers: number
  flagged_offers_reason: string
  top_currency_pairs: string[]
}

export interface OffersResponse {
  offers: ApiOffer[]
  stats: OffersStats
  total: number
  page: number
  limit: number
  total_pages: number
}

// Fetcher function for SWR
export const offersFetcher = async (url: string): Promise<OffersResponse> => {
  const response = await apiClient.get<OffersResponse>(url)
  return response.data
}

// Offer Detail Types
export interface OfferTrader {
  id: string
  name: string
  label: string
}

export interface OfferTrade {
  trade_id: string
  trader: OfferTrader
  amount: string
  status: string
  started: string
}

export interface OfferInfo {
  type: string
  currency_pair: string
  status: string
  original_amount: string
  traded_amount: string
  traded_percentage: string
  remaining_amount: string
  remaining_percentage: string
  min_trade_amount: string
  max_trade_amount: string
  created: string
  last_updated: string
}

export interface ExchangeRateMarketComparison {
  current_market_rate: string
  this_offer_rate: string
  deviation_percentage: string
  deviation_label: string
}

export interface ExchangeRate {
  rate: string
  per_unit: string
  market_comparison?: ExchangeRateMarketComparison
}

export interface OfferOwner {
  name: string
  email: string
  user_id: string
  kyc_status: string
  total_trades: number
  success_rate: string
  rating: string
  rating_count: number
  joined: string
}

export interface OfferPerformance {
  total_views: number
  trades_started: number
  conversion_rate: string
  avg_trade_size: string
  total_volume: string
}

export interface RiskAssessment {
  risk_level: string
  flags_detected: boolean
  rate_deviation: string
  rate_deviation_label: string
  user_history: string
  disputes_count: number
}

export interface OfferDetailResponse {
  offer_id: string
  created_by: string
  posted_at: string
  total_trades: number
  active_trades: number
  remaining_amount: string
  offer_info: OfferInfo
  exchange_rate: ExchangeRate
  payment_methods: string[]
  terms_and_notes: string
  offer_owner: OfferOwner
  performance: OfferPerformance
  risk_assessment: RiskAssessment
  trades: OfferTrade[]
}

// Fetcher function for offer details
export const offerDetailFetcher = async (url: string): Promise<OfferDetailResponse> => {
  const response = await apiClient.get<OfferDetailResponse>(url)
  return response.data
}

// Pause/Unpause Offer Types
export interface PauseOfferRequest {
  paused: boolean
  reason?: string
}

export interface PauseOfferResponse {
  message: string
  success: boolean
}

/**
 * Pause or unpause an offer
 */
export async function pauseOffer(
  offerId: string,
  pauseData: PauseOfferRequest
): Promise<PauseOfferResponse> {
  const response = await apiClient.post<PauseOfferResponse>(
    `/admin/offers/${offerId}/pause`,
    pauseData
  )
  return response.data
}

// Delete Offer Types
export interface DeleteOfferResponse {
  message: string
  success: boolean
}

/**
 * Delete an offer
 */
export async function deleteOffer(
  offerId: string
): Promise<DeleteOfferResponse> {
  const response = await apiClient.delete<DeleteOfferResponse>(
    `/admin/offers/${offerId}`
  )
  return response.data
}

// Update Offer Types
export interface UpdateOfferRequest {
  exchange_rate?: number
  available_amount?: number
  min_trade_amount?: number
  max_trade_amount?: number
  trade_instructions?: string
  auto_reply?: boolean
  online_status?: boolean
}

export interface UpdateOfferResponse {
  message: string
  success: boolean
}

/**
 * Update an offer
 */
export async function updateOffer(
  offerId: string,
  updateData: UpdateOfferRequest
): Promise<UpdateOfferResponse> {
  const response = await apiClient.patch<UpdateOfferResponse>(
    `/admin/offers/${offerId}`,
    updateData
  )
  return response.data
}

// Flag Offer Types
export interface FlagOfferRequest {
  reason?: string
  severity: 'LOW' | 'HIGH'
}

export interface FlagOfferResponse {
  message: string
  success: boolean
}

/**
 * Flag an offer for review
 */
export async function flagOffer(
  offerId: string,
  flagData: FlagOfferRequest
): Promise<FlagOfferResponse> {
  const response = await apiClient.post<FlagOfferResponse>(
    `/admin/offers/${offerId}/flag`,
    flagData
  )
  return response.data
}

// Ban User from Offers Types
export interface BanOfferUserRequest {
  reason: string
  duration_days?: number
}

export interface BanOfferUserResponse {
  message: string
  success: boolean
}

/**
 * Ban user from creating offers
 */
export async function banOfferUser(
  offerId: string,
  banData: BanOfferUserRequest
): Promise<BanOfferUserResponse> {
  const response = await apiClient.post<BanOfferUserResponse>(
    `/admin/offers/${offerId}/ban-user`,
    banData
  )
  return response.data
}
