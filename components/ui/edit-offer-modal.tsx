"use client"

import { useState } from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface EditOfferModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: {
    exchange_rate?: number
    available_amount?: number
    min_trade_amount?: number
    max_trade_amount?: number
    trade_instructions?: string
    auto_reply?: boolean
    online_status?: boolean
  }) => Promise<void>
  isLoading?: boolean
  exchangeRateLabel?: string
  availableAmountLabel?: string
  minTradeAmountLabel?: string
  maxTradeAmountLabel?: string
}

export default function EditOfferModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  exchangeRateLabel = "Exchange Rate",
  availableAmountLabel = "Available Amount",
  minTradeAmountLabel = "Minimum Trade Amount",
  maxTradeAmountLabel = "Maximum Trade Amount",
}: EditOfferModalProps) {
  const [exchangeRate, setExchangeRate] = useState("")
  const [availableAmount, setAvailableAmount] = useState("")
  const [minTradeAmount, setMinTradeAmount] = useState("")
  const [maxTradeAmount, setMaxTradeAmount] = useState("")
  const [tradeInstructions, setTradeInstructions] = useState("")
  const [autoReply, setAutoReply] = useState<string>("")
  const [onlineStatus, setOnlineStatus] = useState<string>("")

  const handleClose = () => {
    if (!isLoading) {
      setExchangeRate("")
      setAvailableAmount("")
      setMinTradeAmount("")
      setMaxTradeAmount("")
      setTradeInstructions("")
      setAutoReply("")
      setOnlineStatus("")
      onClose()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Build the request body with only non-empty fields
    const requestData: {
      exchange_rate?: number
      available_amount?: number
      min_trade_amount?: number
      max_trade_amount?: number
      trade_instructions?: string
      auto_reply?: boolean
      online_status?: boolean
    } = {}

    if (exchangeRate.trim()) {
      const value = parseFloat(exchangeRate)
      if (!isNaN(value)) {
        requestData.exchange_rate = value
      }
    }

    if (availableAmount.trim()) {
      const value = parseFloat(availableAmount)
      if (!isNaN(value)) {
        requestData.available_amount = value
      }
    }

    if (minTradeAmount.trim()) {
      const value = parseFloat(minTradeAmount)
      if (!isNaN(value)) {
        requestData.min_trade_amount = value
      }
    }

    if (maxTradeAmount.trim()) {
      const value = parseFloat(maxTradeAmount)
      if (!isNaN(value)) {
        requestData.max_trade_amount = value
      }
    }

    if (tradeInstructions.trim()) {
      requestData.trade_instructions = tradeInstructions.trim()
    }

    if (autoReply !== "") {
      requestData.auto_reply = autoReply === "true"
    }

    if (onlineStatus !== "") {
      requestData.online_status = onlineStatus === "true"
    }

    // Only submit if at least one field has a value
    if (Object.keys(requestData).length === 0) {
      return
    }

    try {
      await onSubmit(requestData)
      // Reset form on success
      setExchangeRate("")
      setAvailableAmount("")
      setMinTradeAmount("")
      setMaxTradeAmount("")
      setTradeInstructions("")
      setAutoReply("")
      setOnlineStatus("")
    } catch (error) {
      // Error is handled in parent component
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Edit Offer</AlertDialogTitle>
            <AlertDialogDescription>
              Update the offer details. Leave fields empty to keep their current values.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-4">
            {/* Exchange Rate */}
            <div>
              <label htmlFor="exchange_rate" className="block text-sm font-medium text-gray-700 mb-1">
                {exchangeRateLabel} <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                id="exchange_rate"
                type="number"
                step="0.01"
                min="0"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter exchange rate"
                disabled={isLoading}
              />
            </div>

            {/* Available Amount */}
            <div>
              <label htmlFor="available_amount" className="block text-sm font-medium text-gray-700 mb-1">
                {availableAmountLabel} <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                id="available_amount"
                type="number"
                step="0.01"
                min="0"
                value={availableAmount}
                onChange={(e) => setAvailableAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter available amount"
                disabled={isLoading}
              />
            </div>

            {/* Min Trade Amount */}
            <div>
              <label htmlFor="min_trade_amount" className="block text-sm font-medium text-gray-700 mb-1">
                {minTradeAmountLabel} <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                id="min_trade_amount"
                type="number"
                step="0.01"
                min="0"
                value={minTradeAmount}
                onChange={(e) => setMinTradeAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter minimum trade amount"
                disabled={isLoading}
              />
            </div>

            {/* Max Trade Amount */}
            <div>
              <label htmlFor="max_trade_amount" className="block text-sm font-medium text-gray-700 mb-1">
                {maxTradeAmountLabel} <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                id="max_trade_amount"
                type="number"
                step="0.01"
                min="0"
                value={maxTradeAmount}
                onChange={(e) => setMaxTradeAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter maximum trade amount"
                disabled={isLoading}
              />
            </div>

            {/* Trade Instructions */}
            <div>
              <label htmlFor="trade_instructions" className="block text-sm font-medium text-gray-700 mb-1">
                Trade Instructions <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <textarea
                id="trade_instructions"
                value={tradeInstructions}
                onChange={(e) => setTradeInstructions(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter trade instructions"
                rows={3}
                disabled={isLoading}
              />
            </div>

            {/* Auto Reply */}
            <div>
              <label htmlFor="auto_reply" className="block text-sm font-medium text-gray-700 mb-1">
                Auto Reply <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <select
                id="auto_reply"
                value={autoReply}
                onChange={(e) => setAutoReply(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
              >
                <option value="">Keep current value</option>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </div>

            {/* Online Status */}
            <div>
              <label htmlFor="online_status" className="block text-sm font-medium text-gray-700 mb-1">
                Online Status <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <select
                id="online_status"
                value={onlineStatus}
                onChange={(e) => setOnlineStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
              >
                <option value="">Keep current value</option>
                <option value="true">Online</option>
                <option value="false">Offline</option>
              </select>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleClose} disabled={isLoading}>
              Cancel
            </AlertDialogCancel>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                "Update Offer"
              )}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
