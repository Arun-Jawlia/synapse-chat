import { useState } from "react";
import { Image, Mic, Send, Smile, Video } from "lucide-react";

export const MessageInput = () => {
  const [text, setText] = useState("");

  return (
    <div className="p-3 border-t border-border bg-card">
      <div className="flex items-end gap-2">
        <div className="flex items-center gap-0.5">
          <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <Image className="h-5 w-5" />
          </button>
          <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <Video className="h-5 w-5" />
          </button>
          <button className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <Mic className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            rows={1}
            className="w-full resize-none bg-muted rounded-xl px-4 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                setText("");
              }
            }}
          />
          <button className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <Smile className="h-5 w-5" />
          </button>
        </div>
        <button
          className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
          onClick={() => setText("")}
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
};
