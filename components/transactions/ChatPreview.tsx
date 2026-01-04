import React from 'react'

interface ChatMessage {
  sender: string
  role: 'Seller' | 'Buyer'
  time: string
  message: string
}

interface ChatPreviewProps {
  messages: ChatMessage[]
  sellerName: string
  buyerName: string
  onOpenFullChat: () => void
  onExportChat: () => void
}

export default function ChatPreview({ messages, sellerName, buyerName, onOpenFullChat, onExportChat }: ChatPreviewProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Chat Preview</h2>
      <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
        {messages.map((msg, index) => {
          const isSeller = msg.role === 'Seller'
          const displayName = isSeller ? `${msg.sender} (Seller)` : `${msg.sender} (Buyer)`
          
          return (
            <div key={index} className="flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-gray-900">{displayName}</span>
                <span className="text-xs text-gray-500">at {msg.time}</span>
              </div>
              <div className={`rounded-lg p-3 ${isSeller ? 'bg-blue-50' : 'bg-gray-50'}`}>
                <p className="text-sm text-gray-700">{msg.message}</p>
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex gap-3">
        <button
          onClick={onOpenFullChat}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Open Full Chat
        </button>
        <button
          onClick={onExportChat}
          className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Export Chat
        </button>
      </div>
    </div>
  )
}

