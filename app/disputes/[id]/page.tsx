'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import useSWR from 'swr'
import DisputeInfoCard from '@/components/disputes/DisputeInfoCard'
import EvidenceCard from '@/components/disputes/EvidenceCard'
import ChatHistoryCard from '@/components/disputes/ChatHistoryCard'
import ResolutionPanel from '@/components/disputes/ResolutionPanel'
import FlagUsersModal from '@/components/ui/flag-users-modal'
import BanUserModal from '@/components/ui/ban-user-modal'
import RequestEvidenceModal from '@/components/ui/request-evidence-modal'
import { disputeDetailFetcher, flagDisputeUsers, banDisputeUser, addDisputeNote, requestDisputeEvidence, resolveDispute } from '@/api/disputes'
import { swrConfig } from '@/lib/swr-config'
import { toast } from 'sonner'

export default function DisputeDetailPage() {
  const router = useRouter()
  const params = useParams()
  const disputeId = params.id as string

  // Fetch dispute details using SWR
  const { data, isLoading, error, mutate } = useSWR(
    disputeId ? `/admin/disputes/${disputeId}` : null,
    disputeDetailFetcher,
    swrConfig
  )

  const [flagUsersModalOpen, setFlagUsersModalOpen] = useState(false)
  const [isFlaggingUsers, setIsFlaggingUsers] = useState(false)
  const [banUserModalOpen, setBanUserModalOpen] = useState(false)
  const [isBanningUser, setIsBanningUser] = useState(false)
  const [isSavingNote, setIsSavingNote] = useState(false)
  const [requestEvidenceModalOpen, setRequestEvidenceModalOpen] = useState(false)
  const [isRequestingEvidence, setIsRequestingEvidence] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isResolving, setIsResolving] = useState(false)

  // Helper functions
  const formatDate = (dateString: string) => {
    if (!dateString) return '—'
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const getInitials = (name: string) => {
    if (!name) return '—'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getPriority = (status: string): 'critical' | 'high' | 'normal' => {
    // Check if auto_refund_warning contains URGENT
    if (data?.auto_refund_warning?.toUpperCase().includes('URGENT')) {
      return 'critical'
    }
    return 'normal'
  }

  const extractEscrowAmount = (escrowStatus: string): string => {
    if (!escrowStatus) return '—'
    const match = escrowStatus.match(/\(([^)]+)\)/)
    return match ? match[1] : '—'
  }

  // Use the dedicated escrow_amount_xaf field from the API (always in XAF)
  const getEscrowDisplayAmount = (): string => {
    if (data?.escrow_amount_xaf) {
      return `${data.escrow_amount_xaf.toLocaleString()} XAF`
    }
    // Fallback to parsing from escrow_status string
    return extractEscrowAmount(data?.dispute_info?.escrow_status || '')
  }

  const parseCountdown = (countdown: string): string => {
    if (!countdown || countdown.startsWith('-')) {
      return 'Expired'
    }
    // Format as HH:MM
    const parts = countdown.split(':')
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}`
    }
    return countdown
  }

  if (isLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dispute details...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load dispute details</h2>
          <p className="text-gray-600 mb-4">{error instanceof Error ? error.message : 'Dispute not found'}</p>
          <button
            onClick={() => router.push('/disputes')}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium"
          >
            Back to Disputes
          </button>
        </div>
      </div>
    )
  }

  // Map API data to component props
  const mappedDisputeData = {
    id: data.dispute_id,
    priority: getPriority(data.status),
    priorityLabel: data.auto_refund_warning?.toUpperCase().includes('URGENT') ? 'CRITICAL' : 'NORMAL',
    tradeId: data.trade_id.replace('#', ''),
    timeOpen: data.time_opened || '—',
    autoRefundTime: parseCountdown(data.countdown),
    issueType: data.dispute_info.issue_type || '—',
    reportedBy: { 
      name: data.dispute_info.reported_by || '—', 
      role: 'Buyer' // Not provided in API, using default
    },
    against: { 
      name: data.dispute_info.against || '—', 
      role: 'Seller' // Not provided in API, using default
    },
    tradeAmount: data.dispute_info.trade_amount || '—',
    paymentMethod: data.dispute_info.payment_method || '—',
    escrowStatus: data.dispute_info.escrow_status || '—',
    opened: formatDate(data.dispute_info.opened),
    escrowAmount: getEscrowDisplayAmount(),
    buyerName: data.dispute_info.reported_by || '—',
    sellerName: data.dispute_info.against || '—',
    // Parse evidence array from backend and separate into buyer/seller arrays
    evidence: (() => {
      const raw = Array.isArray(data.evidence) ? data.evidence : []
      const buyerImgs: Array<{ url: string; name?: string; timestamp?: string }> = []
      const sellerImgs: Array<{ url: string; name?: string; timestamp?: string }> = []

      const buyerNameLower = (data.dispute_info.reported_by || '').toLowerCase()
      const sellerNameLower = (data.dispute_info.against || '').toLowerCase()

      raw.forEach((ev: any) => {
        const submittedByRaw = ev.submitted_by || ''
        const submittedBy = submittedByRaw.replace(/\s*\((BUYER|SELLER)\)$/i, '').trim()
        const role = (ev.role || '').toLowerCase()
        const submitLower = submittedBy.toLowerCase()

        // Determine whether this evidence belongs to buyer or seller
        const target: 'buyer' | 'seller' | null =
          submitLower === buyerNameLower || role === 'buyer' ? 'buyer'
          : submitLower === sellerNameLower || role === 'seller' ? 'seller'
          : null

        if (!Array.isArray(ev.attachments)) return

        const imgs = ev.attachments
          .filter((a: any) => a && typeof a.type === 'string' && a.type.startsWith('image/') && a.url)
          .map((a: any) => ({ url: a.url, name: a.name, timestamp: ev.timestamp || ev.time }))

        if (!imgs.length) return

        if (target === 'buyer') buyerImgs.push(...imgs)
        else if (target === 'seller') sellerImgs.push(...imgs)
      })

      return {
        buyerClaim: {
          name: data.dispute_info.reported_by || '—',
          initials: getInitials(data.dispute_info.reported_by),
          text: raw.length > 0 ? (raw.filter((r: any) => (r.role || '').toLowerCase() === 'buyer').map((r: any) => r.message || '').join('\n') || '—') : '—',
          images: buyerImgs,
        },
        sellerResponse: {
          name: data.dispute_info.against || '—',
          initials: getInitials(data.dispute_info.against),
          text: raw.length > 0 ? (raw.filter((r: any) => (r.role || '').toLowerCase() === 'seller').map((r: any) => r.message || '').join('\n') || '—') : '—',
          images: sellerImgs,
        },
        additionalContext: '—',
      }
    })(),
    chatMessages: data.chat_history && data.chat_history.length > 0
      ? data.chat_history.map((msg: any) => ({
          sender: msg.sender || '—',
          role: msg.role || '—',
          time: msg.time || '—',
          message: msg.message || '—',
        }))
      : [],
  }

  const handleBack = () => {
    router.push('/disputes')
  }

  const handleExport = async () => {
    if (!disputeId) return

    setIsExporting(true)
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

      if (!token) {
        toast.error('Authentication required', {
          description: 'Please log in again.',
        })
        return
      }

      // Build the export URL
      const exportUrl = `${API_BASE_URL}/admin/disputes/${disputeId}/export-evidence`

      // Fetch the Excel file
      const response = await fetch(exportUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
      })

      if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`)
      }

      // Get the blob from the response
      const blob = await response.blob()

      // Create a download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url

      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('Content-Disposition')
      let filename = 'dispute_evidence_export.xlsx'
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '')
        }
      }

      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()

      // Clean up
      link.remove()
      window.URL.revokeObjectURL(url)

      toast.success('Evidence exported successfully', {
        description: 'The evidence file has been downloaded.',
      })
    } catch (error: any) {
      console.error('Export error:', error)
      toast.error('Failed to export evidence', {
        description: error?.message || 'An error occurred while exporting the evidence.',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleSaveNote = async (note: string) => {
    console.log("Saving note in page:", note);
    if (!disputeId || !note.trim()) return

    setIsSavingNote(true)
    try {
      console.log("Adding note to API");
      await addDisputeNote(disputeId, { note: note.trim() })
      
      toast.success('Note saved successfully', {
        description: 'Admin note has been saved.',
      })
      
      // Refresh dispute data to show the new note
      mutate()
    } catch (error: any) {
      toast.error('Failed to save note', {
        description: error?.response?.data?.message || 'An error occurred while saving the note.',
      })
      throw error // Re-throw to prevent proceeding with resolution
    } finally {
      setIsSavingNote(false)
    }
  }

  const handleConfirm = async (resolution: string, notes: string) => {
    if (!disputeId) return

    setIsResolving(true)
    try {
      // Save notes first if provided
      if (notes) {
        await addDisputeNote(disputeId, { note: notes })
      }
      await resolveDispute(disputeId, {
        resolution: resolution as 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT',
      })
      toast.success('Dispute resolved successfully')
      router.push('/disputes')
    } catch (error: any) {
      toast.error('Failed to resolve dispute', {
        description: error?.response?.data?.message || 'An error occurred while resolving the dispute.',
      })
    } finally {
      setIsResolving(false)
    }
  }

  const handleSaveDraft = async (resolution: string, notes: string) => {
    if (!disputeId) return
    try {
      await addDisputeNote(disputeId, { note: `[DRAFT] Resolution: ${resolution}. ${notes}` })
      toast.success('Draft saved')
    } catch {
      toast.error('Failed to save draft')
    }
  }

  const handleViewBuyerHistory = () => {
    if (data?.parties?.buyer?.id) {
      router.push(`/users/${data.parties.buyer.id}/history`)
    }
  }

  const handleViewSellerHistory = () => {
    if (data?.parties?.seller?.id) {
      router.push(`/users/${data.parties.seller.id}/history`)
    }
  }

  const handleFlagBoth = () => {
    setFlagUsersModalOpen(true)
  }

  const handleFlagUsersSubmit = async (data: {
    reason: string
    flag_users: 'BUYER' | 'SELLER' | 'BOTH'
  }) => {
    if (!disputeId) return

    setIsFlaggingUsers(true)
    try {
      await flagDisputeUsers(disputeId, data)
      
      toast.success('Users flagged successfully', {
        description: `The selected user(s) have been flagged for this dispute.`,
      })
      
      // Refresh dispute data
      mutate()
      
      // Close modal
      setFlagUsersModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to flag users', {
        description: error?.response?.data?.message || 'An error occurred while flagging the users.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsFlaggingUsers(false)
    }
  }

  const handleBanSeller = () => {
    setBanUserModalOpen(true)
  }

  const handleBanUserSubmit = async (data: {
    reason: string
    ban_user: 'BUYER' | 'SELLER'
    duration_days: number
  }) => {
    if (!disputeId) return

    setIsBanningUser(true)
    try {
      await banDisputeUser(disputeId, data)
      
      toast.success('User banned successfully', {
        description: `The ${data.ban_user.toLowerCase()} has been banned ${data.duration_days === 0 ? 'permanently' : `for ${data.duration_days} day(s)`}.`,
      })
      
      // Refresh dispute data
      mutate()
      
      // Close modal
      setBanUserModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to ban user', {
        description: error?.response?.data?.message || 'An error occurred while banning the user.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsBanningUser(false)
    }
  }

  const handleRequestEvidence = () => {
    setRequestEvidenceModalOpen(true)
  }

  const handleResolve = async (
    resolution: 'RELEASE_TO_BUYER' | 'RELEASE_TO_SELLER' | 'SPLIT',
    options?: { buyer_amount_xaf?: number; seller_amount_xaf?: number; resolution_note?: string }
  ) => {
    if (!disputeId) return

    setIsResolving(true)
    try {
      await resolveDispute(disputeId, {
        resolution,
        ...options,
      })

      const resolutionText = resolution === 'RELEASE_TO_BUYER'
        ? 'released to buyer'
        : resolution === 'RELEASE_TO_SELLER'
        ? 'released to seller'
        : 'split between parties'

      toast.success('Dispute resolved successfully', {
        description: `The escrow has been ${resolutionText}.`,
      })

      // Refresh dispute data
      mutate()
    } catch (error: any) {
      toast.error('Failed to resolve dispute', {
        description: error?.response?.data?.message || 'An error occurred while resolving the dispute.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsResolving(false)
    }
  }

  const handleRequestEvidenceSubmit = async (data: {
    message: string
    request_from: 'BUYER' | 'SELLER' | 'BOTH'
  }) => {
    if (!disputeId) return

    setIsRequestingEvidence(true)
    try {
      await requestDisputeEvidence(disputeId, data)
      
      toast.success('Evidence request sent successfully', {
        description: `Evidence request has been sent to ${data.request_from === 'BOTH' ? 'both parties' : `the ${data.request_from.toLowerCase()}`}.`,
      })
      
      // Refresh dispute data
      mutate()
      
      // Close modal
      setRequestEvidenceModalOpen(false)
    } catch (error: any) {
      toast.error('Failed to send evidence request', {
        description: error?.response?.data?.message || 'An error occurred while sending the evidence request.',
      })
      throw error // Re-throw to prevent modal from closing
    } finally {
      setIsRequestingEvidence(false)
    }
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={handleBack}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                ← Back to Disputes
              </button>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-3xl font-bold text-gray-900">Resolve Dispute #{mappedDisputeData.id}</h1>
              <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                {mappedDisputeData.priorityLabel}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              Trade #{mappedDisputeData.tradeId} • Opened {mappedDisputeData.timeOpen} ago
            </p>
          </div>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700"></div>
                <span>Exporting...</span>
              </>
            ) : (
              'Export Evidence'
            )}
          </button>
        </div>

        {/* Urgent Banner */}
        {data.auto_refund_warning && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-semibold text-red-800">
              {data.auto_refund_warning}
            </p>
          </div>
        )}
      </div>

      {/* Resolved Banner */}
      {(data.status === 'Resolved' || data.status === 'Auto-Refunded') && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-semibold text-green-800">
              This dispute has been {data.status === 'Auto-Refunded' ? 'auto-refunded' : 'resolved'}
              {data.resolution && ` — ${data.resolution.replace(/_/g, ' ').toLowerCase()}`}
            </span>
          </div>
          {data.resolution_note && (
            <p className="mt-2 text-sm text-green-700">Note: {data.resolution_note}</p>
          )}
          {data.resolved_at && (
            <p className="mt-1 text-xs text-green-600">Resolved at: {formatDate(data.resolved_at)}</p>
          )}
        </div>
      )}

      <div className="flex gap-6">
        {/* Main Content Area */}
        <div className="flex-1 space-y-6">
          <DisputeInfoCard dispute={mappedDisputeData} />
          <EvidenceCard
            buyerClaim={mappedDisputeData.evidence.buyerClaim}
            sellerResponse={mappedDisputeData.evidence.sellerResponse}
            additionalContext={mappedDisputeData.evidence.additionalContext}
          />
          <ChatHistoryCard messages={mappedDisputeData.chatMessages} />
        </div>

        {/* Sidebar */}
        <div className="w-96">
          {data.status === 'Resolved' || data.status === 'Auto-Refunded' ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Dispute Resolved</h3>
                <p className="text-sm text-gray-600 mb-1">
                  Resolution: <span className="font-medium">{data.resolution?.replace(/_/g, ' ') || 'N/A'}</span>
                </p>
                {data.escrow_amount_xaf > 0 && (
                  <p className="text-sm text-gray-600">
                    Escrow: {data.escrow_amount_xaf.toLocaleString()} XAF
                  </p>
                )}
              </div>
            </div>
          ) : (
            <ResolutionPanel
              autoRefundTime={mappedDisputeData.autoRefundTime}
              escrowAmount={mappedDisputeData.escrowAmount}
              buyerName={mappedDisputeData.buyerName}
              sellerName={mappedDisputeData.sellerName}
              onConfirm={handleConfirm}
              onSaveDraft={handleSaveDraft}
              onViewBuyerHistory={handleViewBuyerHistory}
              onViewSellerHistory={handleViewSellerHistory}
              onFlagBoth={handleFlagBoth}
              onBanSeller={handleBanSeller}
              onSaveNote={handleSaveNote}
              isSavingNote={isSavingNote}
              onRequestEvidence={handleRequestEvidence}
              onResolve={handleResolve}
              isResolving={isResolving}
            />
          )}
        </div>
      </div>

      <FlagUsersModal
        isOpen={flagUsersModalOpen}
        onClose={() => setFlagUsersModalOpen(false)}
        onSubmit={handleFlagUsersSubmit}
        isLoading={isFlaggingUsers}
      />

      <BanUserModal
        isOpen={banUserModalOpen}
        onClose={() => setBanUserModalOpen(false)}
        onSubmit={handleBanUserSubmit}
        isLoading={isBanningUser}
      />

      <RequestEvidenceModal
        isOpen={requestEvidenceModalOpen}
        onClose={() => setRequestEvidenceModalOpen(false)}
        onSubmit={handleRequestEvidenceSubmit}
        isLoading={isRequestingEvidence}
      />
    </div>
  )
}

