import React from 'react'

export interface PaymentMethodData {
  method: string
  trades: number
  completion: number
  avgTime: string
}

interface PaymentMethodTableProps {
  data: PaymentMethodData[]
}

export default function PaymentMethodTable({ data }: PaymentMethodTableProps) {
  const getCompletionColor = (completion: number) => {
    if (completion >= 95) return 'bg-green-500'
    if (completion >= 90) return 'bg-orange-500'
    return 'bg-red-500'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Completion Rate by Payment Method</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">METHOD</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADES</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">COMPLETION</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AVG TIME</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item) => (
              <tr key={item.method} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.method}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.trades}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`${getCompletionColor(item.completion)} h-2 rounded-full`}
                        style={{ width: `${item.completion}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-900 w-12 text-right">{item.completion}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.avgTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

