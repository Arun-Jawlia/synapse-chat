// src/hooks/useSocket.ts
import { useEffect } from "react";
import { socket } from "@/socket/socket";
import { useAuthStore } from "@/store/auth.store";

export const useSocket = () => {
    const user = useAuthStore(s => s.user);

    useEffect(() => {
        if (!user) return;

        if (!socket.connected) {
            socket.connect();
        }

    }, [user]);
};