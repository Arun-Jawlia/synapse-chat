// // src/hooks/useSocketPresence.ts
// import { socket } from "@/socket/socket";
// import { useAuthStore } from "@/store/auth.store";
// import { usePresenceStore } from "@/store/presence.store";
// import { useEffect } from "react";

// export const useSocketPresence = () => {
//   const setOnline = usePresenceStore((s) => s.setOnline);
//   const setOffline = usePresenceStore((s) => s.setOffline);
//   const reset = usePresenceStore((s) => s.reset);

//   const myUserId = useAuthStore.getState().user?.id;

//   useEffect(() => {
//     const handleSync = ({ userIds }: { userIds: string[] }) => {
//       reset();

//       userIds.forEach((id) => {
//         if (id !== myUserId) {
//           setOnline(id);
//         }
//       });
//     };

//     const handleOnline = ({ userId }: { userId: string }) => {
//       setOnline(userId);
//     };

//     const handleOffline = ({ userId }: { userId: string }) => {
//       setOffline(userId);
//     };

//     socket.on("presence:sync", handleSync);
//     socket.on("presence:online", handleOnline);
//     socket.on("presence:offline", handleOffline);

//     return () => {
//       socket.off("presence:sync", handleSync);
//       socket.off("presence:online", handleOnline);
//       socket.off("presence:offline", handleOffline);
//     };
//   }, []);
// };

import { socket } from "@/socket/socket";
import { usePresenceStore } from "@/store/presence.store";
import { useEffect } from "react";

export const usePresence = () => {
  const sync = usePresenceStore((s) => s.sync);
  const setOnline = usePresenceStore((s) => s.setOnline);
  const setOffline = usePresenceStore((s) => s.setOffline);
  const setAway = usePresenceStore((s) => s.setAway);

  useEffect(() => {
    const activity = () => socket.emit("presence:active");

    window.addEventListener("mousemove", activity);
    window.addEventListener("keydown", activity);

    return () => {
      window.removeEventListener("mousemove", activity);
      window.removeEventListener("keydown", activity);
    };
  }, []);

  useEffect(() => {
    socket.on("presence:sync", ({ users }) => {
      sync(users);
    });
    socket.on("presence:online", ({ userId }) => {
      setOnline(userId);
    });

    socket.on("presence:offline", ({ userId, lastSeen }) => {
      setOffline(userId, lastSeen);
    });

    socket.on("presence:away", ({ userId }) => {
      setAway(userId);
    });

    return () => {
      socket.off("presence:sync");
      socket.off("presence:online");
      socket.off("presence:offline");
      socket.off("presence:away");
    };
  }, []);
};
