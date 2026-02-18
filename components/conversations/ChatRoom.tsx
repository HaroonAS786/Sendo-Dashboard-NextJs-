import React from 'react'
import { useRouter } from 'next/navigation'

export interface ChatMessage {
  sender: string
  role: 'Seller' | 'Buyer'
  time: string
  message: string
  isSystem?: boolean
  systemType?: 'trade-started' | 'payment-sent' | 'trade-marked'
}

interface ChatRoomProps {
  tradeId: string
  currencyPair: string
  amount: string
  amountXAF: string
  seller: { id: string; name: string; initials: string; verified: boolean }
  buyer: { id: string; name: string; initials: string; verified: boolean }
  messages: ChatMessage[]
  tradeStartedAt: string
  onSendAdminMessage: (message: string) => void
}

export default function ChatRoom({ tradeId, currencyPair, amount, amountXAF, seller, buyer, messages, tradeStartedAt, onSendAdminMessage }: ChatRoomProps) {
  const router = useRouter()
  const [adminMessage, setAdminMessage] = React.useState('')

  const handleSend = () => {
    if (adminMessage.trim()) {
      onSendAdminMessage(adminMessage)
      setAdminMessage('')
    }
  }

  const handleUserClick = (userId: string) => {
    router.push(`/users/${userId}`)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col h-full">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm text-gray-600">Trade #{tradeId}</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Trade Chat Room</h2>
        <p className="text-sm text-gray-600 mb-1">{currencyPair} • {amount} ↔ {amountXAF}</p>
        <p className="text-sm text-gray-600">
          <button
            onClick={() => handleUserClick(seller.id)}
            className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            {seller.name}
          </button>
          {' '}(Seller) ↔{' '}
          <button
            onClick={() => handleUserClick(buyer.id)}
            className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            {buyer.name}
          </button>
          {' '}(Buyer)
        </p>
      </div>

      {/* Chat Messages */}
      <div className="h-[700px] overflow-y-auto space-y-4 mb-4 pb-4 border-b border-gray-200">
        {/* Trade Started Banner */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
          Trade started at {tradeStartedAt} • 45-minute timer activated
        </div>

        {messages.map((msg, index) => {
          if (msg.isSystem) {
            // let bannerText = ''
            // if (msg.systemType === 'trade-started') {
            //   bannerText = `${msg.sender} marked trade as started`
            // } else if (msg.systemType === 'payment-sent') {
            //   bannerText = `${msg.sender} marked payment as sent`
            // } else if (msg.systemType === 'trade-marked') {
            //   bannerText = `${msg.sender} marked trade as started`
            // }

            return (
              <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                {msg.message}
              </div>
            )
          }

          const isSeller = msg.role === 'Seller'
          return (
            <div key={index} className={`flex ${isSeller ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-md ${isSeller ? 'bg-white' : 'bg-blue-600'} ${isSeller ? 'border border-gray-200' : ''} rounded-lg p-3`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold ${isSeller ? 'text-gray-900' : 'text-white'}`}>
                    {msg.sender}
                  </span>
                  <span className={`text-xs ${isSeller ? 'text-gray-500' : 'text-blue-100'}`}>
                    {msg.time}
                  </span>
                </div>
                <p className={`text-sm ${isSeller ? 'text-gray-900' : 'text-white'}`}>
                  {msg.message}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Admin Message Input */}
      <div>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={adminMessage}
            onChange={(e) => setAdminMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Admin message (visible to both parties)..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={handleSend}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-gray-500">
          Chat is view-only for admins. Use admin actions in sidebar to intervene.
        </p>
      </div>
    </div>
  )
}

