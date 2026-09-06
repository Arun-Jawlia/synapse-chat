// src/socket/socket.ts
import { io, Socket } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000/api/v1";
const socketUrl = new URL(backendUrl).origin;

export const socket: Socket = io(socketUrl, {
  withCredentials: true,
  autoConnect: false,
  transports: ["websocket", "polling"],
});