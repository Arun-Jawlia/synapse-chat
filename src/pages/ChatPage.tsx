import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { mockMessages } from "@/data/mockData";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { MessageInput } from "@/components/chat/MessageInput";
import { AppLayout } from "@/components/layout/AppLayout";
import { useChatListStore } from "@/store/chatList.store";
import { useChatStore } from "@/store/chat.store";
import { useNavigate, useSearchParams } from "react-router-dom";
import { socket } from "@/socket/socket";

const ChatPage = () => {
  const { chats, loadChats } = useChatListStore();
  const { messages, loadMessages, setCurrentChat } =
    useChatStore();
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const currentChat = chats.find(c => c._id === activeChat);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const prevChatIdRef = useRef<string | null>(null);

  useEffect(() => {
    loadChats();
  }, [])

  const handleSelectChat = (chatId: string) => {
    if (chatId === activeChat) return;
    setActiveChat(chatId);
  };

  useEffect(() => {
    const open = params.get("open");
    if (open && chats.length) {
      handleSelectChat(open);
      navigate("/chat", { replace: true });
    }
  }, [params, chats]);

  useEffect(() => {
    if (!currentChat?._id) return;

    const chatId = currentChat._id;
    if (prevChatIdRef.current === chatId) return;

    if (prevChatIdRef.current) {
      socket.emit("chat:leave", { chatId: prevChatIdRef.current });
    }

    prevChatIdRef.current = chatId;

    // set store ONCE
    setCurrentChat(currentChat);

    // join socket
    socket.emit("chat:join", { chatId });

    // load messages ONCE
    loadMessages(chatId);

    // mark read
    useChatListStore.getState().markChatRead(chatId);

  }, [currentChat?._id]);   // 👈 important change

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-56px)] overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 shrink-0 hidden md:block">
          <ChatSidebar chats={chats} activeChat={activeChat} onSelectChat={handleSelectChat} />
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-background">
          {currentChat ? (
            <>
              <ChatHeader chat={currentChat} />
              <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3 space-y-0.5">
                {messages.map(msg => (
                  <ChatMessage key={msg.id} message={msg} />
                ))}
              </div>
              <MessageInput />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center">
              <div>
                <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-primary/10 mb-4">
                  <MessageCircle className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Select a chat</h3>
                <p className="text-sm text-muted-foreground mt-1">Choose a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default ChatPage;
