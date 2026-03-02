import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageCircle, Search, Users, UserCheck, UserPlus, Bell, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { authApi } from "@/api/auth.api";
import { socket } from "@/socket/socket";
import { UserAvatar } from "../chat/UserAvatar";

const navItems = [
  { icon: MessageCircle, label: "Chat", path: "/chat" },          // conversations
  { icon: Search, label: "Search", path: "/search" },              // discover people
  { icon: UserCheck, label: "Friends", path: "/friends" },         // existing connections
  { icon: UserPlus, label: "Requests", path: "/friends/requests" },// incoming invites
  { icon: Users, label: "Groups", path: "/groups" },               // communities
  { icon: Bell, label: "Alerts", path: "/notifications" },         // activity updates
  { icon: User, label: "Profile", path: "/profile" },              // self
];

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await authApi.logout();
    socket.disconnect();
    logout();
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

        <div className="flex">

          <UserAvatar src={user.avatar?.url || undefined} name={user?.name || "User"} />
          <button
            onClick={handleLogout}
            className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
};
