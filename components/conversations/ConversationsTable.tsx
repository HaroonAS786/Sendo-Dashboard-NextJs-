import UserAvatar from '@/components/transactions/UserAvatar'
import StatusBadge from '@/components/transactions/StatusBadge'
import { useRouter } from 'next/navigation'

export interface Conversation {
  id: string
  chatId: string
  seller: { id: string; name: string; initials: string; verified: boolean }
  buyer: { id: string; name: string; initials: string; verified: boolean }
  currencyPair: string
  amount: string
  amountXAF: string
  messageCount: number
  lastMessage: string
  lastMessageColor?: 'red' | 'default'
  lastActivity: string
  status: 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit' | 'flagged'
  statusLabel: string
}

interface ConversationsTableProps {
  conversations: Conversation[]
  onOpenChat: (id: string) => void
  onReviewChat?: (id: string) => void
  onViewChat?: (id: string) => void
  onExport: (chatId: string) => void
  exportingChatId?: string | null
}

export default function ConversationsTable({ conversations, onOpenChat, onReviewChat, onViewChat, onExport, exportingChatId }: ConversationsTableProps) {
  const router = useRouter()

  const handleUserClick = (userId: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent row click if there is one
    router.push(`/users/${userId}`)
  }
  //console.log('conversations', conversations)
  const getStatusType = (status: string): 'active' | 'buyer-paid' | 'disputed' | 'completed' | 'pending-deposit' => {
    if (status === 'active') return 'active'
    if (status === 'buyer-paid') return 'buyer-paid'
    if (status === 'disputed') return 'disputed'
    if (status === 'completed') return 'completed'
    if (status === 'flagged') return 'pending-deposit'
    return 'active'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADE ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PARTICIPANTS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CURRENCY PAIR</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AMOUNT</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">MESSAGES</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">LAST ACTIVITY</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {conversations.map((conversation) => (
              <tr key={conversation.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{conversation.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2 mb-1">
                    <button
                      onClick={(e) => handleUserClick(conversation.seller.id, e)}
                      className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <UserAvatar
                        name={conversation.seller.name}
                        initials={conversation.seller.initials}
                        verified={conversation.seller.verified}
                      />
                      <span className="text-xs text-gray-500">(Seller)</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleUserClick(conversation.buyer.id, e)}
                      className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <UserAvatar
                        name={conversation.buyer.name}
                        initials={conversation.buyer.initials}
                        verified={conversation.buyer.verified}
                      />
                      <span className="text-xs text-gray-500">(Buyer)</span>
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{conversation.currencyPair}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex flex-col">
                    <span>{conversation.amount}</span>
                    <span className="text-xs text-gray-500">({conversation.amountXAF})</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">{conversation.messageCount} messages</span>
                    <span className={`text-xs ${conversation.lastMessageColor === 'red' ? 'text-red-600' : 'text-gray-500'}`}>
                      Last: "{conversation.lastMessage}"
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{conversation.lastActivity}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={getStatusType(conversation.status)} label={conversation.statusLabel} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  {conversation.status === 'active' || conversation.status === 'buyer-paid' ? (
                    <button
                      onClick={() => onOpenChat(conversation.chatId)}
                      className="px-3 py-1 bg-[#3B82F6] text-white rounded-md hover:bg-[#3B82F6] text-xs font-medium"
                    >
                      Open Chat
                    </button>
                  ) : conversation.status === 'disputed' || conversation.status === 'flagged' ? (
                    <button
                      onClick={() => onReviewChat?.(conversation.chatId)}
                      className="px-3 py-1 bg-[#3B82F6] text-white rounded-md hover:bg-[#3B82F6] text-xs font-medium"
                    >
                      Review Chat
                    </button>
                  ) : (
                    <button
                      onClick={() => onViewChat?.(conversation.chatId)}
                      className="px-3 py-1 bg-[#3B82F6] text-white rounded-md hover:bg-[#3B82F6] text-xs font-medium"
                    >
                      View Chat
                    </button>
                  )}
                  <button
                    onClick={() => onExport(conversation.chatId)}
                    disabled={exportingChatId === conversation.chatId}
                    className="px-3 py-1 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    {exportingChatId === conversation.chatId ? (
                      <>
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-700"></div>
                        <span>Exporting...</span>
                      </>
                    ) : (
                      'Export'
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

