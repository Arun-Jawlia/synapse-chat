import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, CheckCheck, MessageCircle, UserPlus, Users, Heart } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { notificationsApi } from "@/api/notifications.api";
import { socket } from "@/socket/socket";
import { decryptMessage } from "@/lib/e2ee/decrypt";
import { useChatStore } from "@/store/chat.store";

const iconMap: any = {
  new_message: MessageCircle,
  friend_request: UserPlus,
  group_invite: Users,
  reaction: Heart,
};

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [decryptedNotifications, setDecryptedNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const { sessionKeys } = useChatStore();

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await notificationsApi.list();
      setNotifications(data.notifications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();

    socket.on("notification:new", ({ notification }) => {
      setNotifications((prev) => [notification, ...prev]);
    });

    return () => {
      socket.off("notification:new");
    };
  }, []);

  const markRead = async (id: string) => {
    await notificationsApi.markRead(id);

    setNotifications((prev) =>
      prev.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      )
    );
  };

  const markAllRead = async () => {
    await notificationsApi.markAllRead();

    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true }))
    );
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // /**
  //  * Decrypt notifications
  //  */
  // useEffect(() => {
  //   const decryptAll = async () => {
  //     const decrypted = await Promise.all(
  //       notifications.map(async (notif) => {
  //         if (!notif.ciphertext || !notif.iv) return notif;
  //         console.log(notif)
  //         // optional key if your notification has chatId
  //         const key = sessionKeys?.[notif.chatId];
  //         if (!key) return notif;

  //         try {
  //           const text = await decryptMessage(
  //             key,
  //             notif.ciphertext,
  //             notif.iv
  //           );

  //           return {
  //             ...notif,
  //             text,
  //           };
  //         } catch {
  //           return {
  //             ...notif,
  //             text: "🔒 Unable to decrypt",
  //           };
  //         }
  //       })
  //     );

  //     setDecryptedNotifications(decrypted);
  //   };

  //   decryptAll();
  // }, [notifications, sessionKeys]);

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Notifications
            </h1>

            {unreadCount > 0 && (
              <p className="text-sm text-muted-foreground mt-0.5">
                {unreadCount} unread
              </p>
            )}
          </div>

          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={markAllRead}
              className="gap-1.5"
            >
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Notifications */}
        <div className="space-y-2">
          {notifications.map((notif, i) => {
            const Icon = iconMap[notif.type] || MessageCircle;

            return (
              <motion.div
                key={notif._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  "flex items-start gap-3 p-4 rounded-xl border transition-shadow hover:shadow-md",
                  notif.isRead
                    ? "bg-card border-border"
                    : "bg-accent/40 border-primary/20"
                )}
              >

                {/* Avatar */}
                <div className="relative shrink-0">
                  <img
                    src={notif.userId?.avatar?.url}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                  />

                  <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="h-3 w-3 text-primary" />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold">
                      {notif.title}
                    </span>{" "}
                    <span className="text-muted-foreground">
                      {notif.body || notif.text}
                    </span>
                  </p>

                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(notif.createdAt).toLocaleString()}
                  </p>
                </div>

                {/* Mark Read */}
                {!notif.isRead && (
                  <button
                    onClick={() => markRead(notif._id)}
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