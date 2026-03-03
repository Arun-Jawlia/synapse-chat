import { api } from "./axios";

export const usersApi = {
  search: async (query: string) => {
    const res = await api.get(
      `/users/search?query=${encodeURIComponent(query)}`,
    );
    return res.data;
  },

  nearby: async (radius = 5000) => {
    const res = await api.get(`/users/nearby?radius=${radius}`);
    return res.data;
  },

  updateLocation: async (lat: number, lng: number) => {
    const res = await api.patch("/users/location", { lat, lng });
    return res.data;
  },
  saveEncryptedKey: async (backup: any) => {
    const res = await api.post("/users/backup-key", backup);
    return res.data;
  },
  getEncryptedKey: async () => {
    const res = await api.get("/users/backup-key");
    return res.data;
  },
  updatePubicKey: async (publicKey: string) => {
    const res = await api.patch("/users/update-publickey", { publicKey });
    return res.data;
  },
};
