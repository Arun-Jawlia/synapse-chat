import { api } from "./axios";

export const messagesApi = {
  edit: async (id: string, text: string) => {
    const res = await api.patch(`/messages/${id}/edit`, { text });
    return res.data;
  },

  deleteForMe: async (id: string) => {
    const res = await api.post(`/messages/${id}/delete-for-me`);
    return res.data;
  },

  deleteForEveryone: async (id: string) => {
    const res = await api.post(`/messages/${id}/delete-for-everyone`);
    return res.data;
  },
  react: async (id: string, emoji: string) => {
    const res = await api.post(`/messages/${id}/react`, { emoji });
    return res.data;
  },
  forward: async (id: string, toChatId: string) => {
    const res = await api.post(`/messages/${id}/forward`, { toChatId });
    return res.data;
  },
  star: async (id: string) => {
    const res = await api.post(`/messages/${id}/star`);
    return res.data;
  },
  unstar: async (id: string) => {
    const res = await api.post(`/messages/${id}/unstar`);
    return res.data;
  },
  listStarred: async () => {
    const res = await api.get(`/messages/starred/all`);
    return res.data;
  },
};
