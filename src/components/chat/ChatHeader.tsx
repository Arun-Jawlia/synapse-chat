import { MoreVertical, Phone, Video } from "lucide-react";
import { UserAvatar } from "./UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/store/auth.store";
import { usePresenceStore } from "@/store/presence.store";
import { useMemo, useState } from "react";

interface ChatHeaderProps {
  chat: any;
  onViewProfile?: () => void;
}

export const ChatHeader = ({ chat, onViewProfile }: ChatHeaderProps) => {
  const me = useAuthStore((s) => s.user);
  const presence = usePresenceStore(s => s.users) || {};

  const isPrivate = chat.type === "private";
  const isAiChat = chat.type === "ai";

  const { title, isOnline, lastSeen } = useMemo(() => {
    if (chat.type === "group") {
      return { title: chat.title || "Group", isOnline: null, lastSeen: null };
    }

    if (isAiChat) {
      return { title: "AI Assistant", isOnline: null, lastSeen: null };
    }

    if (isPrivate && me) {
      const other = chat.members.find(
        (m: any) => String(m._id) !== String(me.id)
      );

      const isOnline = other?._id && presence?.[String(other?._id)]?.status === "online";
      const lastSeen = presence?.[String(other?._id)]?.lastSeen

      return {
        title: other?.name || "Private Chat",
        isOnline: !!isOnline,
        lastSeen : lastSeen || 0
      };
    }

    return { title: "Chat", isOnline: null, lastSeen: null };
  }, [chat, me, presence, isAiChat, isPrivate]);


  return (
    <div className="h-16 px-4 flex items-center justify-between border-b border-border bg-card">
      <div className="flex items-center gap-3 cursor-pointer" onClick={onViewProfile}>
        <UserAvatar src={chat.avatar?.url} name={title} status={isOnline ? "online" : "offline"} size="md" />
        <div>
          <h3 className="font-semibold text-sm text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground">
            {isOnline ? "Online" : `Last seen ${lastSeen && new Date(lastSeen).toLocaleTimeString() || "recently"}`}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <Phone className="h-4 w-4" />
        </button>
        <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <Video className="h-4 w-4" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onViewProfile}>View Profile</DropdownMenuItem>
            {/* <DropdownMenuItem>Mute Notifications</DropdownMenuItem> */}
            {/* <DropdownMenuItem className="text-destructive">Unfriend</DropdownMenuItem> */}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}