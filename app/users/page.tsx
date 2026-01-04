'use client'

import React, { useState } from 'react'
import StatCard from '@/components/transactions/StatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterButton from '@/components/transactions/FilterButton'
import UserTable, { type User } from '@/components/users/UserTable'

// Mock data
const mockUsers: User[] = [
  {
    id: 'USR-1247',
    name: 'John Doe',
    initials: 'JD',
    email: 'john.doe@email.com',
    verified: true,
    kycStatus: 'verified',
    kycStatusLabel: 'Verified',
    walletBalance: '2,450,000 XAF',
    lockedAmount: '+150k locked',
    monthlyLimit: { current: 4500000, total: 10000000, percentage: 45 },
    trades: { total: 142, completionRate: '98% completion' },
    rating: { score: 4.8, reviews: 127 },
  },
  {
    id: 'USR-1248',
    name: 'Marie Kamga',
    initials: 'MK',
    email: 'marie.k@email.com',
    verified: true,
    kycStatus: 'verified',
    kycStatusLabel: 'Verified',
    walletBalance: '8,240,000 XAF',
    lockedAmount: '+620k locked',
    monthlyLimit: { current: 8700000, total: 10000000, percentage: 87 },
    trades: { total: 284, completionRate: '99% completion' },
    rating: { score: 4.9, reviews: 256 },
  },
  {
    id: 'USR-1249',
    name: 'Eric Ateba',
    initials: 'EA',
    email: 'eric.a@email.com',
    verified: false,
    kycStatus: 'pending',
    kycStatusLabel: 'Pending',
    walletBalance: '0 XAF',
    lockedAmount: 'No deposits',
    monthlyLimit: { current: 0, total: 10000000, percentage: 0 },
    trades: { total: 0, completionRate: 'No trades yet' },
    rating: { score: 0, reviews: 0 },
  },
  {
    id: 'USR-1250',
    name: 'Paul Ndi',
    initials: 'PN',
    email: 'paul.n@email.com',
    verified: false,
    kycStatus: 'frozen',
    kycStatusLabel: 'Frozen',
    walletBalance: '1,850,000 XAF',
    lockedAmount: 'All locked',
    monthlyLimit: { current: 10000000, total: 10000000, percentage: 100 },
    trades: { total: 89, completionRate: '3 disputes' },
    rating: { score: 3.2, reviews: 67 },
  },
  {
    id: 'USR-1251',
    name: 'Sophie Bernard',
    initials: 'SB',
    email: 'sophie.b@email.com',
    verified: true,
    kycStatus: 'verified',
    kycStatusLabel: 'Verified',
    walletBalance: '540,000 XAF',
    lockedAmount: '+90k locked',
    monthlyLimit: { current: 2800000, total: 10000000, percentage: 28 },
    trades: { total: 56, completionRate: '100% completion' },
    rating: { score: 5.0, reviews: 48 },
  },
  {
    id: 'USR-1252',
    name: 'Njoh Exchange',
    initials: 'NE',
    email: 'contact@njoh.cm',
    verified: true,
    kycStatus: 'verified',
    kycStatusLabel: 'Verified',
    walletBalance: '12,450,000 XAF',
    lockedAmount: '+850k locked',
    monthlyLimit: { current: 45000000, total: 50000000, percentage: 90 },
    trades: { total: 1247, completionRate: '99.2% completion' },
    rating: { score: 4.8, reviews: 892 },
    proBadge: true,
  },
]

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [kycStatus, setKycStatus] = useState('All Status')
  const [accountStatus, setAccountStatus] = useState('All Accounts')
  const [amlStatus, setAmlStatus] = useState('All Limits')

  const handleExport = () => {
    console.log('Export users')
  }

  const handleAddUser = () => {
    console.log('Add new user')
  }

  // Filter users based on search
  const filteredUsers = mockUsers.filter((user) => {
    const matchesSearch =
      searchQuery === '' ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.id.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesSearch
  })

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Export Users
          </button>
          <button
            onClick={handleAddUser}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Add User
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Users"
          value="1,247"
          indicator={{ text: '+23 this week', type: 'positive' }}
        />
        <StatCard
          title="Verified Users"
          value="892"
          indicator={{ text: '71.5% of total', type: 'positive' }}
        />
        <StatCard
          title="Pending KYC"
          value="34"
          indicator={{ text: 'Needs review', type: 'warning' }}
        />
        <StatCard
          title="Frozen Accounts"
          value="8"
          indicator={{ text: 'Active flags', type: 'negative' }}
        />
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-4 items-center">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by name, email, ID..."
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 font-medium">KYC STATUS:</span>
            <FilterButton
              label={kycStatus}
              isActive={true}
              onClick={() => {}}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 font-medium">ACCOUNT STATUS:</span>
            <FilterButton
              label={accountStatus}
              isActive={true}
              onClick={() => {}}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 font-medium">AML STATUS:</span>
            <FilterButton
              label={amlStatus}
              isActive={true}
              onClick={() => {}}
            />
          </div>
        </div>
      </div>

      {/* User Table */}
      <UserTable users={filteredUsers} />
    </div>
  )
}
