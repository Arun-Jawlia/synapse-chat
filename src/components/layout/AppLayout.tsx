import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageCircle, Search, Users, UsersRound, Bell, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { authApi } from "@/api/auth.api";
import { socket } from "@/socket/socket";

const navItems = [
  { icon: MessageCircle, label: "Chat", path: "/chat" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: Users, label: "Friends", path: "/friends" },
  { icon: Users, label: "Requests", path: "/friends/requests" },
  { icon: UsersRound, label: "Groups", path: "/groups" },
  { icon: Bell, label: "Alerts", path: "/notifications" },
  { icon: Bell, label: "Profile", path: "/profile" },
];

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const logoutStore = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await authApi.logout();
    socket.disconnect();
    logoutStore();
    navigate("/");
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Top nav */}
      <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/chat")}>
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <MessageCircle className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-foreground hidden sm:block">Synapse Chat</span>
        </div>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span className="hidden lg:block">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
};
