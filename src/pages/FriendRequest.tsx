import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { UserAvatar } from "@/components/chat/UserAvatar";
import { Button } from "@/components/ui/button";
import { friendsApi } from "@/api/friends.api";
import { toast } from "sonner";

type Req = {
    _id: string;
    fromUser?: any;
    toUser?: any;
};

const FriendRequestsPage = () => {
    const [incoming, setIncoming] = useState<Req[]>([]);
    const [outgoing, setOutgoing] = useState<Req[]>([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            setLoading(true);
            const [inc, out] = await Promise.all([
                friendsApi.incoming(),
                friendsApi.outgoing(),
            ]);

            setIncoming(inc.requests || []);
            setOutgoing(out.requests || []);
        } catch {
            toast.error("Failed to load requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const accept = async (id: string) => {
        try {
            await friendsApi.accept(id);
            toast.success("Request accepted");
            load();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Accept failed");
        }
    };

    const reject = async (id: string) => {
        try {
            await friendsApi.reject(id);
            toast.success("Request rejected");
            load();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Reject failed");
        }
    };

    const cancel = async (id: string) => {
        try {
            await friendsApi.cancel(id);
            toast.success("Request cancelled");
            load();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Cancel failed");
        }
    };

    return (
        <AppLayout>
            <div className="max-w-2xl mx-auto p-6 space-y-6">
                <h1 className="text-2xl font-bold text-foreground">
                    Friend Requests
                </h1>

                {/* Incoming */}
                <Section
                    title="Incoming Requests"
                    loading={loading}
                    empty="No incoming requests"
                >
                    {incoming.map((req, i) => (
                        <RequestRow
                            key={req._id}
                            user={req.fromUser}
                            actions={
                                <>
                                    <Button size="sm" onClick={() => accept(req._id)}>
                                        Accept
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => reject(req._id)}
                                    >
                                        Reject
                                    </Button>
                                </>
                            }
                            index={i}
                        />
                    ))}
                </Section>

                {/* Outgoing */}
                <Section
                    title="Outgoing Requests"
                    loading={loading}
                    empty="No outgoing requests"
                >
                    {outgoing.map((req, i) => (
                        <RequestRow
                            key={req._id}
                            user={req.toUser}
                            actions={
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => cancel(req._id)}
                                >
                                    Cancel
                                </Button>
                            }
                            index={i}
                        />
                    ))}
                </Section>
            </div>
        </AppLayout>
    );
};

const Section = ({ title, children, loading, empty }: any) => (
    <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>

        {loading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
        ) : !children || children.length === 0 ? (
            <p className="text-muted-foreground text-sm">{empty}</p>
        ) : (
            <div className="space-y-2">{children}</div>
        )}
    </div>
);

const RequestRow = ({ user, actions, index }: any) => {
    if (!user) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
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
                </p>
            </div>

            <div className="flex gap-2">{actions}</div>
        </motion.div>
    );
};

export default FriendRequestsPage;