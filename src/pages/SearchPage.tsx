import { useEffect, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/chat/UserAvatar";
import { usersApi } from "@/api/users.api";
import { friendsApi } from "@/api/friends.api";
import { toast } from "sonner";

type User = {
  _id: string;
  name: string;
  username: string;
  email: string;
  avatar?: { url?: string };
  distance?: number;
};

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [nearbyMode, setNearbyMode] = useState(false);
  const [radius, setRadius] = useState(5000);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  /* ---------- Location ---------- */
  const enableLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await usersApi.updateLocation(
            pos.coords.latitude,
            pos.coords.longitude
          );
          toast.success("Location updated");
          loadNearby();
        } catch {
          toast.error("Failed to update location");
        }
      },
      () => toast.error("Location permission denied")
    );
  };

  /* ---------- Search ---------- */
  const loadSearch = async () => {
    if (!query.trim()) {
      setUsers([]);
      return;
    }

    setLoading(true);
    try {
      const data = await usersApi.search(query);
      setUsers(data.users || []);
    } catch {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Nearby ---------- */
  const loadNearby = async () => {
    setLoading(true);
    try {
      const data = await usersApi.nearby(radius);
      setUsers(data.users || []);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load nearby users");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Effect ---------- */
  useEffect(() => {
    if (nearbyMode) {
      loadNearby();
    } else {
      const t = setTimeout(loadSearch, 400);
      return () => clearTimeout(t);
    }
  }, [query, nearbyMode, radius]);

  /* ---------- Friend Request ---------- */
  const sendRequest = async (id: string) => {
    try {
      await friendsApi.sendRequest(id);
      toast.success("Friend request sent");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Request failed");
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-foreground mb-6">
          Find People
        </h1>

        {/* Search + Nearby Toggle */}
        <div className="flex gap-2 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name / username"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={nearbyMode}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-card border border-border text-sm outline-none"
            />
          </div>

          <Button
            variant={nearbyMode ? "default" : "outline"}
            onClick={() => setNearbyMode(!nearbyMode)}
            className="gap-2"
          >
            <MapPin className="h-4 w-4" />
            Nearby
          </Button>
        </div>

        {/* Nearby Controls */}
        {nearbyMode && (
          <div className="flex gap-2 mb-4">
            <Button variant="outline" onClick={enableLocation}>
              Enable Location
            </Button>

            <select
              className="border rounded p-2"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            >
              <option value={1000}>1 km</option>
              <option value={5000}>5 km</option>
              <option value={10000}>10 km</option>
              <option value={25000}>25 km</option>
            </select>
          </div>
        )}

        {/* Results */}
        <div className="space-y-2">
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : users.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No users found
            </p>
          ) : (
            users.map((user, i) => (
              <motion.div
                key={user._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:shadow-md transition-shadow"
              >
                <UserAvatar
                  src={user.avatar?.url}
                  name={user.name}
                  size="md"
                />

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground">
                    {user.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    @{user.username}
                    {user.distance !== undefined &&
                      ` · ${user.distance} km away`}
                  </p>
                </div>

                <Button size="sm" onClick={() => sendRequest(user._id)}>
                  Add Friend
                </Button>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default SearchPage;