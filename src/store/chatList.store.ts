import { create } from "zustand";
import { socket } from "../socket/socket";
import { chatsApi } from "../api/chats.api";

type Chat = any;

type ChatListState = {
  chats: Chat[];
  loading: boolean;

  loadChats: () => Promise<void>;
  markChatRead: (chatId: string) => void;
  initializeSocketListeners: () => void;
};

export const useChatListStore = create<ChatListState>((set, get) => ({
  chats: [],
  loading: false,

  loadChats: async () => {
    set({ loading: true });
    const data = await chatsApi.list();
    set({ chats: data.chats, loading: false });
  },

  markChatRead: (chatId) =>
    set((state) => ({
      chats: state.chats.map((c) =>
        c._id === chatId ? { ...c, unreadCount: 0 } : c
      ),
    })),

  initializeSocketListeners: () => {
    socket.on("chat:update", ({ chatId, lastMessage, incrementUnread }) => {
      set((state) => ({
        chats: state.chats.map((c) => {
          if (c._id !== chatId) return c;
          console.log(c)
          return {
            ...c,
            lastMessage,
            unreadCount: incrementUnread
              ? (c.unreadCount || 0) + 1
              : c.unreadCount,
          };
        }),
      }));
    });
  },
}));