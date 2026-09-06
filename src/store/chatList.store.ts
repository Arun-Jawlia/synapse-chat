import { store, useAppDispatch, useAppSelector } from "./index";
import {
  fetchChats,
  markChatRead as markChatReadAction,
} from "./slices/chatListSlice";
import { initializeChatListSocketListeners } from "./socketListeners";

type Chat = any;

export type ChatListState = {
  chats: Chat[];
  loading: boolean;
  loadChats: () => Promise<void>;
  markChatRead: (chatId: string) => void;
  initializeSocketListeners: () => void;
};

export function useChatListStore(): ChatListState;
export function useChatListStore<T>(selector?: (state: ChatListState) => T): T;
export function useChatListStore<T>(selector?: (state: ChatListState) => T): any {
  const dispatch = useAppDispatch();
  const chatListState = useAppSelector((state) => state.chatList);

  const methods: ChatListState = {
    ...chatListState,
    loadChats: async () => {
      await dispatch(fetchChats()).unwrap();
    },
    markChatRead: (chatId: string) => {
      dispatch(markChatReadAction(chatId));
    },
    initializeSocketListeners: () => {
      initializeChatListSocketListeners();
    },
  };

  if (selector) {
    return selector(methods);
  }

  return methods;
}

useChatListStore.getState = () => {
  const chatListState = store.getState().chatList;
  return {
    ...chatListState,
    loadChats: async () => {
      await store.dispatch(fetchChats()).unwrap();
    },
    markChatRead: (chatId: string) => {
      store.dispatch(markChatReadAction(chatId));
    },
    initializeSocketListeners: () => {
      initializeChatListSocketListeners();
    },
  };
};
