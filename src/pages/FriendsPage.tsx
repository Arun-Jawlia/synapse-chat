import { motion } from "framer-motion";
import { MessageCircle, UserMinus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mockUsers } from "@/data/mockData";
import { UserAvatar } from "@/components/chat/UserAvatar";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { friendsApi } from "@/api/friends.api";
import { chatsApi } from "@/api/chats.api";
import { toast } from "sonner";

const FriendsPage = () => {
  const navigate = useNavigate();
  const [friendList, setFriendList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await friendsApi.listFriends();
      setFriendList(data.friends || []);
    } catch (err: any) {
      setError("Failed to load friends");
      toast.error(err?.response?.data?.message || "Could not fetch friends");
    } finally {
      setLoading(false);
    }
  };

  const openChat = async (friendId: string) => {
    try {
      const data = await chatsApi.getPrivateChatId(friendId);
      navigate("/chat?open=" + data.chatId);
    } catch (err: any) {
      toast.error("Unable to open chat");
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-foreground">Friends</h1>
          <span className="text-sm text-muted-foreground">{friendList.length} friends</span>
        </div>
        {loading && (
          <div className="text-center text-muted-foreground py-10">
            Loading friends...
          </div>
        )}

        <div className="space-y-2">
          {friendList.length > 0 && !loading && !error && friendList.map((friend, i) => (
            <motion.div
              key={friend.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:shadow-md transition-shadow"
            >
              <UserAvatar src={friend.avatar?.url} name={friend.name} status={friend.status} size="lg" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">{friend.name}</p>
                <p className="text-xs text-muted-foreground">
                  {friend.status === "online" ? "Online" : `Last seen ${friend.lastSeen || "recently"}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="default" className="gap-1.5" onClick={() => openChat(friend._id)}>
                  <MessageCircle className="h-3.5 w-3.5" /> Chat
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 text-destructive hover:text-destructive">
                  <UserMinus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
        {error && !loading && (
          <div className="text-center text-red-500 py-10">
            {error}
          </div>
        )}
        {error && (
          <Button onClick={load} variant="outline" size="sm">
            Retry
          </Button>
        )}
      </div>
    </AppLayout>
  );
};

export default FriendsPage;
