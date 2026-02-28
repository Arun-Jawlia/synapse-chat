import { create } from "zustand";

export type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar?: {
    public_id?: string;
    url?: string;
  };
};

type AuthState = {
  user: User | null;
  notifications: any[] | null;
  isAuthenticated: boolean;
  authChecked: boolean;

  setUser: (user: User) => void;
  updateUser: (data: Partial<User>) => void;
  setNotifications: (notifications: any[]) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  notifications: null,
  isAuthenticated: false,
  authChecked: false,

  setUser: (user) => {
    if (!user?.id) {
      return;
    }
    set({ user, isAuthenticated: true, authChecked: true });
  },

  updateUser: (data) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...data } : null,
    })),

  setNotifications: (notifications) => set({ notifications }),

  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
      authChecked: true,
    }),
}));
