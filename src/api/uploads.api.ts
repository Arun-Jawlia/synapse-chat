import { api } from "./axios";

export const uploadsApi = {
  sendMessageMedia: async (
    payload: { chatId: string; file: File; caption?: string },
    onProgress?: (percent: number) => void
  ) => {
    const form = new FormData();
    form.append("chatId", payload.chatId);
    form.append("file", payload.file);
    if (payload.caption) form.append("caption", payload.caption);

    const res = await api.post("/uploads/message", form, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => {
        if (!e.total) return;
        const percent = Math.round((e.loaded * 100) / e.total);
        onProgress?.(percent);
      },
    });

    return res.data;
  },
};