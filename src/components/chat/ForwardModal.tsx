import { useState } from "react";
import { Search, Send } from "lucide-react";
import { mockChats } from "@/data/mockData";
import { UserAvatar } from "./UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

interface ForwardModalProps {
  open: boolean;
  onClose: () => void;
  messageText?: string;
}

export const ForwardModal = ({ open, onClose, messageText }: ForwardModalProps) => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = mockChats.filter(c =>
    c.user.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleForward = () => {
    setSelected([]);
    setSearch("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Forward Message</DialogTitle>
        </DialogHeader>

        {messageText && (
          <div className="bg-muted rounded-xl p-3 text-sm text-muted-foreground border-l-4 border-primary">
            {messageText}
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-muted text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="max-h-60 overflow-y-auto scrollbar-thin space-y-1">
          {filtered.map((chat) => (
            <div
              key={chat.id}
              onClick={() => toggle(chat.id)}
              className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                selected.includes(chat.id) ? "bg-accent" : "hover:bg-muted"
              }`}
            >
              <UserAvatar src={chat.user.avatar} name={chat.user.name} status={chat.user.status} size="sm" />
              <span className="text-sm font-medium text-foreground flex-1 truncate">{chat.user.name}</span>
              {selected.includes(chat.id) && (
                <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground text-xs">✓</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {selected.length > 0 && (
          <Button onClick={handleForward} className="w-full rounded-xl">
            <Send className="h-4 w-4 mr-2" /> Forward to {selected.length} chat{selected.length > 1 ? "s" : ""}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
};
