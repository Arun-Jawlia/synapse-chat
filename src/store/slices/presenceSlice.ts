import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type PresenceUser = {
  status: "online" | "away" | "offline";
  lastSeen?: number;
};

export type PresenceState = {
  users: Record<string, PresenceUser>;
};

const initialState: PresenceState = {
  users: {},
};

export const presenceSlice = createSlice({
  name: "presence",
  initialState,
  reducers: {
    sync: (state, action: PayloadAction<Record<string, PresenceUser>>) => {
      state.users = {
        ...state.users,
        ...(action.payload || {}),
      };
    },
    setOnline: (state, action: PayloadAction<string>) => {
      state.users[action.payload] = { status: "online" };
    },
    setAway: (state, action: PayloadAction<string>) => {
      state.users[action.payload] = { status: "away" };
    },
    setOffline: (
      state,
      action: PayloadAction<{ id: string; lastSeen?: number }>
    ) => {
      state.users[action.payload.id] = {
        status: "offline",
        lastSeen: action.payload.lastSeen,
      };
    },
  },
});

export const { sync, setOnline, setAway, setOffline } = presenceSlice.actions;
export default presenceSlice.reducer;
