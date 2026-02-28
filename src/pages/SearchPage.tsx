import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { motion } from "framer-motion";
import { mockUsers } from "@/data/mockData";
import { UserAvatar } from "@/components/chat/UserAvatar";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [filterDistance, setFilterDistance] = useState(false);

  const allUsers = mockUsers.filter(u => u.id !== "me");
  const filtered = allUsers
    .filter(u => u.name.toLowerCase().includes(query.toLowerCase()))
    .filter(u => (!filterDistance || u.distance !== undefined))
    .sort((a, b) => filterDistance ? ((a.distance || 999) - (b.distance || 999)) : 0);

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-foreground mb-6">Find People</h1>

        <div className="flex gap-2 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <Button
            variant={filterDistance ? "default" : "outline"}
            onClick={() => setFilterDistance(!filterDistance)}
            className="gap-2"
          >
            <MapPin className="h-4 w-4" /> Nearby
          </Button>
        </div>

        <div className="space-y-2">
          {filtered.map((user, i) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:shadow-md transition-shadow"
            >
              <UserAvatar src={user.avatar} name={user.name} status={user.status} size="md" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {user.status === "online" ? "Online" : `Last seen ${user.lastSeen || "recently"}`}
                  {user.distance !== undefined && ` · ${user.distance} km away`}
                </p>
              </div>
              <Button size="sm" variant={user.isFriend ? "secondary" : "default"}>
                {user.isFriend ? "Friends" : "Add Friend"}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default SearchPage;
