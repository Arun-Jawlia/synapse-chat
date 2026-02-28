import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { friendsApi } from "@/api/friends.api";
import { chatsApi } from "@/api/chats.api";
import { AppLayout } from "@/components/layout/AppLayout";
import { UserAvatar } from "@/components/chat/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type Friend = {
  _id: string;
  name: string;
  username: string;
  avatar?: { url?: string };
};

const GroupsPage = () => {
  const nav = useNavigate();

  const [groupName, setGroupName] = useState("");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [policy, setPolicy] = useState<"whatsapp" | "strict">("whatsapp");
  const [loading, setLoading] = useState(false);

  /* ---------------- LOAD FRIENDS ---------------- */
  useEffect(() => {
    const load = async () => {
      try {
        const data = await friendsApi.listFriends();
        setFriends(data.friends || []);
      } catch {
        toast.error("Failed to load friends");
      }
    };
    load();
  }, []);

  /* ---------------- TOGGLE MEMBER ---------------- */
  const toggleMember = (id: string) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  /* ---------------- CREATE GROUP ---------------- */
  const createGroup = async () => {
    if (!groupName.trim()) return toast.error("Enter group name");
    if (selected.length < 1) return toast.error("Select at least 1 friend");

    try {
      setLoading(true);

      const data = await chatsApi.createGroup({
        title: groupName.trim(),
        memberIds: selected,
        groupPolicy: policy,
      });

      toast.success("Group created!");
      nav("/?open=" + data.chat._id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create group");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-foreground mb-6">
          Create Group
        </h1>

        <div className="bg-card rounded-2xl border border-border p-6 mb-6">

          {/* HEADER */}
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <Users className="h-8 w-8 text-primary" />
            </div>

            <div className="flex-1">
              <Label className="text-foreground">Group Name</Label>
              <Input
                placeholder="e.g. Design Team"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>

          {/* POLICY */}
          <div className="mb-6 space-y-2">
            <Label className="text-foreground">Group Policy</Label>

            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={policy === "whatsapp"}
                  onChange={() => setPolicy("whatsapp")}
                />
                WhatsApp-like
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={policy === "strict"}
                  onChange={() => setPolicy("strict")}
                />
                Strict
              </label>
            </div>
          </div>

          {/* SELECTED USERS */}
          {selected.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {selected.map((id) => {
                const u = friends.find((f) => f._id === id);
                return u ? (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 bg-accent text-accent-foreground rounded-full px-3 py-1 text-xs font-medium"
                  >
                    {u.name}
                    <button onClick={() => toggleMember(id)}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ) : null;
              })}
            </div>
          )}

          {/* FRIEND LIST */}
          <Label className="text-foreground mb-3 block">Add Members</Label>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {friends.map((friend, i) => {
              const isSelected = selected.includes(friend._id);

              return (
                <motion.div
                  key={friend._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => toggleMember(friend._id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${isSelected ? "bg-accent" : "hover:bg-muted"
                    }`}
                >
                  <UserAvatar
                    src={friend.avatar?.url}
                    name={friend.name}
                    size="sm"
                  />

                  <span className="text-sm font-medium text-foreground flex-1">
                    {friend.name}
                  </span>

                  {isSelected ? (
                    <X className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Plus className="h-4 w-4 text-muted-foreground" />
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* CREATE BUTTON */}
          <Button
            className="w-full mt-6"
            onClick={createGroup}
            disabled={loading}
          >
            {loading
              ? "Creating..."
              : `Create Group (${selected.length} members)`}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default GroupsPage;