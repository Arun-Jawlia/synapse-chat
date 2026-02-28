import { cn } from "@/lib/utils";
import { StatusIndicator } from "./StatusIndicator";

interface UserAvatarProps {
  src: string;
  name: string;
  status?: "online" | "offline" | "away";
  size?: "sm" | "md" | "lg";
  showStatus?: boolean;
  className?: string;
}

const avatarSize = { sm: "h-9 w-9", md: "h-11 w-11", lg: "h-16 w-16" };
const statusPos = { sm: "-bottom-0.5 -right-0.5", md: "-bottom-0.5 -right-0.5", lg: "bottom-0 right-0" };

export const UserAvatar = ({ src, name, status, size = "md", showStatus = true, className }: UserAvatarProps) => (
  <div className={cn("relative shrink-0", className)}>
    <img
      src={src}
      alt={name}
      className={cn("rounded-full object-cover ring-2 ring-card", avatarSize[size])}
    />
    {showStatus && status && (
      <StatusIndicator
        status={status}
        size={size === "lg" ? "lg" : "sm"}
        className={cn("absolute", statusPos[size])}
      />
    )}
  </div>
);
