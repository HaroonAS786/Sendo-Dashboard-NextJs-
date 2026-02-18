import { useRouter } from 'next/navigation'
import UserAvatar from '@/components/transactions/UserAvatar'

export interface TopUserData {
  user: { id: string; name: string; initials: string; verified: boolean }
  totalVolume: string
  trades: number
  successRate: string
  avgRating: string
  feeRevenue: string
}

interface TopUsersTableProps {
  data: TopUserData[]
}

export default function TopUsersTable({ data }: TopUsersTableProps) {
  const router = useRouter()

  const handleRowClick = (userId: string) => {
    router.push(`/users/${userId}`)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Users</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">USER</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TOTAL VOLUME</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TRADES</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SUCCESS RATE</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AVG RATING</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">FEE REVENUE</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item, index) => (
              <tr 
                key={index} 
                onClick={() => handleRowClick(item.user.id)}
                className="hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  <UserAvatar
                    name={item.user.name}
                    initials={item.user.initials}
                    verified={item.user.verified}
                  />
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.totalVolume}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.trades}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.successRate}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.avgRating}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{item.feeRevenue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

