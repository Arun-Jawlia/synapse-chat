import { cn } from "@/lib/utils";

interface StatusIndicatorProps {
  status: "online" | "offline" | "away";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = { sm: "h-2.5 w-2.5", md: "h-3 w-3", lg: "h-4 w-4" };

export const StatusIndicator = ({ status, size = "md", className }: StatusIndicatorProps) => (
  <span
    className={cn(
      "rounded-full border-2 border-card block",
      sizeMap[size],
      status === "online" && "bg-online animate-pulse-online",
      // status === "offline" && "bg-offline",
      status === "offline",
      status === "away" && "bg-away",
      className
    )}
  />
);
