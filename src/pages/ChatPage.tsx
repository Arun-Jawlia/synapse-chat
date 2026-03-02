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
import { UserInfoModal } from "@/components/chat/UserInfoModal";
import { ForwardModal } from "@/components/chat/ForwardModal";
import { useAuthStore } from "@/store/auth.store";
import { GroupInfoModal } from "@/components/chat/GroupInfoModal";
import { deriveSessionKey } from "@/lib/e2ee/session";
import { loadPrivateKey } from "@/lib/e2ee/keyStorage";
import { importPublicKey } from "@/lib/e2ee/identity";

const ChatPage = () => {
  const { chats, loadChats } = useChatListStore();
  const { messages, loadMessages, setCurrentChat } =
    useChatStore();
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const currentChat = chats.find(c => c._id === activeChat);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const prevChatIdRef = useRef<string | null>(null);
  const [showUserInfo, setShowUserInfo] = useState(false);
  const [forwardMsg, setForwardMsg] = useState<any | null>(null);
  const [replyTo, setReplyTo] = useState<any | null>(null);
  const { user } = useAuthStore();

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

  }, [currentChat?._id]);  // 👈 important change

  useEffect(() => {
    const setupSessionKey = async () => {
      if (!currentChat) return;
      if (currentChat.type !== "private") return;

      const myPrivateKey = await loadPrivateKey();
      if (!myPrivateKey) return;

      const otherUser = currentChat.members.find(
        (m: any) => String(m._id) !== String(user?.id)
      );

      if (!otherUser?.publicKey) return;

      const theirPublicKey = await importPublicKey(otherUser.publicKey);

      const sessionKey = await deriveSessionKey(
        myPrivateKey,
        theirPublicKey,
      )

      useChatStore.getState().setSessionKey(currentChat._id, sessionKey);
    };

    setupSessionKey();
  }, [currentChat?._id]);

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
              <ChatHeader chat={currentChat} onViewProfile={() => setShowUserInfo(true)} />
              <ChatMessage />
              <MessageInput />
              {currentChat.type === 'private' && (
                <UserInfoModal
                  user={currentChat.members.find((m: any) => String(m._id) !== String(useAuthStore.getState().user?.id))}
                  open={showUserInfo}
                  onClose={() => setShowUserInfo(false)}
                />
              )}

              {
                currentChat.type === 'group' && (
                  <GroupInfoModal
                    open={showUserInfo}
                    // groupName={currentChat.name}
                    onClose={() => setShowUserInfo(false)}
                    // members={currentChat.members}
                    chat={currentChat}
                  />
                )
              }
              <ForwardModal
                open={!!forwardMsg}
                onClose={() => setForwardMsg(null)}
                messageText={forwardMsg?.text}
              />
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
