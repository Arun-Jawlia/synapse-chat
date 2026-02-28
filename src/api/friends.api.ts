import { api } from "./axios";

export const friendsApi = {
  sendRequest: async (toUserId: string) => {
    const res = await api.post("/friends/request/send", { toUserId });
    return res.data;
  },

  incoming: async () => {
    const res = await api.get("/friends/requests/incoming");
    return res.data;
  },

  outgoing: async () => {
    const res = await api.get("/friends/requests/outgoing");
    return res.data;
  },

  accept: async (requestId: string) => {
    const res = await api.post("/friends/request/accept", { requestId });
    return res.data;
  },

  reject: async (requestId: string) => {
    const res = await api.post("/friends/request/reject", { requestId });
    return res.data;
  },

  cancel: async (requestId: string) => {
    const res = await api.post("/friends/request/cancel", { requestId });
    return res.data;
  },

  listFriends: async () => {
    const res = await api.get("/friends/list");
    return res.data;
  },
};
