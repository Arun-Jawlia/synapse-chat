import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { mockChats, mockMessages } from "@/data/mockData";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { MessageInput } from "@/components/chat/MessageInput";
import { AppLayout } from "@/components/layout/AppLayout";

const ChatPage = () => {
  const [activeChat, setActiveChat] = useState<string | null>("c1");
  const currentChat = mockChats.find(c => c.id === activeChat);

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-56px)] overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 shrink-0 hidden md:block">
          <ChatSidebar chats={mockChats} activeChat={activeChat} onSelectChat={setActiveChat} />
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-background">
          {currentChat ? (
            <>
              <ChatHeader user={currentChat.user} />
              <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3 space-y-0.5">
                {mockMessages.map(msg => (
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
