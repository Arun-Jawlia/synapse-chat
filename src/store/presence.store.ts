// src/store/presence.store.ts
import { create } from "zustand";

type PresenceState = {
  onlineUsers: Record<string, true>;
  setOnline: (userId: string) => void;
  setOffline: (userId: string) => void;
  reset: () => void;
};

export const usePresenceStore = create<PresenceState>((set) => ({
  onlineUsers: {},

  setOnline: (userId) =>
    set((s) => ({
      onlineUsers: { ...s.onlineUsers, [userId]: true },
    })),

  setOffline: (userId) =>
    set((s) => {
      const next = { ...s.onlineUsers };
      delete next[userId];
      return { onlineUsers: next };
    }),

  // ⭐ REQUIRED for presence:sync
  reset: () => set({ onlineUsers: {} }),
}));