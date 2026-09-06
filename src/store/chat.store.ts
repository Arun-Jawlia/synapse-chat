import { store, useAppDispatch, useAppSelector } from "./index";
import {
  setCurrentChat as setCurrentChatAction,
  clearChatState as clearChatStateAction,
  setSessionKey as setSessionKeyAction,
  fetchMessages,
  sendMessageAction,
  sendAiMessageAction,
  editMessageAction,
  deleteForEveryoneAction,
  deleteForMeAction,
  reactToMessageAction,
  starMessageAction,
  unstarMessageAction,
  markAsReadAction,
  setReplyTo as setReplyToAction,
} from "./slices/chatSlice";
import {
  initializeChatSocketListeners,
  cleanupChatSocketListeners,
} from "./socketListeners";

type Message = any;

export type ChatState = {
  currentChat: any | null;
  messages: Message[];
  typingUsers: string[];
  loading: boolean;
  error: string | null;
  listenersInitialized: boolean;
  sessionKeys: Record<string, CryptoKey>;
  replyTo: Message | null;

  setSessionKey: (chatId: string, key: CryptoKey) => void;
  setCurrentChat: (chat: any | null) => void;
  clearChatState: () => void;
  loadMessages: (chatId: string) => Promise<void>;
  sendMessage: (text: string, replyTo?: string | null) => void;
  markAsRead: (chatId: string) => void;
  editMessage: (messageId: string, text: string) => void;
  deleteForEveryone: (messageId: string) => void;
  deleteForMe: (messageId: string) => Promise<void>;
  reactToMessage: (messageId: string, emoji: string) => void;
  starMessage: (messageId: string) => Promise<void>;
  unstarMessage: (messageId: string) => Promise<void>;
  sendAiMessage: (text: string) => Promise<void>;
  setReplyTo: (msg: Message | null) => void;

  initializeSocketListeners: () => void;
  cleanupListeners: () => void;
};

export function useChatStore(): ChatState;
export function useChatStore<T>(selector?: (state: ChatState) => T): T;
export function useChatStore<T>(selector?: (state: ChatState) => T): any {
  const dispatch = useAppDispatch();
  const chatState = useAppSelector((state) => state.chat);

  const methods: ChatState = {
    ...chatState,
    setSessionKey: (chatId: string, key: CryptoKey) =>
      dispatch(setSessionKeyAction({ chatId, key })),
    setCurrentChat: (chat: any | null) => dispatch(setCurrentChatAction(chat)),
    clearChatState: () => dispatch(clearChatStateAction()),
    loadMessages: async (chatId: string) => {
      await dispatch(fetchMessages(chatId)).unwrap();
    },
    sendMessage: (text: string, replyTo?: string | null) => {
      dispatch(sendMessageAction({ text, replyTo }));
    },
    markAsRead: (chatId: string) => {
      dispatch(markAsReadAction(chatId));
    },
    editMessage: (messageId: string, text: string) => {
      dispatch(editMessageAction({ messageId, text }));
    },
    deleteForEveryone: (messageId: string) => {
      dispatch(deleteForEveryoneAction(messageId));
    },
    deleteForMe: async (messageId: string) => {
      await dispatch(deleteForMeAction(messageId)).unwrap();
    },
    reactToMessage: (messageId: string, emoji: string) => {
      dispatch(reactToMessageAction({ messageId, emoji }));
    },
    starMessage: async (messageId: string) => {
      await dispatch(starMessageAction(messageId)).unwrap();
    },
    unstarMessage: async (messageId: string) => {
      await dispatch(unstarMessageAction(messageId)).unwrap();
    },
    sendAiMessage: async (text: string) => {
      await dispatch(sendAiMessageAction(text)).unwrap();
    },
    setReplyTo: (msg: Message | null) => dispatch(setReplyToAction(msg)),

    initializeSocketListeners: () => {
      initializeChatSocketListeners();
    },
    cleanupListeners: () => {
      cleanupChatSocketListeners();
    },
  };

  if (selector) {
    return selector(methods);
  }

  return methods;
}

useChatStore.getState = () => {
  const chatState = store.getState().chat;
  return {
    ...chatState,
    setSessionKey: (chatId: string, key: CryptoKey) =>
      store.dispatch(setSessionKeyAction({ chatId, key })),
    setCurrentChat: (chat: any | null) => store.dispatch(setCurrentChatAction(chat)),
    clearChatState: () => store.dispatch(clearChatStateAction()),
    loadMessages: async (chatId: string) => {
      await store.dispatch(fetchMessages(chatId)).unwrap();
    },
    sendMessage: (text: string, replyTo?: string | null) => {
      store.dispatch(sendMessageAction({ text, replyTo }));
    },
    markAsRead: (chatId: string) => {
      store.dispatch(markAsReadAction(chatId));
    },
    editMessage: (messageId: string, text: string) => {
      store.dispatch(editMessageAction({ messageId, text }));
    },
    deleteForEveryone: (messageId: string) => {
      store.dispatch(deleteForEveryoneAction(messageId));
    },
    deleteForMe: async (messageId: string) => {
      await store.dispatch(deleteForMeAction(messageId)).unwrap();
    },
    reactToMessage: (messageId: string, emoji: string) => {
      store.dispatch(reactToMessageAction({ messageId, emoji }));
    },
    starMessage: async (messageId: string) => {
      await store.dispatch(starMessageAction(messageId)).unwrap();
    },
    unstarMessage: async (messageId: string) => {
      await store.dispatch(unstarMessageAction(messageId)).unwrap();
    },
    sendAiMessage: async (text: string) => {
      await store.dispatch(sendAiMessageAction(text)).unwrap();
    },
    setReplyTo: (msg: Message | null) => store.dispatch(setReplyToAction(msg)),

    initializeSocketListeners: () => {
      initializeChatSocketListeners();
    },
    cleanupListeners: () => {
      cleanupChatSocketListeners();
    },
  };
};
