import { api } from "./axios";

export const chatsApi = {
  list: async () => {
    const res = await api.get("/chats");
    return res.data;
  },

  messages: async (chatId: string, cursor?: string) => {
    const params = new URLSearchParams();
    if (cursor) params.set("cursor", cursor);

    const res = await api.get(`/chats/${chatId}/messages?${params.toString()}`);
    return res.data;
  },

  sendMessage: async (chatId: string, text: string) => {
    const res = await api.post(`/chats/${chatId}/messages`, { text });
    return res.data;
  },

  getPrivateChatId: async (friendId: string) => {
    const res = await api.get(`/chats/private/${friendId}`);
    return res.data;
  },

  createGroup: async (payload: {
    title: string;
    memberIds: string[];
    groupPolicy: "whatsapp" | "strict";
  }) => {
    const res = await api.post("/chats/group/create", payload);
    return res.data;
  },

  leaveGroup: async (chatId: string) => {
    const res = await api.post(`/chats/group/leave/${chatId}`);
    return res.data;
  },

  updateGroup: async (payload: {
    chatId: string;
    title?: string;
    groupPolicy?: "whatsapp" | "strict";
  }) => {
    const res = await api.post("/chats/group/update", payload);
    return res.data;
  },

  addMembers: async (payload: { chatId: string; memberIds: string[] }) => {
    const res = await api.post("/chats/group/add", payload);
    return res.data;
  },

  removeMember: async (payload: { chatId: string; memberId: string }) => {
    const res = await api.post("/chats/group/remove", payload);
    return res.data;
  },
  friendshipStatus: async (chatId: string) => {
    const res = await api.get(`/chats/group/${chatId}/friendship-status`);
    return res.data;
  },
  searchMessages: async (chatId: string, q: string) => {
    const res = await api.get(
      `/chats/${chatId}/search?q=${encodeURIComponent(q)}`,
    );
    return res.data;
  },
  pin: async (chatId: string) => {
    const res = await api.post(`/chats/${chatId}/pin`);
    return res.data;
  },
  unpin: async (chatId: string) => {
    const res = await api.post(`/chats/${chatId}/unpin`);
    return res.data;
  },
};
