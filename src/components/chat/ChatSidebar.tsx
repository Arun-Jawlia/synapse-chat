import { useState } from "react";
import { Pin, PinOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Chat } from "@/data/mockData";
import { UserAvatar } from "./UserAvatar";

interface ChatSidebarProps {
  chats: Chat[];
  activeChat: string | null;
  onSelectChat: (id: string) => void;
}

export const ChatSidebar = ({ chats, activeChat, onSelectChat }: ChatSidebarProps) => {
  const [chatList, setChatList] = useState(chats);
  const [search, setSearch] = useState("");

  const togglePin = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setChatList(prev =>
      prev.map(c => c.id === chatId ? { ...c, isPinned: !c.isPinned } : c)
    );
  };

  const filtered = chatList
    .filter(c => c.user.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (a.isPinned === b.isPinned ? 0 : a.isPinned ? -1 : 1));

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-bold text-foreground mb-3">Messages</h2>
        <input
          type="text"
          placeholder="Search chats..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-9 px-3 rounded-lg bg-muted text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filtered.map((chat) => (
          <div
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-muted/50 group",
              activeChat === chat.id && "bg-accent"
            )}
          >
            <UserAvatar src={chat.user.avatar} name={chat.user.name} status={chat.user.status} size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-foreground truncate">{chat.user.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">{chat.lastMessageTime}</span>
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <p className="text-xs text-muted-foreground truncate">{chat.lastMessage}</p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {chat.unreadCount > 0 && (
                    <span className="bg-primary text-primary-foreground text-[10px] font-bold h-5 min-w-[20px] flex items-center justify-center rounded-full px-1.5">
                      {chat.unreadCount}
                    </span>
                  )}
                  <button
                    onClick={(e) => togglePin(chat.id, e)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                  >
                    {chat.isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
