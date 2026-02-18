import { apiClient } from './client'

// Existing Message and Sender interfaces
export interface Message {
    chat_id: string
    content: string
    created_at: string
    data: any
    exchange_id: any
    id: string
    is_read: boolean
    sender: Sender
    sender_id: string
    type: string
    updated_at: string
  imageUrls?: string[]
  }

  export interface Sender {
    first_name: string
    id: string
    last_name: string
    username: string
  name?: string
  email?: string
  picture?: string
}

// Chat Member interfaces
export interface ChatMember {
  id: string
  chat_id: string
  user_id: string
  createdAt: string
  updatedAt: string
  joinedAt: string
  user: {
    id: string
    username: string
    first_name: string
    last_name: string
    is_online?: boolean
    email?: string
    picture?: string
  }
  is_online: boolean
}

// Chat interfaces for support chats list
export interface Chat {
  id: string
  subject: string
  user: {
    id: string
    name: string
    email: string
    profile_picture_url?: string
  }
  last_message: string
  last_message_at: string
  unread_count: number
  created_at: string
  status: string
  category?: string
}

// Chats Response for support chats list
export interface ChatsResponse {
  chats: Chat[]
  total: number
  page: number
  limit: number
  total_pages: number
}

// Messages Response
export interface MessagesResponse {
  data: Message[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
    hasNext: boolean
    hasPrev?: boolean
  }
  chat: {
    id: string
    name: string
    created_at: string
    updated_at: string
    request_id: string | null
    exchange_id: string
    members: ChatMember[]
    exchange: any
    request: any
  }
}

// Chat Info Response
export interface ChatInfoResponse {
  id: string
  name: string
  created_at: string
  updated_at: string
  request_id: string | null
  exchange_id: string
  members: ChatMember[]
  exchange: any
  request: any
}

// Query parameters for chats
export interface ChatsQueryParams {
  page?: number
  limit?: number
  search?: string
}

// Query parameters for messages
export interface MessagesQueryParams {
  chatId: string
  page?: number
  limit?: number
}

// Build query string for chats
export function buildChatsQuery(params: ChatsQueryParams): string {
  const queryParams = new URLSearchParams()
  if (params.page) queryParams.append('page', params.page.toString())
  if (params.limit) queryParams.append('limit', params.limit.toString())
  if (params.search) queryParams.append('search', params.search)
  return `/admin/support/chats?${queryParams.toString()}`
}

// Build query string for messages
export function buildMessagesQuery(params: MessagesQueryParams): string {
  const queryParams = new URLSearchParams()
  if (params.page) queryParams.append('page', params.page.toString())
  if (params.limit) queryParams.append('limit', params.limit.toString())
  return `/admin/support/chat/${params.chatId}/messages?${queryParams.toString()}`
}

// Fetcher function for chats
export const chatsFetcher = async (url: string): Promise<ChatsResponse> => {
  const response = await apiClient.get<ChatsResponse>(url)
  return response.data
}

// Fetcher function for messages
export const messagesFetcher = async (url: string): Promise<MessagesResponse> => {
  const response = await apiClient.get<MessagesResponse>(url)
  return response.data
}

// Fetcher function for chat info
export const chatInfoFetcher = async (url: string): Promise<ChatInfoResponse> => {
  const response = await apiClient.get<ChatInfoResponse>(url)
  return response.data
}

// Create Support Chat Response
export interface CreateSupportChatResponse {
  chat_id: string
  created_at: string
  participants: Array<{
    user_id: string
    name: string
    email: string
  }>
  message_count: number
}

// Create support chat function
export const createSupportChat = async (userId: string): Promise<CreateSupportChatResponse> => {
  const response = await apiClient.post<CreateSupportChatResponse>(`/admin/support/chat/${userId}`)
  return response.data
}

// Support stats types
export interface SupportStats {
  avg_response_time: string
  resolved_today: number
  satisfaction_rate: number
  total_open: number
  total_ratings: number
  improvement: string
}

// Support stats fetcher
export const supportStatsFetcher = async (url: string): Promise<SupportStats> => {
  const response = await apiClient.get<SupportStats>(url)
  return response.data
}

// Resolve ticket request/response types
export interface ResolveTicketRequest {
  resolution_note?: string
}

export interface ResolveTicketResponse {
  message: string
  success: boolean
}

// Resolve support ticket function
export const resolveSupportTicket = async (
  chatId: string,
  data: ResolveTicketRequest
): Promise<ResolveTicketResponse> => {
  const response = await apiClient.post<ResolveTicketResponse>(
    `/admin/support/tickets/${chatId}/resolve`,
    data
  )
  return response.data
}

// Add note request/response types
export interface AddNoteRequest {
  note: string
}

export interface AddNoteResponse {
  message: string
  success: boolean
}

// Add note to support ticket function
export const addNoteToTicket = async (
  chatId: string,
  data: AddNoteRequest
): Promise<AddNoteResponse> => {
  const response = await apiClient.post<AddNoteResponse>(
    `/admin/support/tickets/${chatId}/notes`,
    data
  )
  return response.data
}

// Upload chat attachments function
// Returns array of messages (one per file uploaded)
export const uploadChatAttachments = async (
  chatId: string,
  files: File[]
): Promise<Message[]> => {
  const formData = new FormData()
  files.forEach((file) => {
    formData.append('files', file)
  })

  console.log('formData', JSON.stringify(formData, null, 2))

  const response = await apiClient.post<Message | Message[]>(
    `/admin/support/chat/${chatId}/attachments/upload`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Optional: may be required for newer Axios versions in React Native
      transformRequest: (data) => data, 
    }
  )
  // Normalize response to always return an array
  const data = response.data
  return Array.isArray(data) ? data : [data]
}
