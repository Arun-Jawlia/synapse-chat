import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AllRoutes } from "./routes/AllRoutes";
import { useAuthInit } from "./hooks/useAuthInit";
import { useEffect } from "react";
import { useChatListStore } from "./store/chatList.store";
import { useChatStore } from "./store/chat.store";
import { usePresence } from "./hooks/usePresence";
import { useSocket } from "./hooks/useSocket";
import { useAuthStore } from "./store/auth.store";

const queryClient = new QueryClient();

function App() {
  const { loading } = useAuthInit();
  const user = useAuthStore((s) => s.user);
  usePresence();
  useSocket();

  useEffect(() => {
    if(!user) return;
    useChatListStore.getState().loadChats();
    useChatStore.getState().initializeSocketListeners();
    useChatListStore.getState().initializeSocketListeners();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AllRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
