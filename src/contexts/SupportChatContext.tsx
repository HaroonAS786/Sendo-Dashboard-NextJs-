"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { Message, uploadChatAttachments } from "../api/messages";

type BaseUser = { id: string; email?: string; name?: string };

interface SupportChatContextValue {
  connected: boolean;
  isConnecting: boolean;
  activeUsers: BaseUser[];
  currentChatId: string | null;
  messages: Message[];
  typingUsers: BaseUser[];
  setActiveChat: (chatId: string, initialMessages?: Message[]) => void;
  setChatMessages: (chatId: string, messages: Message[]) => void;
  clearChat: () => void;
  sendMessage: (
    chatId: string,
    content: string,
    type?: Message["type"]
  ) => Promise<boolean>;
  sendImage: (
    chatId: string,
    imageUris: string[],
    imageData?: string[]
  ) => Promise<boolean>;
  setTyping: (chatId: string, typing: boolean) => void;
  markRead: (chatId: string, messageId: string) => void;
  markAllRead: (chatId: string) => void;
  getMessages: () => Message[];
}

const SupportChatContext = createContext<SupportChatContextValue | undefined>(
  undefined
);

const buildSocketUrl = () => {
  return "https://currency-exhange-dev.onrender.com/chat";
};

export const SupportChatProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const socketRef = useRef<Socket | null>(null);
  const desiredChatsRef = useRef<Set<string>>(new Set());
  const currentChatIdRef = useRef<string | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const { token } = useAuth();

  const [connected, setConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [activeUsers, setActiveUsers] = useState<BaseUser[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<BaseUser[]>([]);

  const getLatestToken = useCallback(() => {
    if (typeof window === "undefined") {
      return token;
    }

    return localStorage.getItem("access_token") || token;
  }, [token]);

  const applySocketAuth = useCallback(
    (socket: Socket | null) => {
      const latestToken = getLatestToken();
      if (!socket || !latestToken) {
        return null;
      }

      socket.auth = {
        ...(typeof socket.auth === "object" && socket.auth ? socket.auth : {}),
        token: latestToken,
      };
      socket.io.opts.extraHeaders = {
        ...(socket.io.opts.extraHeaders || {}),
        Authorization: `Bearer ${latestToken}`,
      };

      return latestToken;
    },
    [getLatestToken]
  );

  useEffect(() => {
    currentChatIdRef.current = currentChatId;
  }, [currentChatId]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const joinChat = useCallback((chatId: string) => {
    if (!chatId) return;

    desiredChatsRef.current.add(chatId);
    const socket = socketRef.current;
    if (socket && socket.connected) {
      socket.emit("join_chat", { chatId });
    }
  }, []);

  const setActiveChat = useCallback(
    (chatId: string, initialMessages: Message[] = []) => {
      if (!chatId) return;
      joinChat(chatId);
      setCurrentChatId(chatId);
      setMessages(initialMessages);
      setTypingUsers([]);
    },
    [joinChat]
  );

  const setChatMessages = useCallback(
    (chatId: string, newMessages: Message[]) => {
      if (!chatId) return;
      joinChat(chatId);
      if (currentChatIdRef.current !== chatId) {
        setCurrentChatId(chatId);
        setTypingUsers([]);
      }
      setMessages(newMessages);
    },
    [joinChat]
  );

  const clearChat = useCallback(() => {
    const chatId = currentChatIdRef.current;
    if (chatId) {
      desiredChatsRef.current.delete(chatId);
    }
    setCurrentChatId(null);
    setMessages([]);
    setTypingUsers([]);
  }, []);

  const handleNewMessage = useCallback((message: Message) => {
    if (!message?.chat_id) return;
    const activeChatId = currentChatIdRef.current;
    if (!activeChatId || activeChatId !== message.chat_id) return;

    setMessages((prev) => {
      const existingIndex = prev.findIndex((m) => m.id === message.id);
      if (existingIndex !== -1) {
        return prev.map((m, index) =>
          index === existingIndex ? { ...m, ...message } : m
        );
      }

      return [...prev, message];
    });
  }, []);

  const handleMessageAck = useCallback((message: Message) => {
    if (!message?.chat_id || !message?.id) return;
    if (currentChatIdRef.current !== message.chat_id) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === message.id ? { ...m, ...message } : m))
    );
  }, []);

  const handleMessageReadLocal = useCallback(
    (chatId: string, messageId: string) => {
      if (!chatId || !messageId) return;
      if (currentChatIdRef.current !== chatId) return;
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, is_read: true } : m))
      );
    },
    []
  );

  const SOCKET_URL = useMemo(() => buildSocketUrl(), []);

  useEffect(() => {
    const liveToken = getLatestToken();

    if (!liveToken) {
      if (socketRef.current) {
        socketRef.current.removeAllListeners();
        socketRef.current.io.removeAllListeners();
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      setIsConnecting(false);
      setActiveUsers([]);
      clearChat();
      desiredChatsRef.current.clear();
      return;
    }

    const socket = io(SOCKET_URL, {
      transports: ["polling", "websocket"],
      extraHeaders: { Authorization: `Bearer ${liveToken}` },
      auth: { token: liveToken },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      forceNew: false,
      upgrade: true,
    });

    socketRef.current = socket;
    setIsConnecting(true);

    socket.on("connect", () => {
      setConnected(true);
      setIsConnecting(false);
      desiredChatsRef.current.forEach((chatId) => {
        if (chatId) {
          socket.emit("join_chat", { chatId });
        }
      });
    });

    socket.on("joined", () => {
      setIsConnecting(false);
    });

    socket.on("disconnect", () => {
      setConnected(false);
      setIsConnecting(true);
    });

    socket.on("connect_error", (error) => {
      applySocketAuth(socket);
      console.error("Socket connection error:", error);
      setIsConnecting(true);
      setConnected(false);
    });

    socket.io.on("reconnect_attempt", () => {
      applySocketAuth(socket);
      setConnected(false);
      setIsConnecting(true);
    });

    socket.io.on("reconnect", () => {
      setConnected(true);
      setIsConnecting(false);
      desiredChatsRef.current.forEach((chatId) => {
        if (chatId) {
          socket.emit("join_chat", { chatId });
        }
      });
    });

    socket.io.on("reconnect_error", () => {
      setConnected(false);
      setIsConnecting(true);
    });

    socket.on("user:online", (data) => {
      setActiveUsers((prev) => {
        const exists = prev.some((user) => user.id === data.userId);
        if (exists) return prev;
        return [...prev, { id: data.userId, email: data.userEmail }];
      });
    });

    socket.on("user:offline", (data) => {
      setActiveUsers((prev) => prev.filter((user) => user.id !== data.userId));
    });

    socket.on("new_message", handleNewMessage);
    socket.on("message:ack", handleMessageAck);

    socket.on("message:typing", (data) => {
      const { chatId, typing, userId, userEmail } = data || {};
      if (!chatId || !userId) return;
      if (currentChatIdRef.current !== chatId) return;
      setTypingUsers((prev) => {
        const alreadyTyping = prev.some((user) => user.id === userId);
        if (typing && !alreadyTyping) {
          return [...prev, { id: userId, email: userEmail }];
        }
        if (!typing && alreadyTyping) {
          return prev.filter((user) => user.id !== userId);
        }
        return prev;
      });
    });

    socket.on("message:read", (data) => {
      const { chatId, messageId } = data || {};
      if (!chatId || !messageId) return;
      handleMessageReadLocal(chatId, messageId);
    });

    socket.on("error", (error) => {
      console.error("Server error:", error);
    });

    return () => {
      socket.removeAllListeners();
      socket.io.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
      setIsConnecting(false);
      setActiveUsers([]);
    };
  }, [SOCKET_URL, applySocketAuth, clearChat, getLatestToken, handleMessageAck, handleMessageReadLocal, handleNewMessage, token]);

  const sendMessage = useCallback(
    async (
      chatId: string,
      content: string,
      type: Message["type"] = "TEXT"
    ): Promise<boolean> => {
      if (!chatId || !content?.trim()) return false;
      const socket = socketRef.current;
      if (!socket) return false;

      const liveToken = applySocketAuth(socket);
      if (!liveToken) {
        return false;
      }

      joinChat(chatId);

      if (!socket.connected || isConnecting) {
        try {
          socket.connect();
        } catch (error) {
          console.warn("Socket reconnection attempt failed", error);
        }
      }

      socket.emit("send_message", { chatId, content, type });
      return true;
    },
    [applySocketAuth, isConnecting, joinChat]
  );

  const sendImage = useCallback(
    async (
      chatId: string,
      imageUris: string[],
      imageData?: string[]
    ): Promise<boolean> => {
      if (!chatId || !imageUris || imageUris.length === 0) return false;

      try {
        const files: File[] = [];

        for (let i = 0; i < imageUris.length; i++) {
          const imageUri = imageUris[i];

          try {
            let blob: Blob;

            if (imageData?.[i]) {
              const base64Data = imageData[i];
              const byteCharacters = atob(base64Data);
              const byteNumbers = new Array(byteCharacters.length);
              for (let j = 0; j < byteCharacters.length; j++) {
                byteNumbers[j] = byteCharacters.charCodeAt(j);
              }
              const byteArray = new Uint8Array(byteNumbers);
              blob = new Blob([byteArray], { type: "image/jpeg" });
            } else {
              const response = await fetch(imageUri);
              blob = await response.blob();
            }

            const file = new File([blob], `image-${i}.jpg`, {
              type: blob.type || "image/jpeg",
            });
            files.push(file);
          } catch (fileSystemError) {
            console.error(`Error converting image ${i} to file:`, fileSystemError);
          }
        }

        if (files.length === 0) {
          throw new Error("Failed to convert any images to files");
        }

        const uploadedMessages = await uploadChatAttachments(chatId, files);

        if (uploadedMessages && uploadedMessages.length > 0) {
          setMessages((prevMessages) => {
            const existingMessageIds = new Set(prevMessages.map((m) => m.id));
            const newMessages = uploadedMessages.filter(
              (msg) => !existingMessageIds.has(msg.id)
            );
            return newMessages.length > 0
              ? [...prevMessages, ...newMessages]
              : prevMessages;
          });

          return true;
        }

        return false;
      } catch (error) {
        console.error("Error sending images:", error);
        return false;
      }
    },
    []
  );

  const setTyping = useCallback((chatId: string, typing: boolean) => {
    if (!chatId) return;
    const socket = socketRef.current;
    if (!socket || !socket.connected) return;
    socket.emit("message:typing", { chatId, typing });
  }, []);

  const markRead = useCallback(
    (chatId: string, messageId: string) => {
      if (!chatId || !messageId) return;
      const socket = socketRef.current;
      if (socket && socket.connected) {
        socket.emit("message:read", { chatId, messageId });
      }
      handleMessageReadLocal(chatId, messageId);
    },
    [handleMessageReadLocal]
  );

  const markAllRead = useCallback((chatId: string) => {
    if (!chatId) return;
    const socket = socketRef.current;
    const existing = messagesRef.current;
    if (socket && socket.connected && currentChatIdRef.current === chatId) {
      existing.forEach((message) => {
        if (!message.is_read) {
          socket.emit("message:read", { chatId, messageId: message.id });
        }
      });
    }
    setMessages((prev) =>
      prev.map((message) =>
        message.is_read ? message : { ...message, is_read: true }
      )
    );
  }, []);

  const getMessages = useCallback(() => messagesRef.current, []);

  const value = useMemo<SupportChatContextValue>(
    () => ({
      connected,
      isConnecting,
      activeUsers,
      currentChatId,
      messages,
      typingUsers,
      setActiveChat,
      setChatMessages,
      clearChat,
      sendMessage,
      sendImage,
      setTyping,
      markRead,
      markAllRead,
      getMessages,
    }),
    [
      activeUsers,
      clearChat,
      connected,
      currentChatId,
      getMessages,
      isConnecting,
      markAllRead,
      markRead,
      messages,
      sendImage,
      sendMessage,
      setActiveChat,
      setChatMessages,
      setTyping,
      typingUsers,
    ]
  );

  return (
    <SupportChatContext.Provider value={value}>
      {children}
    </SupportChatContext.Provider>
  );
};

export const useSupportChat = () => {
  const context = useContext(SupportChatContext);
  if (context === undefined) {
    throw new Error(
      "useSupportChat must be used within a SupportChatProvider"
    );
  }
  return context;
};
