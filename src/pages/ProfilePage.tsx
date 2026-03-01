import { useEffect, useRef, useState } from "react";
import { Camera, Edit3, MapPin, Mail, Phone, Save, X, User } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { StatusIndicator } from "@/components/chat/StatusIndicator";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth.store";
import { authApi } from "@/api/auth.api";

const profileData = {
    id: "me",
    name: "Alex Johnson",
    avatar: "https://i.pravatar.cc/150?img=68",
    status: "online" as const,
    bio: "Full-stack developer & coffee enthusiast ☕",
    email: "alex@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    joinedDate: "March 2024",
    friendsCount: 42,
    groupsCount: 8,
};

const ProfilePage = () => {
    const [isEditing, setIsEditing] = useState(false);
    const { user, updateUser } = useAuthStore();
    const [draft, setDraft] = useState({
        name: user?.name || "",
        email: user?.email || "",
        avatar: user.avatar?.url || "",
        username: user?.username || "",
    });
    /* Profile */
    const [name, setName] = useState(user?.name || "");
    const [username, setUsername] = useState(user?.username || "");
    /* Avatar */
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar?.url || "");

    /* Password */
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // if (!user) return null;

    useEffect(() => {
        if (user) {
            setDraft({
                name: user.name || "",
                email: user.email || "",
                avatar: user.avatar?.url || "",
                username: user.username || "",
            });
        }
    }, [user]);

    const handleCancel = () => {
        setDraft({
            name: user?.name || "",
            email: user?.email || "",
            avatar: user?.avatar?.url || "",
            username: user?.username || "",
        });
        setIsEditing(false);
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await authApi.updateProfile({
                name: draft.name,
                username: draft.username,
            });
            updateUser(res.user);
            setIsEditing(false);
            setSuccess("Profile updated");
        } finally {
            setLoading(false);
        }
    };

    const uploadAvatar = async () => {
        if (!avatarFile) return;

        const formData = new FormData();
        formData.append("file", avatarFile);

        setLoading(true);
        try {
            const res = await authApi.uploadAvatar(formData);
            updateUser({ avatar: res.data.avatar });
            setSuccess("Avatar updated");
            setAvatarFile(null);
        } finally {
            setLoading(false);
        }
    };

    const changePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSuccess("");

        try {
            await authApi.changePassword({
                oldPassword: currentPassword,
                newPassword,
            });
            setCurrentPassword("");
            setNewPassword("");
            setSuccess("Password changed successfully");
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarSelect = (file: File) => {
        setAvatarFile(file);
        const preview = URL.createObjectURL(file);
        setAvatarPreview(preview);
    };

    return (
        <AppLayout>
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                <div className="max-w-2xl mx-auto py-8 px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card rounded-2xl border border-border overflow-hidden shadow-md"
                    >
                        {/* Cover */}
                        <div className="h-32 bg-gradient-to-r from-primary/80 to-primary/40 relative">
                            <div className="absolute -bottom-12 left-6">
                                <div className="relative">
                                    <img
                                        src={avatarPreview || user?.avatar?.url || "https://i.pravatar.cc/150?img=68"}
                                        alt={user?.name}
                                        className="h-24 w-24 rounded-2xl object-cover ring-4 ring-card cursor-pointer"
                                        onClick={() => fileInputRef.current?.click()}
                                    />

                                    <input
                                        type="file"
                                        accept="image/*"
                                        ref={fileInputRef}
                                        hidden
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) handleAvatarSelect(file);
                                        }}
                                    />

                                    <StatusIndicator status={"offline"} size="lg" className="absolute bottom-0 right-0" />

                                    {avatarFile && (
                                        <Button
                                            size="icon"
                                            className="absolute -bottom-3 right-0"
                                            onClick={uploadAvatar}
                                            disabled={loading}
                                        >
                                            <Save className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <div className="absolute top-4 right-4">
                                {!isEditing ? (
                                    <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>
                                        <Edit3 className="h-4 w-4 mr-1" /> Edit Profile
                                    </Button>
                                ) : (
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="secondary" onClick={handleCancel}>
                                            <X className="h-4 w-4 mr-1" /> Cancel
                                        </Button>
                                        <Button size="sm" onClick={handleSave}>
                                            <Save className="h-4 w-4 mr-1" /> Save
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Info */}
                        <div className="pt-16 pb-6 px-6">
                            {isEditing ? (
                                <input
                                    value={draft.name}
                                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                                    className="text-xl font-bold text-foreground bg-muted rounded-lg px-3 py-1.5 w-full outline-none focus:ring-2 focus:ring-primary/30"
                                />
                            ) : (
                                <h1 className="text-xl font-bold text-foreground">{user.name}</h1>
                            )}

                            {/* {isEditing ? (
                                <textarea
                                    value={draft.bio}
                                    onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                                    className="mt-2 text-sm text-muted-foreground bg-muted rounded-lg px-3 py-2 w-full outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                                    rows={2}
                                />
                            ) : (
                                <p className="text-sm text-muted-foreground mt-1">{profile.bio}</p>
                            )} */}

                            {/* Stats */}
                            <div className="flex gap-6 mt-4">
                                {/* <div className="text-center">
                                    <p className="text-lg font-bold text-foreground">{profile.friendsCount}</p>
                                    <p className="text-xs text-muted-foreground">Friends</p>
                                </div> */}
                                {/* <div className="text-center">
                                    <p className="text-lg font-bold text-foreground">{profile.groupsCount}</p>
                                    <p className="text-xs text-muted-foreground">Groups</p>
                                </div> */}
                                {/* <div className="text-center">
                                    <p className="text-lg font-bold text-foreground">{profile.joinedDate}</p>
                                    <p className="text-xs text-muted-foreground">Joined</p>
                                </div> */}
                            </div>

                            {/* Details */}
                            <div className="mt-6 space-y-3">
                                <DetailRow icon={Mail} label="Email" value={draft.email} isEditing={isEditing} onChange={(v) => setDraft({ ...draft, email: v })} editValue={draft.email} />
                                <DetailRow icon={User} label="Username" value={draft.username} isEditing={isEditing} onChange={(v) => setDraft({ ...draft, username: v })} editValue={draft.username} />
                                {/* <DetailRow icon={MapPin} label="Location" value={draft.username} isEditing={isEditing} onChange={(v) => setDraft({ ...draft, username: v })} editValue={draft.username} /> */}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </AppLayout>
    );
};

const DetailRow = ({ icon: Icon, label, value, isEditing, onChange, editValue }: {
    icon: React.ElementType; label: string; value: string; isEditing: boolean; onChange: (v: string) => void; editValue: string;
}) => (
    <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground">{label}</p>
            {isEditing ? (
                <input
                    value={editValue}
                    onChange={(e) => onChange(e.target.value)}
                    className="text-sm text-foreground bg-muted rounded-md px-2 py-1 w-full outline-none focus:ring-2 focus:ring-primary/30"
                />
            ) : (
                <p className="text-sm text-foreground truncate">{value}</p>
            )}
        </div>
    </div>
);

export default ProfilePage;
