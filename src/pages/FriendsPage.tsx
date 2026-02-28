import { motion } from "framer-motion";
import { MessageCircle, UserMinus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mockUsers } from "@/data/mockData";
import { UserAvatar } from "@/components/chat/UserAvatar";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";

const FriendsPage = () => {
  const navigate = useNavigate();
  const friends = mockUsers.slice(0, 7); // mock friends

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-foreground">Friends</h1>
          <span className="text-sm text-muted-foreground">{friends.length} friends</span>
        </div>

        <div className="space-y-2">
          {friends.map((friend, i) => (
            <motion.div
              key={friend.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:shadow-md transition-shadow"
            >
              <UserAvatar src={friend.avatar} name={friend.name} status={friend.status} size="md" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">{friend.name}</p>
                <p className="text-xs text-muted-foreground">
                  {friend.status === "online" ? "Online" : `Last seen ${friend.lastSeen || "recently"}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="default" className="gap-1.5" onClick={() => navigate("/chat")}>
                  <MessageCircle className="h-3.5 w-3.5" /> Chat
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 text-destructive hover:text-destructive">
                  <UserMinus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default FriendsPage;
