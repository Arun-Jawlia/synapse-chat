// src/hooks/useSocketPresence.ts
import { socket } from "@/socket/socket";
import { usePresenceStore } from "@/store/presence.store";
import { useEffect } from "react";

export const useSocketPresence = () => {
  const { setOnline, setOffline, reset } = usePresenceStore.getState();

  useEffect(() => {
    const handleSync = ({ userIds }: { userIds: string[] }) => {
      reset(); // authoritative snapshot
      userIds.forEach(setOnline);
    };

    const handleOnline = ({ userId }: { userId: string }) => {
      setOnline(userId);
    };

    const handleOffline = ({ userId }: { userId: string }) => {
      setOffline(userId);
    };

    socket.on("presence:sync", handleSync);
    socket.on("presence:online", handleOnline);
    socket.on("presence:offline", handleOffline);

    return () => {
      socket.off("presence:sync", handleSync);
      socket.off("presence:online", handleOnline);
      socket.off("presence:offline", handleOffline);
    };
  }, []);
};
