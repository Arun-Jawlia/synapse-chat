import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { chatsApi } from "../../api/chats.api";

type Chat = any;

export type ChatListState = {
  chats: Chat[];
  loading: boolean;
};

const initialState: ChatListState = {
  chats: [],
  loading: false,
};

export const fetchChats = createAsyncThunk(
  "chatList/fetchChats",
  async (_, { dispatch }) => {
    dispatch(setLoading(true));
    try {
      const data = await chatsApi.list();
      dispatch(setChats(data.chats));
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const chatListSlice = createSlice({
  name: "chatList",
  initialState,
  reducers: {
    setChats: (state, action: PayloadAction<Chat[]>) => {
      state.chats = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    markChatRead: (state, action: PayloadAction<string>) => {
      const chatId = action.payload;
      state.chats = state.chats.map((c) =>
        c._id === chatId ? { ...c, unreadCount: 0 } : c
      );
    },
    updateChatLastMessage: (
      state,
      action: PayloadAction<{
        chatId: string;
        lastMessage: any;
        incrementUnread?: boolean;
      }>
    ) => {
      const { chatId, lastMessage, incrementUnread } = action.payload;
      state.chats = state.chats.map((c) => {
        if (c._id !== chatId) return c;
        return {
          ...c,
          lastMessage,
          unreadCount: incrementUnread
            ? (c.unreadCount || 0) + 1
            : c.unreadCount,
        };
      });
    },
  },
});

export const { setChats, setLoading, markChatRead, updateChatLastMessage } =
  chatListSlice.actions;

export default chatListSlice.reducer;
