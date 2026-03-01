import { useEffect, useState } from "react";
import { Users, LogOut } from "lucide-react";
import { chatsApi } from "@/api/chats.api";
import { useAuthStore } from "@/store/auth.store";
import { UserAvatar } from "./UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useChatListStore } from "@/store/chatList.store";

interface GroupInfoModalProps {
  open: boolean;
  onClose: () => void;
  chat: any;
}

export const GroupInfoModal = ({
  open,
  onClose,
  chat,
}: GroupInfoModalProps) => {
  const { user } = useAuthStore();

  const isAdmin = chat?.admins?.includes(user?.id);
  const { loadChats } = useChatListStore();
  const [friendMap, setFriendMap] = useState<Record<string, boolean>>({});

  // 👉 Remove Member
  const removeMember = async (memberId: string) => {
    await chatsApi.removeMember({
      chatId: chat._id,
      memberId,
    });

    await loadChats();
  };

  // 👉 Leave Group
  const leaveGroup = async () => {
    await chatsApi.leaveGroup(chat._id);
    await loadChats();
    onClose();
  };

  // 👉 Load strict policy friendship status
  useEffect(() => {
    const loadStatus = async () => {
      if (!isAdmin) return;
      if (chat.groupPolicy !== "strict") return;

      const data = await chatsApi.friendshipStatus(chat._id);

      const map: Record<string, boolean> = {};
      data.statuses.forEach((s: any) => {
        map[s.userId] = s.isFriend;
      });

      setFriendMap(map);
    };

    loadStatus();
  }, [chat, isAdmin]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">

        {/* Header */}
        <div className="h-20 bg-gradient-to-r from-primary/60 to-accent relative flex items-center justify-center">
          <div className="h-14 w-14 rounded-2xl bg-card flex items-center justify-center ring-4 ring-card">
            <Users className="h-7 w-7 text-primary" />
          </div>
        </div>

        <div className="px-6 pb-6 pt-4">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-foreground text-center">
              {chat.title || "Group"}
            </DialogTitle>
          </DialogHeader>

          <p className="text-sm text-muted-foreground text-center mt-1">
            {chat.members?.length || 0} members
          </p>

          {/* Members */}
          <div className="mt-5 space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
            {chat.members?.map((m: any) => {
              const memberId = m._id || m;
              const isMe = memberId === user?.id;
              const isMemberAdmin = chat.admins?.includes(memberId);
              const isFriend = friendMap[memberId];

              return (
                <div
                  key={memberId}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted transition-colors"
                >
                  <UserAvatar
                    src={m.avatar}
                    name={m.name}
                    status={m.status}
                    size="sm"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {m.name || "Member"} {isMe ? "(You)" : ""}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {isMemberAdmin ? "Admin" : "Member"}
                      {chat.groupPolicy === "strict" &&
                        isAdmin &&
                        !isMe && (
                          <span className="ml-2">
                            • {isFriend ? "Friend" : "Not friend"}
                          </span>
                        )}
                    </p>
                  </div>

                  {isAdmin && !isMe && (
                    <button
                      onClick={() => removeMember(memberId)}
                      className="h-8 px-3 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Leave */}
          <div className="mt-4 pt-3 border-t border-border text-center">
            <Button
              onClick={leaveGroup}
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl"
            >
              <LogOut className="h-4 w-4 mr-1" /> Leave Group
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};