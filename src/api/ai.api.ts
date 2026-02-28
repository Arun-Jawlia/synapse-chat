import { api } from "./axios";

export const aiApi = {
  send: async (text: string) => {
    const res = await api.post("/ai/send", { text });
    return res.data;
  },
};
