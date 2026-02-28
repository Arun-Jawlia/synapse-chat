import { useState } from "react";
import { motion } from "framer-motion";
import { Check, CheckCheck, MessageCircle, UserPlus, Users, Heart } from "lucide-react";
import { mockNotifications } from "@/data/mockData";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const iconMap = {
  message: MessageCircle,
  friend_request: UserPlus,
  group_invite: Users,
  reaction: Heart,
};

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState(mockNotifications);

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-muted-foreground mt-0.5">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead} className="gap-1.5">
              <CheckCheck className="h-4 w-4" /> Mark all read
            </Button>
          )}
        </div>

        <div className="space-y-2">
          {notifications.map((notif, i) => {
            const Icon = iconMap[notif.type];
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  "flex items-start gap-3 p-4 rounded-xl border transition-shadow hover:shadow-md",
                  notif.read ? "bg-card border-border" : "bg-accent/40 border-primary/20"
                )}
              >
                <div className="relative shrink-0">
                  <img src={notif.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="h-3 w-3 text-primary" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">{notif.title}</span>{" "}
                    <span className="text-muted-foreground">{notif.description}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{notif.time}</p>
                </div>
                {!notif.read && (
                  <button
                    onClick={() => markRead(notif.id)}
                    className="shrink-0 h-8 w-8 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    title="Mark as read"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
};

export default NotificationsPage;
