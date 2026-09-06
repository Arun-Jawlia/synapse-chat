import { socket } from "@/socket/socket";
import { store } from "./index";
import {
  addMessage,
  updateEditedMessage,
  updateDeletedMessage,
  updateReaction,
  addTypingUser,
  removeTypingUser,
  setListenersInitialized,
} from "./slices/chatSlice";
import { updateChatLastMessage } from "./slices/chatListSlice";
import { decryptMessage } from "@/lib/e2ee/decrypt";

export const initializeChatSocketListeners = () => {
  const state = store.getState().chat;
  if (state.listenersInitialized) return;

  store.dispatch(setListenersInitialized(true));

  socket.on("message:new", ({ chatId, message }) => {
    const currentChat = store.getState().chat.currentChat;
    if (!currentChat || currentChat._id === chatId) {
        store.dispatch(addMessage(message));
    }
  });

  socket.on(
    "message:edited",
    async ({ messageId, iv, ciphertext, editedAt }) => {
      const { currentChat, sessionKeys } = store.getState().chat;
      const chatId = currentChat?._id;
      const key = chatId ? sessionKeys[chatId] : null;

      if (!key || !ciphertext || !iv) return;
      const decryptedText = await decryptMessage(key, ciphertext, iv);

      store.dispatch(
        updateEditedMessage({
          messageId,
          text: decryptedText,
          iv,
          ciphertext,
          editedAt,
        })
      );
    }
  );

  socket.on("message:deleted", ({ messageId }) => {
    store.dispatch(updateDeletedMessage({ messageId }));
  });

  socket.on("message:reaction", ({ messageId, emoji, userId, action }) => {
    store.dispatch(updateReaction({ messageId, emoji, userId, action }));
  });

  socket.on("typing:start", ({ userId }) => {
    store.dispatch(addTypingUser(userId));
  });

  socket.on("typing:stop", ({ userId }) => {
    store.dispatch(removeTypingUser(userId));
  });
};

export const cleanupChatSocketListeners = () => {
  const state = store.getState().chat;
  if (!state.listenersInitialized) return;

  socket.off("message:new");
  socket.off("message:edited");
  socket.off("message:deleted");
  socket.off("message:reaction");
  socket.off("typing:start");
  socket.off("typing:stop");

  store.dispatch(setListenersInitialized(false));
};

let chatListListenersInitialized = false;

export const initializeChatListSocketListeners = () => {
  if (chatListListenersInitialized) return;
  chatListListenersInitialized = true;

  socket.on("chat:update", ({ chatId, lastMessage, incrementUnread }) => {
    store.dispatch(
      updateChatLastMessage({ chatId, lastMessage, incrementUnread })
    );
  });
};
