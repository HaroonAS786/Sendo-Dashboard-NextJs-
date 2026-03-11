"use client";

import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import useSWR from "swr";
import ProgressBar from "@/components/users/ProgressBar";
import KYCStatusBadge from "@/components/users/KYCStatusBadge";
import { Pagination } from "@/components/ui/pagination";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import AMLLimitsModal from "@/components/ui/aml-limits-modal";
import WarningEmailModal from "@/components/ui/warning-email-modal";
import {
  userDetailsFetcher,
  userTradesFetcher,
  userDisputesFetcher,
  userPaymentMethodsFetcher,
  performUserAction,
  updateAMLLimits,
  sendWarningEmail,
} from "@/api/users";
import { createSupportChat } from "@/api/messages";
import { swrConfig } from "@/lib/swr-config";
import { toast } from "sonner";

export default function UserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;
  const [activeTab, setActiveTab] = useState<"trades" | "disputes" | "payment">(
    "trades",
  );
  const [tradesPage, setTradesPage] = useState(1);
  const [disputesPage, setDisputesPage] = useState(1);
  const [paymentMethodsPage, setPaymentMethodsPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionType, setActionType] = useState<"FREEZE" | "UNFREEZE">("FREEZE");
  const [isProcessing, setIsProcessing] = useState(false);
  const [banModalOpen, setBanModalOpen] = useState(false);
  const [banActionType, setBanActionType] = useState<"BAN_USER" | "UNBAN_USER">(
    "BAN_USER",
  );
  const [isBanning, setIsBanning] = useState(false);
  const [amlLimitsModalOpen, setAmlLimitsModalOpen] = useState(false);
  const [isUpdatingLimits, setIsUpdatingLimits] = useState(false);
  const [warningEmailModalOpen, setWarningEmailModalOpen] = useState(false);
  const [isSendingWarning, setIsSendingWarning] = useState(false);

  // Fetch user details
  const {
    data: userData,
    isLoading: userLoading,
    error: userError,
    mutate: mutateUserData,
  } = useSWR(
    userId ? `/admin/users/${userId}` : null,
    userDetailsFetcher,
    swrConfig,
  );

  // Fetch trades
  const { data: tradesData, isLoading: tradesLoading } = useSWR(
    userId && activeTab === "trades"
      ? `/admin/users/${userId}/trades?page=${tradesPage}&limit=5`
      : null,
    userTradesFetcher,
    swrConfig,
  );

  // Fetch disputes
  const { data: disputesData, isLoading: disputesLoading } = useSWR(
    userId && activeTab === "disputes"
      ? `/admin/users/${userId}/disputes?page=${disputesPage}&limit=5`
      : null,
    userDisputesFetcher,
    swrConfig,
  );

  // Fetch payment methods
  const { data: paymentMethodsData, isLoading: paymentMethodsLoading } = useSWR(
    userId && activeTab === "payment"
      ? `/admin/users/${userId}/payment-methods?page=${paymentMethodsPage}&limit=5`
      : null,
    userPaymentMethodsFetcher,
    swrConfig,
  );

  // Helper functions
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getStatusColor = (status: string) => {
    if (status.includes("ACTIVE") || status.includes("COMPLETED"))
      return "bg-green-100 text-green-700";
    if (status.includes("PENDING") || status.includes("SUBMITTED"))
      return "bg-yellow-100 text-yellow-700";
    if (status.includes("CANCELLED") || status.includes("REJECTED"))
      return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
  };

  const mapKycStatus = (
    status: string,
  ): "verified" | "pending" | "frozen" | "rejected" => {
    switch (status) {
      case "VERIFIED":
      case "APPROVED":
        return "verified";
      case "IN_PROGRESS":
      case "NOT_STARTED":
      case "PENDING":
        return "pending";
      case "FROZEN":
        return "frozen";
      case "DECLINED":
      case "REJECTED":
        return "rejected";
      default:
        return "pending";
    }
  };

  const getProgressColor = (percentage: number): "blue" | "orange" | "red" => {
    if (percentage >= 100) return "red";
    if (percentage >= 80) return "orange";
    return "blue";
  };

  const handleBack = () => {
    router.push("/users");
  };

  const handleExport = () => {
    console.log("Export data for:", userId);
  };

  const handleFreezeClick = () => {
    setActionType("FREEZE");
    setModalOpen(true);
  };

  const handleUnfreezeClick = () => {
    setActionType("UNFREEZE");
    setModalOpen(true);
  };

  const handleBanClick = () => {
    setBanActionType("BAN_USER");
    setBanModalOpen(true);
  };

  const handleUnbanClick = () => {
    setBanActionType("UNBAN_USER");
    setBanModalOpen(true);
  };

  const handleBanConfirm = async () => {
    if (!userId) return;

    setIsBanning(true);
    try {
      const reason =
        banActionType === "BAN_USER"
          ? "User banned due to policy violation"
          : "User unbanned by admin";

      await performUserAction(userId, banActionType, reason);

      const userName = userData
        ? `${userData.first_name} ${userData.last_name}`
        : "User";

      toast.success(
        banActionType === "BAN_USER"
          ? "User banned successfully"
          : "User unbanned successfully",
        {
          description:
            banActionType === "BAN_USER"
              ? `${userName}'s account has been banned.`
              : `${userName}'s account has been unbanned.`,
        },
      );

      // Refresh user data
      mutateUserData();
    } catch (error: any) {
      toast.error(
        banActionType === "BAN_USER"
          ? "Failed to ban user"
          : "Failed to unban user",
        {
          description:
            error?.response?.data?.message ||
            `An error occurred while ${banActionType === "BAN_USER" ? "banning" : "unbanning"} the user.`,
        },
      );
    } finally {
      setIsBanning(false);
      setBanModalOpen(false);
    }
  };

  const handleCloseBanModal = () => {
    setBanModalOpen(false);
  };

  const handleConfirm = async () => {
    if (!userId) return;

    setIsProcessing(true);
    try {
      const reason =
        actionType === "FREEZE"
          ? "Suspicious activity detected - multiple disputes reported"
          : "Manual unfreeze by admin";

      await performUserAction(userId, actionType, reason);

      const userName = userData
        ? `${userData.first_name} ${userData.last_name}`
        : "User";

      toast.success(
        actionType === "FREEZE"
          ? "User frozen successfully"
          : "User unfrozen successfully",
        {
          description:
            actionType === "FREEZE"
              ? `${userName}'s account has been frozen.`
              : `${userName}'s wallet has been unfrozen.`,
        },
      );

      // Refresh user data
      mutateUserData();
    } catch (error: any) {
      toast.error(
        actionType === "FREEZE"
          ? "Failed to freeze user"
          : "Failed to unfreeze user",
        {
          description:
            error?.response?.data?.message ||
            `An error occurred while ${actionType === "FREEZE" ? "freezing" : "unfreezing"} the user.`,
        },
      );
    } finally {
      setIsProcessing(false);
      setModalOpen(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  // Check if wallet is locked/frozen
  const isWalletLocked = userData?.account_status === "FROZEN";

  //acount status
  const accountStatus = userData?.account_status;

  const handleViewKYC = () => {
    console.log("View KYC documents");
  };

  const handleViewTransactions = () => {
    router.push(`/users/${userId}/history`);
  };

  const handleAdjustLimits = () => {
    setAmlLimitsModalOpen(true);
  };

  const handleAMLLimitsSubmit = async (data: {
    daily_limit: number;
    monthly_limit: number;
    yearly_limit: number;
    notes: string;
  }) => {
    if (!userId) return;

    setIsUpdatingLimits(true);
    try {
      await updateAMLLimits(userId, data);

      toast.success("AML limits updated successfully", {
        description:
          "The user's daily, monthly, and yearly limits have been updated.",
      });

      // Refresh user data
      mutateUserData();

      // Close modal
      setAmlLimitsModalOpen(false);
    } catch (error: any) {
      toast.error("Failed to update AML limits", {
        description:
          error?.response?.data?.message ||
          "An error occurred while updating the limits.",
      });
      throw error; // Re-throw to prevent modal from closing
    } finally {
      setIsUpdatingLimits(false);
    }
  };

  const handleSendWarning = () => {
    setWarningEmailModalOpen(true);
  };

  const handleMessageUser = async () => {
    if (!userId) return;

    try {
      const response = await createSupportChat(userId);
      // Navigate to support page with chat_id
      router.push(`/support?chatId=${response.chat_id}`);
    } catch (error: any) {
      toast.error("Failed to create chat", {
        description:
          error?.response?.data?.message ||
          "An error occurred while creating the chat.",
      });
    }
  };

  const handleWarningEmailSubmit = async (data: {
    subject: string;
    message: string;
    severity: "HIGH" | "LOW";
  }) => {
    if (!userId) return;

    setIsSendingWarning(true);
    try {
      await sendWarningEmail(userId, data);

      toast.success("Warning email sent successfully", {
        description: "The warning email has been sent to the user.",
      });

      // Close modal
      setWarningEmailModalOpen(false);
    } catch (error: any) {
      toast.error("Failed to send warning email", {
        description:
          error?.response?.data?.message ||
          "An error occurred while sending the warning email.",
      });
      throw error; // Re-throw to prevent modal from closing
    } finally {
      setIsSendingWarning(false);
    }
  };

  const handleBan = () => {
    console.log("Ban user");
  };

  if (userLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading user details...</p>
        </div>
      </div>
    );
  }

  if (userError || !userData) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Failed to load user details
          </h2>
          <p className="text-gray-600 mb-4">
            {userError instanceof Error ? userError.message : "User not found"}
          </p>
          <button
            onClick={() => router.push("/users")}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium"
          >
            Back to Users
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="h-6 w-px bg-gray-300" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white text-lg font-semibold">
                {getInitials(userData.first_name, userData.last_name)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-gray-900">
                    {userData.first_name} {userData.last_name}
                  </span>
                  {userData.is_email_verified && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                      Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                  <span>{userData.email}</span>
                  <span>•</span>
                  <span>@{userData.username}</span>
                  <span>•</span>
                  <span>Joined: {formatDate(userData.created_at)}</span>
                  {userData.last_login_at && (
                    <>
                      <span>•</span>
                      <span>
                        Last Active: {formatDateTime(userData.last_login_at)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleBack}
              className="text-gray-700 bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-medium"
            >
              ← Back to Users
            </button>
            {/* <button
              onClick={handleExport}
              className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Export Data
            </button> */}
            {isWalletLocked ? (
              <button
                onClick={handleUnfreezeClick}
                disabled={isProcessing}
                className="px-4 py-2 bg-[#10B981] text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Unfreeze Account
              </button>
            ) : (
              <button
                onClick={handleFreezeClick}
                disabled={isProcessing}
                className="px-4 py-2 bg-[#EF4444] text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Freeze Account
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 bg-white rounded-lg p-4 border border-gray-200">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {userData.statistics?.total_trades ?? 0}
            </p>
            <p className="text-xs text-gray-600">TOTAL TRADES</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {userData.statistics?.rating
                ? `${userData.statistics.rating} ★`
                : "—"}
            </p>
            <p className="text-xs text-gray-600">AVG RATING</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {(userData.statistics?.completion_rate ?? 0).toFixed(1)}%
            </p>
            <p className="text-xs text-gray-600">SUCCESS RATE</p>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Account Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Account Information
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Full Name</p>
                <p className="text-sm font-medium text-gray-900">
                  {userData.first_name} {userData.last_name}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Email</p>
                <p className="text-sm font-medium text-gray-900">
                  {userData.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Phone Number</p>
                <p className="text-sm font-medium text-gray-900">
                  {userData.full_phone || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">KYC Status</p>
                <KYCStatusBadge
                  status={mapKycStatus(userData.kyc_status)}
                  label={userData.kyc_status.replace(/_/g, " ")}
                />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Verification Date</p>
                <p className="text-sm font-medium text-gray-900">
                  {userData.kyc_info?.verified_at
                    ? formatDate(userData.kyc_info.verified_at)
                    : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Account Status</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                  {userData.wallet?.state || "ACTIVE"}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Country</p>
                <p className="text-sm font-medium text-gray-900">
                  {userData.country || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Registered IP</p>
                <p className="text-sm font-medium text-gray-900">
                  {userData.registered_ip || "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Wallet & Financial Data */}
          {userData.wallet && (
            <div className="bg-white rounded-lg shadow-sm border-2 border-blue-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Wallet & Financial Data
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    Available Balance
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {parseFloat(userData.wallet.balance).toLocaleString()}{" "}
                    {userData.wallet.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Locked in Escrow</p>
                  <p className="text-lg font-bold text-gray-900">
                    {parseFloat(
                      userData.wallet.locked_in_escrow,
                    ).toLocaleString()}{" "}
                    {userData.wallet.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Total Balance</p>
                  <p className="text-lg font-bold text-gray-900">
                    {parseFloat(userData.wallet.total_balance).toLocaleString()}{" "}
                    {userData.wallet.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Total Deposited</p>
                  <p className="text-sm font-medium text-gray-900">
                    {parseFloat(
                      userData.wallet.total_deposits,
                    ).toLocaleString()}{" "}
                    {userData.wallet.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Total Withdrawn</p>
                  <p className="text-sm font-medium text-gray-900">
                    {parseFloat(
                      userData.wallet.total_withdrawals,
                    ).toLocaleString()}{" "}
                    {userData.wallet.currency}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Fees Paid</p>
                  <p className="text-sm font-medium text-gray-900">
                    {parseFloat(
                      userData.wallet.total_fees_paid,
                    ).toLocaleString()}{" "}
                    {userData.wallet.currency}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Transaction History */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Transaction History
              </h2>
              <div className="flex gap-2 border-b border-gray-200">
                <button
                  onClick={() => setActiveTab("trades")}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === "trades"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Recent Trades
                </button>
                <button
                  onClick={() => setActiveTab("disputes")}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === "disputes"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Disputes
                </button>
                <button
                  onClick={() => setActiveTab("payment")}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === "payment"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Payment Methods
                </button>
              </div>
            </div>

            {activeTab === "trades" && (
              <>
                {tradesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading trades...</p>
                  </div>
                ) : tradesData && tradesData.trades.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <div className="max-h-[400px] overflow-y-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50 sticky top-0">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                TRADE ID
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                TYPE
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                AMOUNT
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                PARTNER
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                STATUS
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                DATE
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {tradesData.trades.map((trade) => (
                              <tr key={trade.trade_id}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                  {trade.trade_id}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {trade.type}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {trade.amount}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {trade.partner}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(trade.status)}`}
                                  >
                                    {trade.status.replace(/_/g, " ")}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-500">
                                  {trade.date}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    {tradesData.total_pages > 1 && (
                      <div className="mt-4">
                        <Pagination
                          currentPage={tradesData.page}
                          totalPages={tradesData.total_pages}
                          hasPrevious={tradesData.page > 1}
                          hasNext={tradesData.page < tradesData.total_pages}
                          onPageChange={setTradesPage}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No trades found</p>
                  </div>
                )}
              </>
            )}

            {activeTab === "disputes" && (
              <>
                {disputesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading disputes...</p>
                  </div>
                ) : disputesData && disputesData.disputes.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <div className="max-h-[400px] overflow-y-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50 sticky top-0">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                CASE ID
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                ISSUE TYPE
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                REPORTED BY
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                PARTNER
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                STATUS
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                SUBMITTED
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {disputesData.disputes.map((dispute) => (
                              <tr key={dispute.id}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                  <button
                                    onClick={() => router.push(`/disputes/${dispute.id}`)}
                                    className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                                  >
                                    {dispute.case_id}
                                  </button>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {dispute.issue_type.replace(/_/g, " ")}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {dispute.reported_by.username}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {dispute.partner.username}
                                </td>
                                <td className="px-4 py-3 text-sm">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(dispute.status)}`}
                                  >
                                    {dispute.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-500">
                                  {formatDateTime(dispute.submitted_at)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    {disputesData.total_pages > 1 && (
                      <div className="mt-4">
                        <Pagination
                          currentPage={disputesData.page}
                          totalPages={disputesData.total_pages}
                          hasPrevious={disputesData.page > 1}
                          hasNext={disputesData.page < disputesData.total_pages}
                          onPageChange={setDisputesPage}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No disputes found</p>
                  </div>
                )}
              </>
            )}

            {activeTab === "payment" && (
              <>
                {paymentMethodsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading payment methods...</p>
                  </div>
                ) : paymentMethodsData &&
                  paymentMethodsData.payment_methods.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <div className="max-h-[400px] overflow-y-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50 sticky top-0">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                METHOD
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                ACCOUNT NAME
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                IDENTIFIER
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                STATUS
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                USAGE COUNT
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                SUCCESS RATE
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                CREATED
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {paymentMethodsData.payment_methods.map(
                              (method) => (
                                <tr key={method.id}>
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                    {method.method.replace(/_/g, " ")}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    {method.account_name}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    {method.email ||
                                      method.identifier ||
                                      method.iban ||
                                      "N/A"}
                                  </td>
                                  <td className="px-4 py-3 text-sm">
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                        method.status === "ACTIVE"
                                          ? "bg-green-100 text-green-700"
                                          : "bg-gray-100 text-gray-700"
                                      }`}
                                    >
                                      {method.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    {method.usage_count}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    {method.success_rate.toFixed(1)}%
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-500">
                                    {formatDate(method.created_at)}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    {paymentMethodsData.total_pages > 1 && (
                      <div className="mt-4">
                        <Pagination
                          currentPage={paymentMethodsData.page}
                          totalPages={paymentMethodsData.total_pages}
                          hasPrevious={paymentMethodsData.page > 1}
                          hasNext={
                            paymentMethodsData.page <
                            paymentMethodsData.total_pages
                          }
                          onPageChange={setPaymentMethodsPage}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No payment methods found</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-6">
          {/* AML Compliance */}
          {userData.aml_compliance && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                AML Compliance
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-600 mb-2">Daily Limit</p>
                  <ProgressBar
                    current={parseFloat(
                      userData.aml_compliance.daily_limit.used,
                    )}
                    total={parseFloat(
                      userData.aml_compliance.daily_limit.limit,
                    )}
                    percentage={userData.aml_compliance.daily_limit.percentage}
                    color={getProgressColor(
                      userData.aml_compliance.daily_limit.percentage,
                    )}
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2">Monthly Limit</p>
                  <ProgressBar
                    current={parseFloat(
                      userData.aml_compliance.monthly_limit.used,
                    )}
                    total={parseFloat(
                      userData.aml_compliance.monthly_limit.limit,
                    )}
                    percentage={
                      userData.aml_compliance.monthly_limit.percentage
                    }
                    color={getProgressColor(
                      userData.aml_compliance.monthly_limit.percentage,
                    )}
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-2">Yearly Limit</p>
                  <ProgressBar
                    current={parseFloat(
                      userData.aml_compliance.yearly_limit.used,
                    )}
                    total={parseFloat(
                      userData.aml_compliance.yearly_limit.limit,
                    )}
                    percentage={userData.aml_compliance.yearly_limit.percentage}
                    color={getProgressColor(
                      userData.aml_compliance.yearly_limit.percentage,
                    )}
                  />
                </div>
                {userData.aml_compliance.has_warnings &&
                  userData.aml_compliance.warning_message && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <svg
                          className="w-5 h-5 text-yellow-600 mt-0.5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <div>
                          <p className="text-xs font-medium text-yellow-800">
                            Warning
                          </p>
                          <p className="text-xs text-yellow-700 mt-1">
                            {userData.aml_compliance.warning_message}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                <button
                  onClick={handleAdjustLimits}
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Adjust Limits
                </button>
              </div>
            </div>
          )}

          {/* Activity Flags */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Activity Flags
            </h3>
            {userData.activity_flags && userData.activity_flags.length > 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-yellow-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-yellow-800">
                      ⚠ {userData.activity_flags.length} Flag(s)
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      Account has activity flags.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-green-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-green-800">
                      ✓ No Flags
                    </p>
                    <p className="text-xs text-green-700 mt-1">
                      Clean account history.
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-4">
              <p className="text-xs text-gray-600 mb-1">DISPUTE HISTORY</p>
              <p className="text-sm text-gray-900">
                {userData.dispute_count} dispute
                {userData.dispute_count !== 1 ? "s" : ""}.
                {userData.dispute_count === 0
                  ? " Never opened or involved in disputes."
                  : ""}
              </p>
            </div>
          </div>

          {/* Admin Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Admin Actions
            </h3>
            <div className="space-y-2">
              {/* <button
                onClick={handleViewKYC}
                className="w-full px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors text-left"
              >
                View KYC Documents
              </button> */}
              <button
                onClick={handleViewTransactions}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                View All Transactions
              </button>
              <button
                onClick={handleAdjustLimits}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                Adjust AML Limits
              </button>
              <button
                onClick={handleSendWarning}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                Send Warning Email
              </button>
              <button
                onClick={handleMessageUser}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                Message User
              </button>
              {isWalletLocked ? (
                <button
                  onClick={handleUnfreezeClick}
                  disabled={isProcessing}
                  className="w-full px-4 py-2 bg-[#10B981] text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Unfreeze Account
                </button>
              ) : (
                <button
                  onClick={handleFreezeClick}
                  disabled={isProcessing}
                  className="w-full px-4 py-2 bg-[#EF4444] text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Freeze Account
                </button>
              )}
              {accountStatus === "BANNED" ? (
                <button
                  onClick={handleUnbanClick}
                  disabled={isBanning}
                  className="w-full px-4 py-2 bg-[#10B981] text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Unban User
                </button>
              ) : (
                <button
                  onClick={handleBanClick}
                  disabled={isBanning}
                  className="w-full px-4 py-2 bg-[#EF4444] text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ban User
                </button>
              )}
              {/* <button
                onClick={handleBan}
                className="w-full px-4 py-2 bg-[#EF4444] text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors text-left"
              >
                Ban User
              </button> */}
            </div>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirm}
        title={
          actionType === "FREEZE" ? "Freeze User Account" : "Unfreeze Wallet"
        }
        description={
          actionType === "FREEZE"
            ? `Are you sure you want to freeze ${userData.first_name} ${userData.last_name}'s account? This action will prevent them from accessing their account and performing transactions.`
            : `Are you sure you want to unfreeze ${userData.first_name} ${userData.last_name}'s wallet? This will restore their ability to use funds.`
        }
        confirmText={
          actionType === "FREEZE" ? "Freeze Account" : "Unfreeze Wallet"
        }
        cancelText="Cancel"
        variant={actionType === "FREEZE" ? "destructive" : "default"}
        isLoading={isProcessing}
      />

      <ConfirmationModal
        isOpen={banModalOpen}
        onClose={handleCloseBanModal}
        onConfirm={handleBanConfirm}
        title={
          banActionType === "BAN_USER"
            ? "Ban User Account"
            : "Unban User Account"
        }
        description={
          banActionType === "BAN_USER"
            ? `Are you sure you want to ban ${userData.first_name} ${userData.last_name}'s account? This action will permanently restrict their access to the platform and prevent them from using any services.`
            : `Are you sure you want to unban ${userData.first_name} ${userData.last_name}'s account? This will restore their access to the platform.`
        }
        confirmText={
          banActionType === "BAN_USER" ? "Ban Account" : "Unban Account"
        }
        cancelText="Cancel"
        variant={banActionType === "BAN_USER" ? "destructive" : "default"}
        isLoading={isBanning}
      />

      <AMLLimitsModal
        isOpen={amlLimitsModalOpen}
        onClose={() => setAmlLimitsModalOpen(false)}
        onSubmit={handleAMLLimitsSubmit}
        currentLimits={userData?.aml_compliance}
        isLoading={isUpdatingLimits}
      />

      <WarningEmailModal
        isOpen={warningEmailModalOpen}
        onClose={() => setWarningEmailModalOpen(false)}
        onSubmit={handleWarningEmailSubmit}
        isLoading={isSendingWarning}
      />
    </div>
  );
}
