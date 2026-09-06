
import { useChatStore } from "@/store/chat.store";
import { MessageItem } from "./MessageItem";
import { useEffect, useRef, useState } from "react";
import { useChatListStore } from "@/store/chatList.store";
import TypingIndicator from "./TypingIndicator";
import { decryptMessage } from "@/lib/e2ee/decrypt";


export const ChatMessage = () => {
  const { typingUsers, currentChat, loading } = useChatStore();
  const messages = useChatStore(s => s.messages)
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const SCROLL_THRESHOLD = 120;
  const { sessionKeys } = useChatStore();
  const [decryptedMessages, setDecryptedMessages] = useState<any[]>([]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const distanceFromBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight;

      shouldAutoScrollRef.current =
        distanceFromBottom < SCROLL_THRESHOLD;
    };

    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, typingUsers.length]);

  useEffect(() => {
    shouldAutoScrollRef.current = true;

    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "auto" });
    }, 50);
  }, [currentChat?._id]);

  useEffect(() => {
    if (!currentChat || messages.length === 0) return;

    if (shouldAutoScrollRef.current) {
      useChatListStore.getState().markChatRead(currentChat._id);
    }
  }, [messages.length, currentChat]);

  useEffect(() => {
    const decryptAll = async () => {
      if (!currentChat) {
        console.log("❌ No current chat");
        return;
      }

      const chatId = currentChat._id;
      const key = sessionKeys[chatId];

      console.log("🔐 DECRYPT DEBUG", {
        chatId,
        hasKey: !!key,
        keyType: key?.type,
        algorithm: key?.algorithm,
        messageCount: messages.length,
      });

      if (!key) {
        console.log("❌ No session key for chat:", chatId);
        return;
      }
      const decrypted = await Promise.all(
        messages.map(async (msg) => {
          if (!msg.ciphertext || !msg.iv) {
            console.log("⚠️ Message missing ciphertext/iv:", msg._id);
            return msg;
          }

          try {
            const text = await decryptMessage(
              key,
              msg.ciphertext,
              msg.iv
            );
            console.log("✅ Decrypted:", msg._id);

            return {
              ...msg,
              text
            };
          } catch (error) {

            console.error(
              "❌ Decryption failed:",
              msg._id,
              error
            );
            return {
              ...msg,
              text: "🔒 Unable to decrypt"
            };
          }
        })
      );

      console.log(decrypted)

      setDecryptedMessages(decrypted);
    };

    decryptAll();
  }, [messages, currentChat?._id, sessionKeys]);

  if (loading) {
    return <div>Message are loading... Please wait </div>
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3 pb-7 space-y-0.5">
      {(currentChat && sessionKeys[currentChat?._id]
        ? decryptedMessages
        : messages
      ).map((message) => (
        <MessageItem key={message._id} message={message} />
      ))}
      {/* {decryptedMessages.length > 0 && decryptedMessages.map((message) => (
        <MessageItem key={message._id} message={message} />
      ))} */}

      {typingUsers.length > 0 && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>)
};
