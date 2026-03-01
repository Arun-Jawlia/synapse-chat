import { MessageCircle, Phone, Video, MapPin, UserMinus } from "lucide-react";
import { User } from "@/data/mockData";
import { StatusIndicator } from "./StatusIndicator";
import { Button } from "@/components/ui/button";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "./UserAvatar";

interface UserInfoModalProps {
    user: User | null;
    open: boolean;
    onClose: () => void;
    onChat?: () => void;
}

export const UserInfoModal = ({ user, open, onClose, onChat }: UserInfoModalProps) => {
    if (!user) return null;
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md p-0 overflow-hidden">
                {/* Cover */}
                <div className="h-24 bg-gradient-to-r from-primary/70 to-primary/30 relative">
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
                        <div className="relative">
                            {/* <img src={user.avatar?.url} alt={user.name} className="h-20 w-20 rounded-2xl object-cover ring-4 ring-card" /> */}
                            <UserAvatar src={user.avatar?.url} name={user.name} status={user?.status} size="lg" />
                            <StatusIndicator status={user?.status} size="lg" className="absolute bottom-0 right-0" />
                        </div>
                    </div>
                </div>

                <div className="pt-14 pb-6 px-6 text-center">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-center text-foreground">{user.name}</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground mt-1">
                        {user?.status === "online" ? "Online" : `Last seen ${user?.lastSeen || "recently"}`}
                    </p>
                    {user?.distance !== undefined && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1">
                            <MapPin className="h-3 w-3" /> {user.distance} km away
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex justify-center gap-3 mt-5">
                        <Button size="sm" variant="secondary" className="rounded-xl">
                            <Phone className="h-4 w-4 mr-1" /> Call
                        </Button>
                        <Button size="sm" variant="secondary" className="rounded-xl">
                            <Video className="h-4 w-4 mr-1" /> Video
                        </Button>
                        {onChat && (
                            <Button size="sm" className="rounded-xl" onClick={onChat}>
                                <MessageCircle className="h-4 w-4 mr-1" /> Chat
                            </Button>
                        )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-border">
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl">
                            <UserMinus className="h-4 w-4 mr-1" /> Unfriend
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
