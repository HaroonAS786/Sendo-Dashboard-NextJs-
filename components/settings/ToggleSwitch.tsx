import React from 'react'

interface ToggleSwitchProps {
  label?: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export default function ToggleSwitch({ label, description, checked, onChange }: ToggleSwitchProps) {
  // If label is provided, render the full component with label
  // Otherwise, just render the toggle switch (for cases where label is rendered externally)
  if (label !== undefined) {
    return (
      <div className="flex items-center justify-between py-4 border-b border-gray-200 last:border-0">
        <div className="flex-1">
          <label className="text-sm font-medium text-gray-900">{label}</label>
          {description && <p className="text-xs text-gray-600 mt-1">{description}</p>}
        </div>
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            checked ? 'bg-green-600' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    )
  }

  // Just render the toggle switch without label/description wrapper
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-green-600' : 'bg-gray-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

