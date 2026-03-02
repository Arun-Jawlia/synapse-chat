import { exportPublicKey, generateIdentityKeyPair } from "@/lib/e2ee/identity";
import { api } from "./axios";
import { savePrivateKey } from "@/lib/e2ee/keyStorage";

interface IRegister {
  name: string;
  username: string;
  email: string;
  password: string;
  publicKey: string;
}
interface ILogin {
  email: string;
  password: string;
}


export const authApi = {
  register: async (payload: IRegister) => {
    const res = await api.post("/auth/register", payload);
    return res.data;
  },
  login: async (payload: ILogin) => {
    const res = await api.post("/auth/login", payload);
    return res.data;
  },
  me: async () => {
    const res = await api.get("/auth/me");
    return res.data;
  },
  logout: async () => {
    const res = await api.post("/auth/logout");
    return res.data;
  },
  refresh: async () => {
    const res = await api.post("/auth/refresh");
    return res.data;
  },
  uploadAvatar: async (formData: FormData) =>
    await api.post("/auth/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  changePassword: async (payload: {
    oldPassword: string;
    newPassword: string;
  }) => {
    const res = await api.put("/auth/change-password", payload);
    return res.data;
  },
  updateProfile: async (payload: { name: string; username: string }) => {
    const res = await api.post("/auth/update-profile", payload);
    return res.data;
  },
};
