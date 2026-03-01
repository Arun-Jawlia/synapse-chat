import { cn } from "@/lib/utils";
import { StatusIndicator } from "./StatusIndicator";
import { User } from "lucide-react";
import { useState } from "react";

interface UserAvatarProps {
  src?: string;
  name?: string;
  status?: "online" | "offline" | "away";
  size?: "sm" | "md" | "lg";
  showStatus?: boolean;
  className?: string;
}

const avatarSize = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-20 w-20 text-lg",
};

const statusPos = {
  sm: "-bottom-0.5 -right-0.5",
  md: "-bottom-0.5 -right-0.5",
  lg: "bottom-0 right-0",
};

export const UserAvatar = ({
  src,
  name = "User",
  status,
  size = "md",
  showStatus = true,
  className,
}: UserAvatarProps) => {

  const [imgError, setImgError] = useState(false);

  const firstLetter = name?.charAt(0)?.toUpperCase();

  const showFallback = !src || imgError;

  return (
    <div className={cn("relative shrink-0", className)}>

      {/* IMAGE */}
      {!showFallback && (
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setImgError(true)}
          className={cn(
            "rounded-full object-cover ring-2 ring-card",
            avatarSize[size]
          )}
        />
      )}

      {/* FALLBACK - LETTER */}
      {showFallback && name && (
        <div
          className={cn(
            "rounded-full flex items-center justify-center bg-muted text-muted-foreground font-semibold ring-2 ring-card",
            avatarSize[size]
          )}
        >
          {firstLetter}
        </div>
      )}

      {/* ICON fallback if name missing */}
      {showFallback && !name && (
        <div
          className={cn(
            "rounded-full flex items-center justify-center bg-muted text-muted-foreground ring-2 ring-card",
            avatarSize[size]
          )}
        >
          <User className="h-4 w-4" />
        </div>
      )}

      {/* STATUS */}
      {showStatus && status && (
        <StatusIndicator
          status={status}
          size={size === "lg" ? "lg" : "sm"}
          className={cn("absolute", statusPos[size])}
        />
      )}
    </div>
  );
};