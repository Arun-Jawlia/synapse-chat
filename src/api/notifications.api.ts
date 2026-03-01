import { api } from "./axios";

export const notificationsApi = {
  list: async () => {
    const res = await api.get("/notifications");
    return res.data;
  },

  markAllRead: async () => {
    const res = await api.post("/notifications/read-all");
    return res.data;
  },
  markRead: async (id: string) => {
    const res = await api.post(`/notifications/read/${id}`);
    return res.data;
  },
};
