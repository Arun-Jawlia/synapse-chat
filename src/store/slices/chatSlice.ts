import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { chatsApi } from "../../api/chats.api";
import { messagesApi } from "../../api/message.api";
import { aiApi } from "../../api/ai.api";
import { socket } from "@/socket/socket";
import { encryptMessage } from "@/lib/e2ee/encrypt";
import { decryptMessage } from "@/lib/e2ee/decrypt";
import { RootState } from "../index";

type Message = any;

export type ChatState = {
  currentChat: any | null;
  messages: Message[];
  typingUsers: string[];
  loading: boolean;
  error: string | null;
  replyTo: Message | null;
  listenersInitialized: boolean;
  sessionKeys: Record<string, CryptoKey>;
};

const initialState: ChatState = {
  currentChat: null,
  messages: [],
  typingUsers: [],
  loading: false,
  error: null,
  replyTo: null,
  listenersInitialized: false,
  sessionKeys: {},
};

export const fetchMessages = createAsyncThunk(
  "chat/fetchMessages",
  async (chatId: string, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const data = await chatsApi.messages(chatId);
      dispatch(setMessages(data.messages));
    } catch (err) {
      dispatch(setError("Failed to load messages"));
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const sendMessageAction = createAsyncThunk(
  "chat/sendMessage",
  async (
    { text, replyTo }: { text: string; replyTo?: string | null },
    { getState, dispatch }
  ) => {

    console.log("Trigerring")
    const state = (getState() as RootState).chat;
    const { currentChat, sessionKeys } = state;
    const chatId = currentChat?._id;
    const key = chatId ? sessionKeys[chatId] : null;

    if (!currentChat || !text.trim()) return;

    if (key) {
      const encrypted = await encryptMessage(key, text.trim());
      socket.emit("message:send", {
        chatId: currentChat._id,
        text: text.trim(),
        iv: encrypted.iv,
        replyTo: replyTo || null,
        ciphertext: encrypted.ciphertext,
      });
    } else {
      socket.emit("message:send", {
        chatId: currentChat._id,
        text: text.trim(),
        ciphertext: text.trim(),
        replyTo: replyTo || null,
      });
    }

    dispatch(setReplyTo(null));
  }
);

export const sendAiMessageAction = createAsyncThunk(
  "chat/sendAiMessage",
  async (text: string, { getState }) => {
    const state = (getState() as RootState).chat;
    const { currentChat } = state;
    if (!currentChat || currentChat.type !== "ai") return;
    await aiApi.send(text);
  }
);

export const editMessageAction = createAsyncThunk(
  "chat/editMessage",
  async (
    { messageId, text }: { messageId: string; text: string },
    { getState }
  ) => {
    const state = (getState() as RootState).chat;
    const { currentChat, sessionKeys } = state;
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
  }
);

export const deleteForEveryoneAction = createAsyncThunk(
  "chat/deleteForEveryone",
  async (messageId: string) => {
    await messagesApi.deleteForEveryone(messageId);
  }
);

export const deleteForMeAction = createAsyncThunk(
  "chat/deleteForMe",
  async (messageId: string, { dispatch }) => {
    await messagesApi.deleteForMe(messageId);
    dispatch(removeMessageForMe(messageId));
  }
);

export const reactToMessageAction = createAsyncThunk(
  "chat/reactToMessage",
  async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
    socket.emit("message:react", { messageId, emoji });
  }
);

export const starMessageAction = createAsyncThunk(
  "chat/starMessage",
  async (messageId: string) => {
    await messagesApi.star(messageId);
  }
);

export const unstarMessageAction = createAsyncThunk(
  "chat/unstarMessage",
  async (messageId: string) => {
    await messagesApi.unstar(messageId);
  }
);

export const markAsReadAction = createAsyncThunk(
  "chat/markAsRead",
  async (chatId: string) => {
    socket.emit("message:read", { chatId });
  }
);

export const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setCurrentChat: (state, action: PayloadAction<any>) => {
      state.currentChat = action.payload;
      state.messages = [];
    },
    clearChatState: (state) => {
      state.messages = [];
      state.typingUsers = [];
    },
    setSessionKey: (
      state,
      action: PayloadAction<{ chatId: string; key: CryptoKey }>
    ) => {
      state.sessionKeys[action.payload.chatId] = action.payload.key;
    },
    setMessages: (state, action: PayloadAction<Message[]>) => {
      state.messages = action.payload;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
    },
    updateEditedMessage: (
      state,
      action: PayloadAction<{
        messageId: string;
        text?: string;
        iv?: string;
        ciphertext?: string;
        editedAt?: any;
      }>
    ) => {
      const { messageId, text, iv, ciphertext, editedAt } = action.payload;
      state.messages = state.messages.map((m) =>
        m._id === messageId
          ? {
              ...m,
              ...(text !== undefined ? { text } : {}),
              ...(iv !== undefined ? { iv } : {}),
              ...(ciphertext !== undefined ? { ciphertext } : {}),
              isEdited: true,
              editedAt,
            }
          : m
      );
    },
    updateDeletedMessage: (
      state,
      action: PayloadAction<{ messageId: string }>
    ) => {
      state.messages = state.messages.map((m) =>
        m._id === action.payload.messageId
          ? {
              ...m,
              isDeletedForEveryone: true,
              text: "This message was deleted",
              mediaUrl: undefined,
              mediaMeta: undefined,
              type: "text",
              reactions: {},
            }
          : m
      );
    },
    updateReaction: (
      state,
      action: PayloadAction<{
        messageId: string;
        emoji: string;
        userId: string;
        action: "added" | "removed";
      }>
    ) => {
      const { messageId, emoji, userId, action: reactionAction } = action.payload;
      state.messages = state.messages.map((m) => {
        if (m._id !== messageId) return m;

        const reactions = { ...(m.reactions || {}) };
        const users = new Set(reactions[emoji] || []);

        reactionAction === "added" ? users.add(userId) : users.delete(userId);
        reactions[emoji] = Array.from(users);

        return { ...m, reactions };
      });
    },
    addTypingUser: (state, action: PayloadAction<string>) => {
      if (!state.typingUsers.includes(action.payload)) {
        state.typingUsers.push(action.payload);
      }
    },
    removeTypingUser: (state, action: PayloadAction<string>) => {
      state.typingUsers = state.typingUsers.filter((id) => id !== action.payload);
    },
    setReplyTo: (state, action: PayloadAction<Message | null>) => {
      state.replyTo = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setListenersInitialized: (state, action: PayloadAction<boolean>) => {
      state.listenersInitialized = action.payload;
    },
    removeMessageForMe: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter(
        (m) => String(m._id) !== String(action.payload)
      );
    },
  },
});

export const {
  setCurrentChat,
  clearChatState,
  setSessionKey,
  setMessages,
  addMessage,
  updateEditedMessage,
  updateDeletedMessage,
  updateReaction,
  addTypingUser,
  removeTypingUser,
  setReplyTo,
  setLoading,
  setError,
  setListenersInitialized,
  removeMessageForMe,
} = chatSlice.actions;

export default chatSlice.reducer;
