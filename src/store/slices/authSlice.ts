import { createSlice, PayloadAction } from "@reduxjs/toolkit";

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

export type AuthState = {
  user: User | null;
  notifications: any[] | null;
  isAuthenticated: boolean;
  authChecked: boolean;
};

const initialState: AuthState = {
  user: null,
  notifications: null,
  isAuthenticated: false,
  authChecked: false,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      if (!action.payload?.id) return;
      state.user = action.payload;
      state.isAuthenticated = true;
      state.authChecked = true;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setNotifications: (state, action: PayloadAction<any[]>) => {
      state.notifications = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.authChecked = true;
    },
  },
});

export const { setUser, updateUser, setNotifications, logout } = authSlice.actions;
export default authSlice.reducer;
