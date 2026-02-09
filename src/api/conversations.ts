import { apiClient } from './client'

export interface ConversationParticipant {
  id: string
  name: string
  initials: string
}

export interface ApiConversation {
  trade_id: string
  chat_id: string
  participants: ConversationParticipant[]
  currency_pair: string
  amount: string
  messages: number
  last_message: string
  last_activity: string
  status: string
  status_color: string
}

export interface ConversationsStats {
  active_conversations: number
  active_conversations_subtitle: string
  flagged_chats: number
  flagged_chats_subtitle: string
  avg_messages_per_trade: number
  avg_messages_subtitle: string
  total_messages_today: number
  messages_change_percent: string
}

export interface ConversationsResponse {
  conversations: ApiConversation[]
  stats: ConversationsStats
  total: number
  page: number
  limit: number
  total_pages: number
}

export const conversationsFetcher = async (url: string): Promise<ConversationsResponse> => {
  const response = await apiClient.get<ConversationsResponse>(url)
  return response.data
}

export interface ConversationMessage {
  sender_id: string
  sender_name: string
  message: string
  timestamp: string
  is_system_message: boolean
}

export interface TradeDetails {
  trade_id: string
  amount: string
  xaf_locked: string
  rate: string
  method: string
  status: string
  time_remaining: string
}

export interface ConversationParticipantDetail {
  id: string
  name: string
}

export interface ConversationParticipants {
  buyer: ConversationParticipantDetail
  seller: ConversationParticipantDetail
}

export interface ConversationDetailResponse {
  chat_id: string
  trade_details: TradeDetails
  messages: ConversationMessage[]
  participants: ConversationParticipants
  can_release_escrow: boolean
  can_refund: boolean
  can_cancel: boolean
  can_open_dispute: boolean
}

export const conversationDetailFetcher = async (url: string): Promise<ConversationDetailResponse> => {
  const response = await apiClient.get<ConversationDetailResponse>(url)
  return response.data
}

export interface FlagConversationRequest {
  reasons: string[]
  notes?: string
}

export interface FlagConversationResponse {
  message: string
  success: boolean
}

/**
 * Flag a conversation for review
 */
export async function flagConversation(
  chatId: string,
  flagData: FlagConversationRequest
): Promise<FlagConversationResponse> {
  const response = await apiClient.post<FlagConversationResponse>(
    `/admin/conversations/${chatId}/flag`,
    flagData
  )
  return response.data
}

export interface OpenDisputeResponse {
  message: string
  success: boolean
}

/**
 * Open a dispute for a conversation
 */
export async function openDispute(
  chatId: string
): Promise<OpenDisputeResponse> {
  const response = await apiClient.post<OpenDisputeResponse>(
    `/admin/conversations/${chatId}/open-dispute`,
    {}
  )
  return response.data
}

export interface CancelTradeResponse {
  message: string
  success: boolean
}

/**
 * Cancel a trade for a conversation
 */
export async function cancelTrade(
  chatId: string
): Promise<CancelTradeResponse> {
  const response = await apiClient.post<CancelTradeResponse>(
    `/admin/conversations/${chatId}/cancel-trade`,
    {}
  )
  return response.data
}

export interface RefundSellerResponse {
  message: string
  success: boolean
}

/**
 * Refund seller for a conversation
 */
export async function refundSeller(
  chatId: string
): Promise<RefundSellerResponse> {
  const response = await apiClient.post<RefundSellerResponse>(
    `/admin/conversations/${chatId}/refund-seller`,
    {}
  )
  return response.data
}

export interface ReleaseEscrowResponse {
  message: string
  success: boolean
}

/**
 * Release escrow to buyer for a conversation
 */
export async function releaseEscrow(
  chatId: string
): Promise<ReleaseEscrowResponse> {
  const response = await apiClient.post<ReleaseEscrowResponse>(
    `/admin/conversations/${chatId}/release-escrow`,
    {}
  )
  return response.data
}

export interface SendAdminMessageRequest {
  message: string
}

export interface SendAdminMessageResponse {
  message: string
  success: boolean
}

/**
 * Send an admin message to a conversation
 */
export async function sendAdminMessage(
  chatId: string,
  messageData: SendAdminMessageRequest
): Promise<SendAdminMessageResponse> {
  const response = await apiClient.post<SendAdminMessageResponse>(
    `/admin/conversations/${chatId}/send-message`,
    messageData
  )
  return response.data
}
