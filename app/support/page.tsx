"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useInView } from "react-intersection-observer";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FiSearch,
  FiPaperclip,
  FiLink,
  FiFileText,
  FiTag,
  FiSend,
} from "react-icons/fi";
import { HiOutlineEmojiHappy } from "react-icons/hi";
import {
  chatsFetcher,
  messagesFetcher,
  chatInfoFetcher,
  buildChatsQuery,
  buildMessagesQuery,
  Chat,
  Message,
  ChatInfoResponse,
  supportStatsFetcher,
  SupportStats,
  resolveSupportTicket,
  ResolveTicketRequest,
  addNoteToTicket,
  AddNoteRequest,
  uploadChatAttachments,
} from "@/api/messages";
import { useSupportChat } from "@/contexts/SupportChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { swrConfig } from "@/lib/swr-config";
import { format, formatDistanceToNow } from "date-fns";
import Image from "next/image";
import { toast } from "sonner";
// import ConfirmationModal from "@/components/ui/ConfirmationModal";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import ResolveTicketModal from "@/components/ui/resolve-ticket-modal";
import AddNoteModal from "@/components/ui/add-note-modal";
import styles from "./SupportPage.module.css";

// Helper function to format time ago
const formatTimeAgo = (dateString: string | null | undefined): string => {
  if (!dateString) return "Unknown";
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return formatDistanceToNow(date, { addSuffix: true });
    } else {
      return format(date, "MMM d");
    }
  } catch {
    return dateString;
  }
};

// Helper to get initials
const getInitials = (
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  name: string | null | undefined
): string => {
  const firstInitial = (firstName?.charAt(0) || "").toUpperCase();
  const lastInitial = (lastName?.charAt(0) || "").toUpperCase();
  if (firstInitial || lastInitial) {
    return `${firstInitial}${lastInitial}`;
  }
  return (name?.charAt(0) || "U").toUpperCase();
};

const quickReplies = [
  {
    category: "Withdrawal Issue",
    text: "Let me check the withdrawal issue...",
  }
];

export default function SupportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [chatsPage, setChatsPage] = useState(1);
  const [allChats, setAllChats] = useState<Chat[]>([]);
  const [messagesPage, setMessagesPage] = useState(1);
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [isLoadingMoreMessages, setIsLoadingMoreMessages] = useState(false);
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [isResolvingTicket, setIsResolvingTicket] = useState(false);
  const [addNoteModalOpen, setAddNoteModalOpen] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [chatInfo, setChatInfo] = useState<ChatInfoResponse | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiButtonRef = useRef<HTMLButtonElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  // console.log(".....", selectedChatId);
  // console.log("searchParams", searchParams.get('chatId'));
  // console.log("chatInfo", chatInfo);

  const {
    connected,
    setActiveChat,
    setChatMessages,
    messages: socketMessages,
    sendMessage: sendSocketMessage,
    sendImage: sendSocketImage,
    markAllRead,
  } = useSupportChat();

  const { user } = useAuth();

  // Support stats
  const {
    data: statsData,
    error: statsError,
    isLoading: statsLoading,
  } = useSWR<SupportStats>("/admin/support/stats", supportStatsFetcher, swrConfig);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setChatsPage(1);
      // setAllChats([]);
    }, 500);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Fetch chats with SWR (support chats list)
  const chatsQuery = buildChatsQuery({
    page: chatsPage,
    limit: 20,
    search: debouncedSearch || undefined,
  });

  const {
    data: chatsData,
    error: chatsError,
    isLoading: chatsLoading,
  } = useSWR(chatsQuery, chatsFetcher, swrConfig);

  // Accumulate chats from paginated response
  useEffect(() => {
    if (chatsData?.chats) {
      if (chatsPage === 1) {
        setAllChats(chatsData.chats);
      } else {
        setAllChats((prev) => [...prev, ...chatsData.chats]);
      }
    }
  }, [chatsData, chatsPage]);

  // Fetch messages with SWR
  const messagesQuery = selectedChatId
    ? buildMessagesQuery({
        chatId: selectedChatId,
        page: messagesPage,
        limit: 20,
      })
    : null;

  const {
    data: messagesData,
    error: messagesError,
    isLoading: messagesLoading,
  } = useSWR(messagesQuery, messagesFetcher, swrConfig);

  // console.log("messagesData", messagesData?.chat);

  // Fetch chat info separately
  // const chatInfoQuery = selectedChatId ? `/chat/${selectedChatId}` : null;
  
  // const {
  //   data: chatInfoData,
  //   error: chatInfoError,
  //   isLoading: chatInfoLoading,
  // } = useSWR(chatInfoQuery, chatInfoFetcher, swrConfig);

  // Update chat info state
  useEffect(() => {
    if (messagesData?.chat) {
      setChatInfo(messagesData.chat);
    }
  }, [messagesData]);

  // Load messages into WebSocket context
  useEffect(() => {
    if (messagesData?.data && selectedChatId) {
      const reversedMessages = [...messagesData.data];
      if (messagesPage === 1) {
        setAllMessages(reversedMessages);
        setChatMessages(selectedChatId, reversedMessages);
        setActiveChat(selectedChatId, reversedMessages);
        markAllRead(selectedChatId);
      } else {
        setAllMessages((prev) => {
          const newMessages = [...reversedMessages, ...prev];
          setChatMessages(selectedChatId, newMessages);
          return newMessages;
        });
      }
    }
  }, [
    messagesData,
    selectedChatId,
    messagesPage,
    setChatMessages,
    setActiveChat,
    markAllRead,
  ]);

  // Sync socket messages with local state
  useEffect(() => {
    if (selectedChatId && socketMessages.length > 0) {
      setAllMessages(socketMessages);
    }
  }, [socketMessages, selectedChatId]);

  // Reset messages when chat changes
  useEffect(() => {
    if (selectedChatId) {
      setMessagesPage(1);
      setAllMessages([]);
    }
  }, [selectedChatId]);

  // Infinite scroll for chats
  const { ref: chatsScrollRef, inView: chatsInView } = useInView({
    threshold: 0,
  });

  useEffect(() => {
    const hasNext =
      chatsData && chatsData.page < chatsData.total_pages;

    if (chatsInView && hasNext && !chatsLoading) {
      setChatsPage((prev) => prev + 1);
    }
  }, [chatsInView, chatsData, chatsLoading]);

  // Infinite scroll for messages (scroll to top to load older messages)
  const { ref: messagesScrollRef, inView: messagesInView } = useInView({
    threshold: 0,
  });

  const prevScrollHeight = useRef(0);

  useEffect(() => {
    // Check if we can load more messages (checking hasNext or if current page is less than total pages)
    const canLoadMore = messagesData?.meta?.hasNext || 
      (messagesData?.meta?.page && messagesData.meta.totalPages 
        ? messagesData.meta.page < messagesData.meta.totalPages 
        : false);
    
    if (
      messagesInView &&
      canLoadMore &&
      !messagesLoading &&
      !isLoadingMoreMessages
    ) {
      if (messagesContainerRef.current) {
        prevScrollHeight.current = messagesContainerRef.current.scrollHeight;
      }
      setIsLoadingMoreMessages(true);
      setMessagesPage((prev) => prev + 1);
    }
  }, [
    messagesInView,
    messagesData?.meta?.hasNext,
    messagesData?.meta?.page,
    messagesData?.meta?.totalPages,
    messagesLoading,
    isLoadingMoreMessages,
  ]);

  // Adjust scroll position after older messages are loaded
  useEffect(() => {
    if (
      messagesPage > 1 &&
      messagesContainerRef.current &&
      prevScrollHeight.current > 0
    ) {
      const newScrollHeight = messagesContainerRef.current.scrollHeight;
      messagesContainerRef.current.scrollTop =
        newScrollHeight - prevScrollHeight.current;
      prevScrollHeight.current = 0;
      setIsLoadingMoreMessages(false);
    }
  }, [allMessages.length, messagesPage]);

  // Scroll to bottom when new messages are added (only for first page)
  useEffect(() => {
    if (
      messagesPage === 1 &&
      allMessages.length > 0 &&
      messagesEndRef.current
    ) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [allMessages.length, messagesPage]);
  

  // Transform chats to UI format
  const transformedChats = useMemo(() => {
    return allChats.map((chat: Chat) => {
      const userName =
        chat.user?.name ||
        chat.user?.email ||
        "Unknown";

      const lastMessageContent =
        chat.last_message || "No messages";

      return {
        id: chat.id,
        userName,
        timeAgo: formatTimeAgo(chat.last_message_at || chat.created_at),
        subject: chat.subject || "Support Chat",
        preview: lastMessageContent,
        selected: selectedChatId === chat.id,
        category: chat.category,
        unreadCount: chat.unread_count || 0,
      };
    });
  }, [allChats, selectedChatId, user?.id]);

  // Transform messages to UI format
  const transformedMessages = useMemo(() => {
    if (!chatInfo) return [];

    const members = chatInfo.members || [];

    return allMessages.map((message: Message) => {
      const sender = message.sender;
      // Check if sender id matches current user id to determine if it's an admin message
      const isAdmin = sender?.id === user?.id;

      // Find sender in members array by id to get their picture
      const memberFromArray = members.find(
        (member) => member.user?.id === sender?.id
      );

      const senderName =
        sender?.name ||
        `${sender?.first_name || ""} ${sender?.last_name || ""}`.trim() ||
        sender?.username ||
        "Unknown";
      const senderInitials = getInitials(
        sender?.first_name,
        sender?.last_name,
        sender?.name
      );
      // Use picture from members array if available, otherwise fall back to sender's picture
      const senderPicture = memberFromArray?.user?.picture || sender?.picture;

      const messageDate = new Date(message.created_at);
      const time = format(messageDate, "h:mm a");

      return {
        id: message.id,
        sender: isAdmin ? "admin" : "user",
        senderName,
        senderInitials,
        senderPicture,
        time,
        content: message.content,
        imageUrls: message.imageUrls || message.data?.imageUrls || null,
        type: message.type,
        data: message.data, // Preserve the full data object for new image structure
      };
    });
  }, [allMessages, chatInfo, user?.id]);

  const handleChatClick = (chatId: string) => {
    setSelectedChatId(chatId);
    setMessagesPage(1);
    setAllMessages([]);

    // Remove chatId from search params without navigating
    const url = new URL(window.location.href);
    url.searchParams.delete('chatId');
    window.history.replaceState({}, '', url.toString());
  };

  // Check for chatId in URL params and select chat if present
  useEffect(() => {
    console.log("This is running");
    const chatIdFromUrl = searchParams.get('chatId');
    if (chatIdFromUrl === null || chatIdFromUrl === undefined || chatIdFromUrl === "") {
       return;
    }
    console.log("chatIdFromUrl", chatIdFromUrl);
    if (chatIdFromUrl && chatIdFromUrl !== selectedChatId) {
      setTimeout(() => {
        handleChatClick(chatIdFromUrl);
      }, 1000);
    }
  }, [searchParams, selectedChatId]);

  const handleSendMessage = async () => {
    console.log("handleSendMessage", selectedChatId, messageInput.trim());
    if (!selectedChatId || !messageInput.trim()) return;

    const success = await sendSocketMessage(
      selectedChatId,
      messageInput.trim()
    );
    if (success) {
      setMessageInput("");
    } else {
      toast.error("Error", {
        description: "Failed to send message. Please try again.",
      });
    }
  };

  const handleQuickReply = async (replyText: string) => {
    if (!selectedChatId) {
      toast.error("Error", {
        description: "Please select a chat first.",
      });
      return;
    }

    const success = await sendSocketMessage(selectedChatId, replyText);
    if (success) {
      toast.success("Success", {
        description: "Quick reply sent successfully",
      });
    } else {
      toast.error("Error", {
        description: "Failed to send quick reply. Please try again.",
      });
    }
  };

  const handleSendEmail = () => {
    const userEmail = selectedChatUser?.email;
    if (!userEmail) {
      toast.error("Error", {
        description: "User email not available.",
      });
      return;
    }

    // Open default mail app with the user's email
    window.location.href = `mailto:${userEmail}`;
  };


  // Handle emoji selection
  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setMessageInput((prev) => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  // Handle clicking outside emoji picker to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showEmojiPicker &&
        emojiPickerRef.current &&
        emojiButtonRef.current &&
        !emojiPickerRef.current.contains(event.target as Node) &&
        !emojiButtonRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showEmojiPicker]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !selectedChatId) return;

    const imageFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    if (imageFiles.length === 0) {
      toast.error("Error", {
        description: "Please select image files only.",
      });
      return;
    }

    try {
      // Upload images using REST API
      const uploadedMessages = await uploadChatAttachments(selectedChatId, imageFiles);
      
      if (uploadedMessages && uploadedMessages.length > 0) {
        // Add messages to the context, checking for duplicates
        const existingMessageIds = new Set(socketMessages.map(m => m.id));
        const newMessages = uploadedMessages.filter(msg => !existingMessageIds.has(msg.id));
        
        if (newMessages.length > 0) {
          // Update messages in context by appending new ones
          setChatMessages(selectedChatId, [...socketMessages, ...newMessages]);
        }
        
        toast.success("Success", {
          description: `${uploadedMessages.length} image${uploadedMessages.length > 1 ? 's' : ''} sent successfully`,
        });
      } else {
        toast.error("Error", {
          description: "Failed to upload images. Please try again.",
        });
      }
    } catch (error: any) {
      console.error("Error uploading images:", error);
      toast.error("Error", {
        description: error?.response?.data?.message || "Failed to upload images. Please try again.",
      });
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleResolveTicket = async (data: ResolveTicketRequest) => {
    if (!selectedChatId) {
      toast.error("Error", {
        description: "No chat selected",
      });
      return;
    }

    setIsResolvingTicket(true);
    try {
      await resolveSupportTicket(selectedChatId, data);
      toast.success("Success", {
        description: "Ticket marked as resolved successfully",
      });
      setResolveModalOpen(false);
      // Optionally refresh chats or update UI
      // mutateChatsData();
    } catch (error: any) {
      console.error("Error resolving ticket:", error);
      toast.error("Error", {
        description: error?.response?.data?.message || "Failed to resolve ticket. Please try again.",
      });
    } finally {
      setIsResolvingTicket(false);
    }
  };

  const handleAddNote = async (data: AddNoteRequest) => {
    if (!selectedChatId) {
      toast.error("Error", {
        description: "No chat selected",
      });
      return;
    }

    setIsAddingNote(true);
    try {
      await addNoteToTicket(selectedChatId, data);
      toast.success("Success", {
        description: "Note added successfully",
      });
      setAddNoteModalOpen(false);
    } catch (error: any) {
      console.error("Error adding note:", error);
      toast.error("Error", {
        description: error?.response?.data?.message || "Failed to add note. Please try again.",
      });
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleShareLink = async () => {
    try {
      const currentUrl = window.location.href;
      await navigator.clipboard.writeText(currentUrl);
      toast.success("Success", {
        description: "Link copied to clipboard",
      });
    } catch (error) {
      console.error("Error copying to clipboard:", error);
      // Fallback for older browsers
      try {
        const textArea = document.createElement("textarea");
        textArea.value = window.location.href;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        toast.success("Success", {
          description: "Link copied to clipboard",
        });
      } catch (fallbackError) {
        toast.error("Error", {
          description: "Failed to copy link to clipboard",
        });
      }
    }
  };

  const selectedChat = useMemo(() => {
    if (!selectedChatId || !chatInfo) return null;
    return allChats.find((c) => c.id === selectedChatId);
  }, [selectedChatId, allChats, chatInfo]);

  const selectedChatUser = useMemo(() => {
    if (!chatInfo) return null;
    // Find user member by checking if member user_id !== current user id
    return chatInfo.members.find((m) => m.user?.id !== user?.id)?.user || null;
  }, [selectedChat, chatInfo, user?.id]);

  // console.log("selectedChatUser.", (allChats));

  // const getPriorityBadgeVariant = (priority?: string) => {
  //   switch (priority) {
  //     case "URGENT":
  //       return "destructive";
  //     case "HIGH":
  //       return "outline";
  //     case "DISPUTE":
  //       return "secondary";
  //     default:
  //       return "default";
  //   }
  // };

  // const getPriorityBadgeClassName = (priority?: string) => {
  //   switch (priority) {
  //     case "URGENT":
  //       return styles.badgeUrgent;
  //     case "HIGH":
  //       return styles.badgeHigh;
  //     case "DISPUTE":
  //       return styles.badgeDispute;
  //     default:
  //       return "";
  //   }
  // };

  const totalChats = chatsData?.total || 0;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>💬 Support Chat</h1>
          <p className={styles.subtitle}>
            Provide real-time support to users • {totalChats} total chats
          </p>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.headerActions}>
            {/* <Button variant="outline" size="default">
              📋 Canned Responses
            </Button> */}
            <Button variant="outline" size="default" onClick={() => router.push("/analytics")}>
              📊 Chat Analytics
            </Button>
            <Button variant="outline" size="default">
              ⚙️ Settings
            </Button>
            <Button
              variant={connected ? "default" : "outline"}
              size="default"
              className={connected ? styles.onlineButton : ""}
              disabled
            >
              {connected ? "🟢 Online" : "🔴 Offline"}
            </Button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className={styles.kpis}>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Avg Response Time</p>
          <div className={styles.kpiValueRow}>
            <p className={styles.kpiValue}>
              {statsLoading ? "-" : statsData?.avg_response_time || "-"}
            </p>
            {statsData?.improvement && !statsLoading && (
              <span className={`${styles.kpiChange} ${styles.positive}`}>
                {statsData.improvement}
              </span>
            )}
          </div>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Resolved Today</p>
          <div className={styles.kpiValueRow}>
            <p className={styles.kpiValue}>
              {statsLoading ? "-" : statsData?.resolved_today ?? "-"}
            </p>
          </div>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Satisfaction Rate</p>
          <div className={styles.kpiValueRow}>
            <p className={styles.kpiValue}>
              {statsLoading || statsData?.satisfaction_rate == null
                ? "- ⭐"
                : `${statsData.satisfaction_rate.toFixed(1)} ⭐`}
            </p>
            <span className={styles.kpiSubtext}>
              {statsLoading
                ? "Based on - ratings"
                : `Based on ${statsData?.total_ratings ?? 0} ratings`}
            </span>
          </div>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Open Tickets</p>
          <div className={styles.kpiValueRow}>
            <p className={styles.kpiValue}>
              {statsLoading ? "-" : statsData?.total_open ?? "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content - Three Column Layout */}
      <div className={styles.mainContent}>
        {/* Left Panel - Support Tickets */}
        <div className={styles.ticketsPanel}>
          <div className={styles.ticketsHeader}>
            <div className={styles.ticketsHeaderTop}>
              <h2 className={styles.panelTitle}>Support Tickets</h2>
              <Badge variant="secondary" className={styles.openBadge}>
                {totalChats} Open
              </Badge>
            </div>
            <div className={styles.searchBar}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search tickets by user or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>
          <div className={styles.ticketsList}>
            {chatsLoading && chatsPage === 1 ? (
              <div className={styles.loadingState}>Loading chats...</div>
            ) : chatsError ? (
              <div className={styles.errorState}>Error loading chats</div>
            ) : transformedChats.length === 0 ? (
              <div className={styles.emptyState}>No chats found</div>
            ) : (
              <>
                {transformedChats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`${styles.ticketItem} ${
                      chat.selected ? styles.ticketSelected : ""
                    }`}
                    onClick={() => handleChatClick(chat.id)}
                  >
                    <div className={styles.ticketHeader}>
                      <div className="flex items-center gap-2">
                        <span className={styles.ticketUserName}>
                          {chat.userName}
                        </span>
                        {(chat.unreadCount > 0 && !chat.selected) && (
                          <Badge variant="destructive" className="rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 text-xs font-semibold">
                            {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
                          </Badge>
                        )}
                      </div>
                      <span className={styles.ticketTime}>{chat.timeAgo}</span>
                    </div>
                    <div className={styles.ticketSubjectRow}>
                      <span className={styles.ticketSubject}>
                        {chat.subject}
                      </span>
                      {chat.category && (
                        <Badge variant="amber">
                          {chat.category}
                        </Badge>
                      )}
                    </div>
                    <p className={styles.ticketPreview}>{chat.preview}</p>
                  </div>
                ))}
                {/* Infinite scroll trigger */}
                {chatsData && chatsData.page < chatsData.total_pages && (
                  <div ref={chatsScrollRef} style={{ height: "20px" }} />
                )}
              </>
            )}
          </div>
        </div>

        {/* Center Panel - Chat Conversation */}
        <div className={styles.chatPanel}>
          {selectedChatId && selectedChatUser ? (
            <>
              <div className={styles.chatHeader}>
                <div className={styles.chatHeaderLeft}>
                  <div className={styles.chatUserInfo}>
                    <h3 className={styles.chatUserName}>
                      {selectedChatUser.username ||
                        `${selectedChatUser.first_name || ""} ${
                          selectedChatUser.last_name || ""
                        }`.trim() ||
                        "Unknown User"}
                    </h3>
                    <div className={styles.chatMeta}>
                      <span>User ID: {selectedChatUser.id}</span>
                      <span>•</span>
                      <span>
                        Opened{" "}
                        {formatTimeAgo(
                          chatInfo?.created_at || null
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div className={styles.chatActions}>
                  {/* <Button variant="outline" size="sm">
                    <FiPaperclip />
                    Attach File
                  </Button> */}
                  <Button variant="outline" size="sm" onClick={handleShareLink}>
                    <FiLink />
                    Share Link
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setAddNoteModalOpen(true)}
                    disabled={!selectedChatId || isAddingNote}
                  >
                    <FiFileText />
                    Add Note
                  </Button>
                  {/* <Button variant="outline" size="sm">
                    <FiTag />
                    Add Tag
                  </Button> */}
                </div>
              </div>
              <div
                className={styles.messagesContainer}
                ref={messagesContainerRef}
              >
                {/* Infinite scroll trigger at top for older messages */}
                {(messagesData?.meta?.hasNext || (messagesData?.meta?.page && messagesData.meta.totalPages && messagesData.meta.page < messagesData.meta.totalPages)) && (
                  <div ref={messagesScrollRef} style={{ height: "20px" }} />
                )}

                {messagesLoading && messagesPage === 1 ? (
                  <div className={styles.loadingState}>Loading messages...</div>
                ) : messagesError ? (
                  <div className={styles.errorState}>
                    Error loading messages
                  </div>
                ) : transformedMessages.length === 0 ? (
                  <div className={styles.emptyState}>No messages yet</div>
                ) : (
                  <>
                    {transformedMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`${styles.message} ${
                          message.sender === "admin"
                            ? styles.messageAdmin
                            : styles.messageUser
                        }`}
                      >
                        {message.senderPicture ? (
                          <div className={styles.messageAvatarImage}>
                            <Image
                              src={message.senderPicture}
                              alt={message.senderName}
                              width={40}
                              height={40}
                              className={styles.avatarImage}
                            />
                          </div>
                        ) : (
                          <div className={styles.messageAvatar}>
                            {message.senderInitials}
                          </div>
                        )}
                        <div className={styles.messageContent}>
                          <div
                            className={`${styles.messageHeader} ${
                              message.sender === "admin"
                                ? styles.messageHeaderAdmin
                                : ""
                            }`}
                          >
                            <span className={styles.messageSender}>
                              {message.senderName}
                            </span>
                            <span className={styles.messageTime}>
                              {message.time}
                            </span>
                          </div>
                          <div className={styles.messageBubble}>
                            {message.type === "IMAGE" && message.data?.file?.url ? (
                              <div className={styles.imageMessageContainer}>
                                <a
                                  href={message.data.file.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block"
                                >
                                  <Image
                                    src={message.data.file.url}
                                    alt={message.data.file.filename || `Image`}
                                    width={200}
                                    height={200}
                                    className={styles.messageImage}
                                  />
                                </a>
                              </div>
                            ) : (
                              <p>{message.content || "No content"}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>
              <div className={styles.messageInputContainer}>
                <div className={styles.messageInputActions}>
                  <div style={{ position: "relative" }}>
                    <button
                      ref={emojiButtonRef}
                      className={styles.inputActionButton}
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    >
                      <HiOutlineEmojiHappy />
                    </button>
                    {showEmojiPicker && (
                      <div
                        ref={emojiPickerRef}
                        style={{
                          position: "absolute",
                          bottom: "100%",
                          left: 0,
                          marginBottom: "8px",
                          zIndex: 1000,
                        }}
                      >
                        <EmojiPicker
                          onEmojiClick={handleEmojiClick}
                          width={350}
                          height={400}
                        />
                      </div>
                    )}
                  </div>
                  <button
                    className={styles.inputActionButton}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FiPaperclip />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleFileSelect}
                  />
                  <button className={styles.inputActionButton} onClick={() => fileInputRef.current?.click()}>
                    <FiFileText />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Type your message here..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  className={styles.messageInput}
                />
                <Button
                  variant="default"
                  size="default"
                  className={styles.sendButton}
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                >
                  <FiSend />
                  Send
                </Button>
              </div>
            </>
          ) : (
            <div className={styles.noSelection}>
              <p>Select a chat to view messages</p>
            </div>
          )}
        </div>

        {/* Right Panel - User Info & Details */}
        <div className={styles.detailsPanel}>
          {selectedChatUser ? (
            <>
              {/* User Information */}
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>User Information</h3>
                <div className={styles.userInfoGrid}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>NAME:</span>
                    <div className={styles.infoValueRow}>
                      <span className={styles.infoValue}>
                        {selectedChatUser.username ||
                          `${selectedChatUser.first_name || ""} ${
                            selectedChatUser.last_name || ""
                          }`.trim() ||
                          "Unknown"}
                      </span>
                      {/* Verified status would need to come from API */}
                    </div>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>USER ID:</span>
                    <span className={styles.infoValue}>
                      {selectedChatUser.id}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>EMAIL:</span>
                    <span className={styles.infoValue}>
                      {selectedChatUser?.email || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Quick Actions</h3>
                <div className={styles.quickActions}>
                  <Button
                    variant="blue"
                    size="lg"
                    className={styles.actionButton}
                    onClick={() => setResolveModalOpen(true)}
                    disabled={!selectedChatId || isResolvingTicket}
                  >
                    Mark as resolved
                  </Button>
                  {/* <Button
                    variant="outline"
                    size="lg"
                    className={styles.actionButton}
                  >
                    📋 View Order Details
                  </Button> */}
                  <Button
                    variant="outline"
                    size="lg"
                    className={styles.actionButton}
                    onClick={() => {
                      if (selectedChatUser?.id) {
                        router.push(`/users/${selectedChatUser.id}`);
                      }
                    }}
                  >
                    👤 View User Profile
                  </Button>
                  {/* <Button
                    variant="outline"
                    size="lg"
                    className={styles.actionButton}
                    onClick={handleSendEmail}
                  >
                    📧 Send Email
                  </Button> */}
                </div>
              </div>
              {/* Quick Replies */}
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Quick Replies</h3>
                <div className={styles.quickReplies}>
                  {quickReplies.map((reply, index) => (
                    <div
                      key={index}
                      className={styles.quickReplyItem}
                      onClick={() => handleQuickReply(reply.text)}
                    >
                      <p className={styles.quickReplyCategory}>
                        {reply.category}
                      </p>
                      <p className={styles.quickReplyText}>{reply.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className={styles.noSelection}>
              <p>Select a chat to view user information</p>
            </div>
          )}
        </div>
      </div>


      {/* Resolve Ticket Modal */}
      <ResolveTicketModal
        isOpen={resolveModalOpen}
        onClose={() => setResolveModalOpen(false)}
        onSubmit={handleResolveTicket}
        isLoading={isResolvingTicket}
      />

      {/* Add Note Modal */}
      <AddNoteModal
        isOpen={addNoteModalOpen}
        onClose={() => setAddNoteModalOpen(false)}
        onSubmit={handleAddNote}
        isLoading={isAddingNote}
      />
    </div>
  );
}
