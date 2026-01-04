import React from 'react'

export interface CurrencyPairData {
  pair: string
  volume: string
  trades: number
  share: number
}

interface CurrencyPairTableProps {
  data: CurrencyPairData[]
}

export default function CurrencyPairTable({ data }: CurrencyPairTableProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Volume by Currency Pair</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PAIR</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">VOLUME</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADES</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SHARE</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item) => (
              <tr key={item.pair} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.pair}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.volume}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.trades}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${item.share}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-900 w-12 text-right">{item.share}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

