'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import SettingsSection from './SettingsSection'
import SettingInput from './SettingInput'
import {
  getPaymentMethods,
  updatePaymentMethod,
  createPaymentMethod,
  deletePaymentMethod,
  type PaymentMethod as ApiPaymentMethod,
  type CreatePaymentMethodRequest,
  type UpdatePaymentMethodRequest,
} from '@/src/api/settings'
import { swrConfig } from '@/lib/swr-config'
import AddPaymentMethodModal, { type PaymentMethodFormValues } from './AddPaymentMethodModal'
import { toast } from 'sonner'

export default function PaymentMethodsTab() {
  const {
    data: methods,
    error,
    isLoading,
    mutate: refetchMethods,
  } = useSWR<ApiPaymentMethod[]>('/admin/settings/payment-methods', getPaymentMethods, swrConfig)

  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add')
  const [selectedMethod, setSelectedMethod] = useState<ApiPaymentMethod | null>(null)
  const [modalInitialValues, setModalInitialValues] = useState<PaymentMethodFormValues | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [updatingMethodCode, setUpdatingMethodCode] = useState<string | null>(null)

  const buildFormValuesFromMethod = (method: ApiPaymentMethod): PaymentMethodFormValues => ({
    method: method.method,
    name: method.name,
    category: method.category,
    payment_time_minutes: method.payment_time_minutes,
    required_field_type: method.required_field_type,
    min_trade_amount: method.min_trade_amount,
    max_trade_amount: method.max_trade_amount,
    trade_currency: method.trade_currency,
    min_trade_amount_xaf: method.min_trade_amount_xaf,
    max_trade_amount_xaf: method.max_trade_amount_xaf,
    supported_currencies: method.supported_currencies,
    requires_kyc: method.requires_kyc,
    kyc_verified_only: method.kyc_verified_only,
    enable_fees: method.enable_fees,
    enabled: method.enabled,
  })

  const buildDefaultFormValues = (category: 'INSTANT' | 'BANK_TRANSFER'): PaymentMethodFormValues => ({
    method: 'WISE',
    name: '',
    category,
    payment_time_minutes: category === 'INSTANT' ? 45 : 180,
    required_field_type: 'Email',
    min_trade_amount: 10,
    max_trade_amount: 50000,
    trade_currency: 'EUR',
    min_trade_amount_xaf: 1000,
    max_trade_amount_xaf: 50000000,
    supported_currencies: ['EUR'],
    requires_kyc: false,
    kyc_verified_only: false,
    enable_fees: true,
    enabled: true,
  })

  const handleOpenAdd = (type?: 'instant' | 'bank') => {
    const category: 'INSTANT' | 'BANK_TRANSFER' =
      type === 'bank' ? 'BANK_TRANSFER' : 'INSTANT'
    setModalMode('add')
    setSelectedMethod(null)
    setModalInitialValues(buildDefaultFormValues(category))
    setModalOpen(true)
  }

  const handleOpenEdit = (method: ApiPaymentMethod) => {
    setModalMode('edit')
    setSelectedMethod(method)
    setModalInitialValues(buildFormValuesFromMethod(method))
    setModalOpen(true)
  }

  const closeModal = () => {
    if (isSaving || isDeleting) return
    setModalOpen(false)
    setSelectedMethod(null)
    setModalInitialValues(null)
  }

  const handleSaveFromModal = async (values: PaymentMethodFormValues) => {
    try {
      setIsSaving(true)
      if (modalMode === 'add') {
        const payload: CreatePaymentMethodRequest = {
          method: values.method,
          name: values.name,
          category: values.category,
          payment_time_minutes: values.payment_time_minutes,
          required_field_type: values.required_field_type,
          custom_fields: {},
          min_trade_amount: values.min_trade_amount,
          max_trade_amount: values.max_trade_amount,
          trade_currency: values.trade_currency,
          min_trade_amount_xaf: values.min_trade_amount_xaf,
          max_trade_amount_xaf: values.max_trade_amount_xaf,
          supported_currencies: values.supported_currencies,
          requires_kyc: values.requires_kyc,
          kyc_verified_only: values.kyc_verified_only,
          enable_fees: values.enable_fees,
        }
        await createPaymentMethod(payload)
        toast.success('Payment method created successfully')
      } else if (modalMode === 'edit' && selectedMethod) {
        const payload: UpdatePaymentMethodRequest = {
          name: values.name,
          enabled: values.enabled,
          payment_time_minutes: values.payment_time_minutes,
          required_field_type: values.required_field_type,
          custom_fields: {},
          min_trade_amount: values.min_trade_amount,
          max_trade_amount: values.max_trade_amount,
          min_trade_amount_xaf: values.min_trade_amount_xaf,
          max_trade_amount_xaf: values.max_trade_amount_xaf,
          supported_currencies: values.supported_currencies,
          requires_kyc: values.requires_kyc,
          kyc_verified_only: values.kyc_verified_only,
          enable_fees: values.enable_fees,
        }
        await updatePaymentMethod(selectedMethod.method, payload)
        toast.success('Payment method updated successfully')
      }
      await refetchMethods()
      closeModal()
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Failed to save payment method'
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteFromModal = async () => {
    if (!selectedMethod) return
    const confirmed = window.confirm(
      `Are you sure you want to delete the payment method "${selectedMethod.name}"? This action cannot be undone.`
    )
    if (!confirmed) return

    try {
      setIsDeleting(true)
      await deletePaymentMethod(selectedMethod.method)
      toast.success('Payment method deleted successfully')
      await refetchMethods()
      closeModal()
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Failed to delete payment method'
      toast.error(message)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleToggleEnabled = async (method: ApiPaymentMethod) => {
    try {
      setUpdatingMethodCode(method.method)
      const payload: UpdatePaymentMethodRequest = {
        enabled: !method.enabled,
      }
      await updatePaymentMethod(method.method, payload)
      toast.success('Payment method updated')
      await refetchMethods()
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Failed to update payment method'
      toast.error(message)
    } finally {
      setUpdatingMethodCode(null)
    }
  }

  const handleInlineUpdate = async (
    method: ApiPaymentMethod,
    field: keyof UpdatePaymentMethodRequest,
    value: string
  ) => {
    try {
      setUpdatingMethodCode(method.method)

      let parsedValue: any = value
      if (
        field === 'payment_time_minutes' ||
        field === 'min_trade_amount' ||
        field === 'max_trade_amount' ||
        field === 'min_trade_amount_xaf' ||
        field === 'max_trade_amount_xaf'
      ) {
        parsedValue = parseFloat(value || '0') || 0
      }

      const payload: UpdatePaymentMethodRequest = {
        [field]: parsedValue,
      }

      await updatePaymentMethod(method.method, payload)
      toast.success('Payment method updated')
      await refetchMethods()
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Failed to update payment method'
      toast.error(message)
    } finally {
      setUpdatingMethodCode(null)
    }
  }

  const renderMethodCard = (method: ApiPaymentMethod) => {
    const typeColor =
      method.category === 'INSTANT' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
    const typeLabel = method.category === 'INSTANT' ? 'INSTANT' : 'BANK TRANSFER'
    const isUpdating = updatingMethodCode === method.method

    return (
      <div key={method.id} className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-gray-900">{method.name}</h4>
            <span className={`px-2 py-1 rounded text-xs font-medium ${typeColor}`}>{typeLabel}</span>
            <div className="flex gap-1">
              {method.supported_currencies.map((currency) => (
                <span
                  key={currency}
                  className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                >
                  {currency}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenEdit(method)}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => handleToggleEnabled(method)}
              disabled={isUpdating}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                method.enabled ? 'bg-green-600' : 'bg-gray-300'
              } ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  method.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SettingInput
            label="PAYMENT TIMER"
            value={String(method.payment_time_minutes)}
            onChange={(value) => handleInlineUpdate(method, 'payment_time_minutes', value)}
            unit="min"
            type="number"
          />
          <SettingInput
            label="REQUIRED FIELD TYPE"
            value={method.required_field_type}
            onChange={(value) => handleInlineUpdate(method, 'required_field_type', value)}
            type="text"
          />
          <SettingInput
            label={`MIN TRADE AMOUNT (${method.trade_currency})`}
            value={String(method.min_trade_amount)}
            onChange={(value) => handleInlineUpdate(method, 'min_trade_amount', value)}
            type="number"
          />
          <SettingInput
            label={`MAX TRADE AMOUNT (${method.trade_currency})`}
            value={String(method.max_trade_amount)}
            onChange={(value) => handleInlineUpdate(method, 'max_trade_amount', value)}
            type="number"
          />
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-600">Loading payment methods...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading payment methods. Please try again.</p>
      </div>
    )
  }

  const instantMethods = (methods || []).filter((m) => m.category === 'INSTANT')
  const bankMethods = (methods || []).filter((m) => m.category === 'BANK_TRANSFER')

  return (
    <div className="space-y-6">
      {/* Instant Payment Methods */}
      <SettingsSection title="Instant Payment Methods (45 min timer)">
        <div className="flex justify-end mb-4">
          <button
            onClick={() => handleOpenAdd('instant')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
          >
            + Add Payment Method
          </button>
        </div>
        <div className="space-y-4">
          {instantMethods.map(renderMethodCard)}
          {instantMethods.length === 0 && (
            <p className="text-sm text-gray-500">No instant payment methods configured.</p>
          )}
        </div>
      </SettingsSection>

      {/* Bank Transfer Methods */}
      <SettingsSection title="Bank Transfer Methods (180 min timer)">
        <div className="flex justify-end mb-4">
          <button
            onClick={() => handleOpenAdd('bank')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
          >
            + Add Payment Method
          </button>
        </div>
        <div className="space-y-4">
          {bankMethods.map(renderMethodCard)}
          {bankMethods.length === 0 && (
            <p className="text-sm text-gray-500">No bank transfer methods configured.</p>
          )}
        </div>
      </SettingsSection>

      {/* Add New Payment Method */}
      <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center bg-blue-50">
        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Add New Payment Method</h3>
        <p className="text-sm text-gray-600 mb-4">
          Configure a new payment method for users to send/receive funds.
        </p>
        <button
          onClick={() => handleOpenAdd()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
        >
          + Add Payment Method
        </button>
      </div>

      {/* Add/Edit Modal */}
      <AddPaymentMethodModal
        isOpen={modalOpen}
        mode={modalMode}
        initialValues={modalInitialValues}
        isSaving={isSaving}
        isDeleting={isDeleting}
        onClose={closeModal}
        onSave={handleSaveFromModal}
        onDelete={modalMode === 'edit' ? handleDeleteFromModal : undefined}
      />
    </div>
  )
}
