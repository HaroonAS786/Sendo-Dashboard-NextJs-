import React from 'react'

interface SettingInputProps {
  label: string
  description?: string
  value: string | number
  onChange: (value: string) => void
  unit?: string
  type?: 'text' | 'number'
  placeholder?: string
}

export default function SettingInput({ label, description, value, onChange, unit, type = 'text', placeholder }: SettingInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-900">{label}</label>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>
      {description && <p className="text-xs text-gray-600">{description}</p>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
      />
    </div>
  )
}

