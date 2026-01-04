import React from 'react'

interface SettingsSectionProps {
  title: string
  children: React.ReactNode
  description?: string
}

export default function SettingsSection({ title, children, description }: SettingsSectionProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      {description && <p className="text-sm text-gray-600 mb-4">{description}</p>}
      <div className="space-y-4">{children}</div>
    </div>
  )
}

