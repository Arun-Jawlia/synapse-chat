import { useMemo, useState } from "react";
import { Pin, PinOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./UserAvatar";
import { useAuthStore } from "@/store/auth.store";
import { chatsApi } from "@/api/chats.api";
import { useChatListStore } from "@/store/chatList.store";
import { usePresenceStore } from "@/store/presence.store";
import { toast } from "sonner";

interface ChatSidebarProps {
  chats: any[];
  activeChat: string | null;
  onSelectChat: (id: string) => void;
}

export const ChatSidebar = ({ chats = [], activeChat, onSelectChat }: ChatSidebarProps) => {
  const [search, setSearch] = useState("");
  const user = useAuthStore(s => s.user);
  const { loadChats } = useChatListStore();
  const presence = usePresenceStore(s => s.users) || {};
  console.log("Presence data in ChatSidebar:", presence);

  /* ---------- CHAT META ---------- */
  const getChatMeta = (chat: any) => {
    if (chat.type === "ai") {
      return {
        name: chat.title || "AI Assistant",
        avatar: chat.groupIcon || "",
      };
    }

    if (chat.type === "group") {
      return {
        name: chat.title || "Group",
        avatar: chat.groupIcon || "",
      };
    }

    const other = chat.members?.find((m: any) => m._id !== user?.id);
    const chatStatus = presence?.[String(other?._id)]?.status

    return {
      name: other?.name || "User",
      avatar: other?.avatar?.url || "",
      status: chatStatus || `offline`
    };
  };

  /* ---------- OPTIMIZED LIST ---------- */
  const filteredChats = useMemo(() => {
    return chats
      .map(chat => {
        const meta = getChatMeta(chat);

        return {
          ...chat,
          chatName: meta.name,
          chatAvatar: meta.avatar,
          chatStatus: meta.status,
          isPinned: chat.pinnedBy?.includes(user?.id),
          lastText: chat.lastMessage?.text || "No messages yet",
          lastTime: chat.lastMessage?.createdAt
            ? new Date(chat.lastMessage.createdAt)
              .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : ""
        };
      })
      .filter(c =>
        c.chatName.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) =>
        a.isPinned === b.isPinned ? 0 : a.isPinned ? -1 : 1
      );
  }, [chats, search, user?.id]);

  const togglePin = async (
    chatId: string,
    isPinned: boolean,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();

    try {
      if (isPinned) {
        await chatsApi.unpin(chatId);
      } else {
        await chatsApi.pin(chatId);
      }

      loadChats();
    } catch (err) {
      toast.error("Failed to update pin status. Please try again.");
    }
  };

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">

      {/* HEADER */}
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

      {/* LIST */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filteredChats.map((chat) => (
          <div
            key={chat._id}
            onClick={() => onSelectChat(chat._id)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-muted/50 group",
              activeChat === chat._id && "bg-accent"
            )}
          >
            <UserAvatar
              src={chat.chatAvatar}
              name={chat.chatName}
              status={
                chat.chatStatus
              }
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-foreground truncate">
                  {chat.chatName}
                </span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {chat.lastTime}
                </span>
              </div>

              <div className="flex items-center justify-between mt-0.5">
                <p className="text-xs text-muted-foreground truncate">
                  {chat.lastText}
                </p>

                {/* {chat.unreadCount > 0 && (
                  <span className="bg-primary text-primary-foreground text-[10px] font-bold h-5 min-w-[20px] flex items-center justify-center rounded-full px-1.5">
                    {chat.unreadCount}
                  </span>
                )} */}
                <button
                  onClick={(e) => togglePin(chat._id, chat.isPinned, e)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                >
                  {chat.isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>
    </div >
  );
};