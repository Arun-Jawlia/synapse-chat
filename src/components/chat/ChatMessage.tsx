import { useState } from "react";
import { Check, CheckCheck, CornerUpRight, Edit3, Reply, Smile, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Message } from "@/data/mockData";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ChatMessageProps {
  message: Message;
}

const emojiList = ["❤️", "😂", "😮", "😢", "👍", "🔥"];

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const isMine = message.senderId === "me";
  const [showReactions, setShowReactions] = useState(false);
  const [reactions, setReactions] = useState(message.reactions || []);

  const addReaction = (emoji: string) => {
    setReactions(prev => [...prev.filter(r => r.userId !== "me"), { emoji, userId: "me" }]);
    setShowReactions(false);
  };

  const statusIcon = message.status === "seen" ? (
    <CheckCheck className="h-3.5 w-3.5 text-primary" />
  ) : message.status === "delivered" ? (
    <CheckCheck className="h-3.5 w-3.5 text-muted-foreground" />
  ) : (
    <Check className="h-3.5 w-3.5 text-muted-foreground" />
  );

  return (
    <div className={cn("flex group mb-1", isMine ? "justify-end" : "justify-start")}>
      <div className="relative max-w-[75%]">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div
              className={cn(
                "px-3.5 py-2 rounded-2xl text-sm cursor-pointer transition-shadow hover:shadow-md",
                isMine
                  ? "bg-chat-sent text-chat-sent-fg rounded-br-md"
                  : "bg-chat-received text-chat-received-fg rounded-bl-md"
              )}
            >
              {message.type === "image" && message.mediaUrl && (
                <img src={message.mediaUrl} alt="shared" className="rounded-xl mb-1.5 max-w-[260px] w-full object-cover" />
              )}
              {message.type === "audio" && (
                <div className={cn("flex items-center gap-2 py-1", isMine ? "text-chat-sent-fg" : "text-chat-received-fg")}>
                  <span className="text-xs">🎵 Voice message</span>
                  <div className="h-1 flex-1 rounded-full bg-current opacity-30" />
                </div>
              )}
              {message.type === "video" && (
                <div className="bg-foreground/10 rounded-xl p-4 mb-1.5 text-center">
                  <span className="text-xs">🎬 Video</span>
                </div>
              )}
              {message.text && <p className="leading-relaxed">{message.text}</p>}
              <div className={cn("flex items-center gap-1 mt-1", isMine ? "justify-end" : "justify-start")}>
                <span className={cn("text-[10px]", isMine ? "text-chat-sent-fg/60" : "text-muted-foreground")}>
                  {message.timestamp}
                </span>
                {message.isEdited && (
                  <span className={cn("text-[10px]", isMine ? "text-chat-sent-fg/60" : "text-muted-foreground")}>· edited</span>
                )}
                {isMine && statusIcon}
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMine ? "left" : "right"} align="start">
            <DropdownMenuItem onClick={() => setShowReactions(true)}>
              <Smile className="h-4 w-4 mr-2" /> React
            </DropdownMenuItem>
            <DropdownMenuItem><Reply className="h-4 w-4 mr-2" /> Reply</DropdownMenuItem>
            <DropdownMenuItem><CornerUpRight className="h-4 w-4 mr-2" /> Forward</DropdownMenuItem>
            {isMine && <DropdownMenuItem><Edit3 className="h-4 w-4 mr-2" /> Edit</DropdownMenuItem>}
            <DropdownMenuItem><Trash2 className="h-4 w-4 mr-2" /> Delete for me</DropdownMenuItem>
            {isMine && (
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" /> Delete for everyone
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {reactions.length > 0 && (
          <div className={cn("flex gap-0.5 mt-0.5", isMine ? "justify-end" : "justify-start")}>
            {reactions.map((r, i) => (
              <span key={i} className="bg-card border border-border rounded-full px-1.5 py-0.5 text-xs shadow-sm">
                {r.emoji}
              </span>
            ))}
          </div>
        )}

        {showReactions && (
          <div className={cn(
            "absolute -top-10 bg-card border border-border rounded-full px-2 py-1 flex gap-1 shadow-lg z-10",
            isMine ? "right-0" : "left-0"
          )}>
            {emojiList.map(e => (
              <button key={e} onClick={() => addReaction(e)} className="hover:scale-125 transition-transform text-base">
                {e}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
