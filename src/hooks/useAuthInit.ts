import { useEffect, useState } from "react";
import { authApi } from "../api/auth.api";
import { useAuthStore } from "../store/auth.store";
import { socket } from "@/socket/socket";

export const useAuthInit = () => {
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        const data = await authApi.me();
        if (cancelled) return;

        setUser({
          id: data.user._id,
          name: data.user.name,
          username: data.user.username,
          email: data.user.email,
          avatar: data.user.avatar,
        });

        if (!socket.connected) {
          socket.connect();
        }
      } catch (err) {
        logout();
        if (socket.connected) socket.disconnect();
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  return { loading };
};
