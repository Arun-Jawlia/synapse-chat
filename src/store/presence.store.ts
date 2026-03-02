// // src/store/presence.store.ts
// import { create } from "zustand";

// type PresenceState = {
//   onlineUsers: Record<string, true>;
//   setOnline: (userId: string) => void;
//   setOffline: (userId: string) => void;
//   reset: () => void;
// };

// export const usePresenceStore = create<PresenceState>((set) => ({
//   onlineUsers: {},

//   setOnline: (userId) =>
//     set((s) => ({
//       onlineUsers: { ...s.onlineUsers, [userId]: true },
//     })),

//   setOffline: (userId) =>
//     set((s) => {
//       const next = { ...s.onlineUsers };
//       delete next[userId];
//       return { onlineUsers: next };
//     }),

//   // ⭐ REQUIRED for presence:sync
//   reset: () => set({ onlineUsers: {} }),
// }));

import { create } from "zustand";

// type PresenceState = {
//   online: Record<string, boolean>;
//   sync: (ids: string[]) => void;
//   setOnline: (id: string) => void;
//   setOffline: (id: string) => void;
// };

// export const usePresenceStore = create<PresenceState>((set) => ({
//   online: {},

//   sync: (ids) =>
//     set(() => {
//       const map: Record<string, boolean> = {};
//       ids.forEach((id) => (map[id] = true));
//       return { online: map };
//     }),

//   setOnline: (id) =>
//     set((state) => ({
//       online: { ...state.online, [id]: true },
//     })),

//   setOffline: (id) =>
//     set((state) => ({
//       online: { ...state.online, [id]: false },
//     })),
// }));

export type PresenceState = {
  users: Record<
    string,
    {
      status: "online" | "away" | "offline";
      lastSeen?: number;
    }
  >;

  sync: (data: any) => void;
  setOnline: (id: string) => void;
  setAway: (id: string) => void;
  setOffline: (id: string, lastSeen?: number) => void;
};
export const usePresenceStore = create<PresenceState>((set) => ({
  users: {},

  sync: (data) =>
    set((state) => ({
      users: {
        ...state.users,
        ...(data || {}),
      },
    })),

  setOnline: (id) =>
    set((state) => ({
      users: {
        ...state.users,
        [id]: { status: "online" },
      },
    })),

  setAway: (id) =>
    set((state) => ({
      users: {
        ...state.users,
        [id]: { status: "away" },
      },
    })),

  setOffline: (id, lastSeen) =>
    set((state) => ({
      users: {
        ...state.users,
        [id]: { status: "offline", lastSeen },
      },
    })),
}));
