import React from 'react'

interface FilterButtonProps {
  label: string
  isActive?: boolean
  onClick: () => void
}

export default function FilterButton({ label, isActive = false, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-4 h-[38px] rounded-md text-sm font-medium transition-colors ${
        // isActive
          // ? 'bg-blue-600 text-white'
           'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  )
}

