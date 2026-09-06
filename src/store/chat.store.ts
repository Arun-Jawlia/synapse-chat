import { create } from "zustand";
import { socket } from "@/socket/socket";
import { chatsApi } from "../api/chats.api";
import { messagesApi } from "../api/message.api";
import { aiApi } from "../api/ai.api";
import { encryptMessage } from "@/lib/e2ee/encrypt";
import { decryptMessage } from "@/lib/e2ee/decrypt";

type Message = any;

type ChatState = {
  currentChat: any | null;
  messages: Message[];
  typingUsers: string[];
  loading: boolean;
  error: string | null;
  listenersInitialized: boolean;
  sessionKeys: Record<string, CryptoKey>;
  setSessionKey: (chatId: string, key: CryptoKey) => void;

  /* Core */
  setCurrentChat: (chat: any | null) => void;
  clearChatState: () => void;
  loadMessages: (chatId: string) => Promise<void>;
  sendMessage: (text: string, replyTo?: string | null) => void;
  markAsRead: (chatId: string) => void;

  /* Message Actions */
  editMessage: (messageId: string, text: string) => void;
  deleteForEveryone: (messageId: string) => void;
  deleteForMe: (messageId: string) => Promise<void>;
  reactToMessage: (messageId: string, emoji: string) => void;
  starMessage: (messageId: string) => Promise<void>;
  unstarMessage: (messageId: string) => Promise<void>;
  sendAiMessage: (text: string) => Promise<void>;

  /* Reply */
  replyTo: Message | null;
  setReplyTo: (msg: Message | null) => void;

  /* Socket */
  initializeSocketListeners: () => void;
  cleanupListeners: () => void;
};

export const useChatStore = create<ChatState>((set, get) => ({
  currentChat: null,
  messages: [],
  typingUsers: [],
  loading: false,
  error: null,
  replyTo: null,
  listenersInitialized: false,

  /* ---------------- SET CURRENT CHAT ---------------- */
  setCurrentChat: (chat) => {
    set({ currentChat: chat, messages: [] });
  },
  clearChatState: () => {
    set({
      messages: [],
      typingUsers: [],
    });
  },
  sessionKeys: {} as Record<string, CryptoKey>,
  setSessionKey: (chatId: string, key: CryptoKey) =>
    set((state) => ({
      sessionKeys: {
        ...state.sessionKeys,
        [chatId]: key,
      },
    })),

  /* ---------------- LOAD MESSAGES ---------------- */
  loadMessages: async (chatId) => {
    try {
      set({ loading: true });
      const data = await chatsApi.messages(chatId);
      set({ messages: data.messages, loading: false });
    } catch (err) {
      set({ error: "Failed to load messages", loading: false });
    }
  },

  /* ---------------- SEND MESSAGE ---------------- */
  sendMessage: async (text, replyTo) => {
    const { currentChat, sessionKeys } = get();
    const chatId = currentChat?._id;
    const key = chatId ? sessionKeys[chatId] : null;
    if (!currentChat || !text.trim() || !key) return;

    const encrypted = await encryptMessage(key, text.trim());
    const result = await socket.timeout(10000).emitWithAck("message:send", {
      chatId: currentChat._id,
      text: null,
      iv: encrypted.iv,
      replyTo: replyTo || null,
      ciphertext: encrypted.ciphertext,
    });

    if (!result?.ok) {
      throw new Error(result?.error || "Failed to send message");
    }

    set({
      replyTo: null,
    });
  },

  sendAiMessage: async (text) => {
    const { currentChat } = get();
    if (!currentChat || currentChat.type !== "ai") return;
    await aiApi.send(text);

    // set((state) => ({
    //   messages: state.messages.filter((m) => m._id !== messageId),
    // }));
  },

  /* ---------------- MARK AS READ ---------------- */
  markAsRead: (chatId) => {
    socket.emit("message:read", { chatId });
  },

  // /* ---------------- EDIT MESSAGE ---------------- */
  // editMessage: (messageId, text) => {
  //   socket.emit("message:edit", { messageId, text });
  // },
  /* ---------------- EDIT MESSAGE ---------------- */
  editMessage: async (messageId, text) => {
    const { currentChat, sessionKeys } = get();
    const chatId = currentChat?._id;
    const key = chatId ? sessionKeys[chatId] : null;

    if (!chatId || !text.trim() || !key) return;

    const encrypted = await encryptMessage(key, text.trim());

    socket.emit("message:edit", {
      messageId,
      chatId,
      iv: encrypted.iv,
      ciphertext: encrypted.ciphertext,
    });
  },

  /* ---------------- DELETE FOR EVERYONE ---------------- */
  deleteForEveryone: async (messageId) => {
    await messagesApi.deleteForEveryone(messageId);

    // set((state) => ({
    //   messages: state.messages.filter((m) => m._id !== messageId),
    // }));
  },

  /* ---------------- DELETE FOR ME ---------------- */
  deleteForMe: async (messageId) => {
    await messagesApi.deleteForMe(messageId);

    set((state) => ({
      messages: state.messages.filter(
        (m) => String(m._id) !== String(messageId),
      ),
    }));
  },

  /* ---------------- REACT ---------------- */
  reactToMessage: (messageId, emoji) => {
    socket.emit("message:react", { messageId, emoji });
  },

  /* ---------------- STAR ---------------- */
  starMessage: async (messageId) => {
    await messagesApi.star(messageId);
  },

  unstarMessage: async (messageId) => {
    await messagesApi.unstar(messageId);
  },

  /* ---------------- REPLY ---------------- */
  setReplyTo: (msg) => {
    set({ replyTo: msg });
  },

  /* ---------------- SOCKET LISTENERS ---------------- */
  initializeSocketListeners: () => {
    const { listenersInitialized } = get();
    if (listenersInitialized) return;

    // 🔥 FIX: mark initialized FIRST
    set({ listenersInitialized: true });

    socket.on("message:new", ({ chatId, message }) => {
      const { currentChat } = get();
      if (!currentChat || currentChat._id === chatId)
        set((state) => ({
          messages: [...state.messages, message],
        }));
    });

    // socket.on("message:edited", ({ messageId, text, editedAt }) => {
    //   set((state) => ({
    //     messages: state.messages.map((m) =>
    //       m._id === messageId ? { ...m, text, isEdited: true, editedAt } : m,
    //     ),
    //   }));
    // });

    socket.on(
      "message:edited",
      async ({ messageId, iv, ciphertext, editedAt }) => {
        const { currentChat, sessionKeys } = get();
        const chatId = currentChat?._id;
        const key = chatId ? sessionKeys[chatId] : null;

        if (!key || !ciphertext || !iv) return;
        const decryptedText = await decryptMessage(key, ciphertext, iv);

        set((state) => ({
          messages: state.messages.map((m) =>
            m._id === messageId
              ? {
                  ...m,
                  text: decryptedText,
                  iv,
                  ciphertext,
                  isEdited: true,
                  editedAt,
                }
              : m,
          ),
        }));
      },
    );

    socket.on("message:deleted", ({ messageId }) => {
      set((state) => ({
        messages: state.messages.map((m) =>
          m._id === messageId
            ? {
                ...m,
                isDeletedForEveryone: true,
                text: "This message was deleted",
                mediaUrl: undefined,
                mediaMeta: undefined,
                type: "text", // 🔑 important
                reactions: {},
              }
            : m,
        ),
      }));
    });

    socket.on("message:reaction", ({ messageId, emoji, userId, action }) => {
      set((state) => ({
        messages: state.messages.map((m) => {
          if (m._id !== messageId) return m;

          const reactions = { ...(m.reactions || {}) };
          const users = new Set(reactions[emoji] || []);

          action === "added" ? users.add(userId) : users.delete(userId);
          reactions[emoji] = Array.from(users);

          return { ...m, reactions };
        }),
      }));
    });

    socket.on("typing:start", ({ userId }) => {
      set((state) => ({
        typingUsers: state.typingUsers.includes(userId)
          ? state.typingUsers
          : [...state.typingUsers, userId],
      }));
    });

    socket.on("typing:stop", ({ userId }) => {
      set((state) => ({
        typingUsers: state.typingUsers.filter((id) => id !== userId),
      }));
    });
  },

  cleanupListeners: () => {
    const { listenersInitialized } = get();
    if (!listenersInitialized) return;

    socket.off("message:new");
    socket.off("message:edited");
    socket.off("message:deleted");
    socket.off("message:reaction");
    socket.off("typing:start");
    socket.off("typing:stop");

    // 🔥 reset flag
    set({ listenersInitialized: false });
  },
}));
