import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, Users } from "lucide-react";
import { mockUsers } from "@/data/mockData";
import { UserAvatar } from "@/components/chat/UserAvatar";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const GroupsPage = () => {
  const [groupName, setGroupName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const friends = mockUsers.slice(0, 7);

  const toggleMember = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-foreground mb-6">Create Group</h1>

        <div className="bg-card rounded-2xl border border-border p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1">
              <Label htmlFor="gname" className="text-foreground">Group Name</Label>
              <Input
                id="gname"
                placeholder="e.g. Design Team"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>

          {selected.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {selected.map(id => {
                const u = friends.find(f => f.id === id);
                return u ? (
                  <span key={id} className="inline-flex items-center gap-1.5 bg-accent text-accent-foreground rounded-full px-3 py-1 text-xs font-medium">
                    {u.name}
                    <button onClick={() => toggleMember(id)}><X className="h-3 w-3" /></button>
                  </span>
                ) : null;
              })}
            </div>
          )}

          <Label className="text-foreground mb-3 block">Add Members</Label>
          <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
            {friends.map((friend, i) => {
              const isSelected = selected.includes(friend.id);
              return (
                <motion.div
                  key={friend.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => toggleMember(friend.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                    isSelected ? "bg-accent" : "hover:bg-muted"
                  }`}
                >
                  <UserAvatar src={friend.avatar} name={friend.name} status={friend.status} size="sm" />
                  <span className="text-sm font-medium text-foreground flex-1">{friend.name}</span>
                  {isSelected ? (
                    <X className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Plus className="h-4 w-4 text-muted-foreground" />
                  )}
                </motion.div>
              );
            })}
          </div>

          <Button
            className="w-full mt-6"
            disabled={!groupName.trim() || selected.length < 2}
          >
            Create Group ({selected.length} members)
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default GroupsPage;
