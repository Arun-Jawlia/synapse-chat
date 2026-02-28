import { MoreVertical, Phone, Video } from "lucide-react";
import { User } from "@/data/mockData";
import { UserAvatar } from "./UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ChatHeaderProps {
  user: User;
}

export const ChatHeader = ({ user }: ChatHeaderProps) => (
  <div className="h-16 px-4 flex items-center justify-between border-b border-border bg-card">
    <div className="flex items-center gap-3">
      <UserAvatar src={user.avatar} name={user.name} status={user.status} size="md" />
      <div>
        <h3 className="font-semibold text-sm text-foreground">{user.name}</h3>
        <p className="text-xs text-muted-foreground">
          {user.status === "online" ? "Online" : `Last seen ${user.lastSeen || "recently"}`}
        </p>
      </div>
    </div>
    <div className="flex items-center gap-1">
      <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
        <Phone className="h-4 w-4" />
      </button>
      <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
        <Video className="h-4 w-4" />
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <MoreVertical className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>View Profile</DropdownMenuItem>
          <DropdownMenuItem>Mute Notifications</DropdownMenuItem>
          <DropdownMenuItem className="text-destructive">Unfriend</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>
);
