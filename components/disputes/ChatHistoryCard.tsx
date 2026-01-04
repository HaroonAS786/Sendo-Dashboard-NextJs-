import React from 'react'

interface ChatMessage {
  sender: string
  role: string
  time: string
  message: string
}

interface ChatHistoryCardProps {
  messages: ChatMessage[]
}

export default function ChatHistoryCard({ messages }: ChatHistoryCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Chat History</h2>
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {messages.map((msg, index) => (
          <div key={index} className="pb-4 border-b border-gray-100 last:border-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-semibold text-gray-900">{msg.sender}</span>
              <span className="text-xs text-gray-500">({msg.role})</span>
              <span className="text-xs text-gray-400">- {msg.time}</span>
            </div>
            <p className="text-sm text-gray-700">{msg.message || '(No message content)'}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

