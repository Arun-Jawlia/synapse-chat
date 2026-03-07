import { useEffect, useRef, useState } from "react";
import { Check, CheckCheck, CornerUpRight, Edit3, Reply, Smile, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Message } from "@/data/mockData";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/store/auth.store";
import { useChatStore } from "@/store/chat.store";
import { OptimizedMedia } from "./MediaMessage";
import { MessageContent } from "./TextMessage";


const emojiList = ["❤️", "😂", "😮", "😢", "👍", "🔥"];

export const MessageItem = ({ message, key }: any) => {
    const { user } = useAuthStore()
    const isAI = message.senderId === null
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(message.text || "");
    const editInputRef = useRef<HTMLInputElement | null>(null);

    const isThinking = message?.isThinking;
    const isDeleted = message?.isDeletedForEveryone;

    const senderId =
        typeof message.senderId === "object"
            ? message.senderId?._id
            : message.senderId;

    const isMine = !isAI && String(senderId) === String(user?.id);
    const [showReactions, setShowReactions] = useState(false);
    const reactions = message.reactions || {}


    const {
        editMessage,
        deleteForEveryone,
        deleteForMe,
        reactToMessage,
        setReplyTo,
    } = useChatStore();

    const addReaction = (emoji: string) => {
        reactToMessage(message._id, emoji)
        setShowReactions(false);
    };

    const statusIcon = message.status === "seen" ? (
        <CheckCheck className="h-3.5 w-3.5 text-primary" />
    ) : message.status === "delivered" ? (
        <CheckCheck className="h-3.5 w-3.5 text-muted-foreground" />
    ) : (
        <Check className="h-3.5 w-3.5 text-muted-foreground" />
    );

    useEffect(() => {
        if (isEditing) {
            setEditText(message.text || "");
            setTimeout(() => editInputRef.current?.focus(), 0);
        }
    }, [isEditing, message.text]);

    const handleReply = () => {
        setReplyTo(message);
    };

    const handleEdit = () => {
        const trimmed = editText.trim();
        if (!trimmed || trimmed === message.text) {
            setIsEditing(false);
            return;
        }
        editMessage(message._id, trimmed);
        cancelEdit();
        // setIsEditing(false)
    };

    const handleDeleteMe = () => deleteForMe(message._id);
    const handleDeleteAll = () => deleteForEveryone(message._id);

    if (isDeleted) {
        return (
            <div className={cn("flex mb-1", isMine ? "justify-end" : "justify-start")}>
                <div className="px-3 py-2 text-xs italic bg-muted rounded-lg text-muted-foreground">
                    This message was deleted
                </div>
            </div>
        );
    }
    const cancelEdit = () => {
        setIsEditing(false);
        setEditText(message.text || "");
    };

    console.log(message)

    return (
        <div className={cn("flex group mb-1", isMine ? "justify-end" : "justify-start")}>
            <div className="relative max-w-[75%]">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild disabled={isEditing}>
                        <div
                            className={cn(
                                "px-3.5 py-2 rounded-2xl text-sm cursor-pointer transition-shadow hover:shadow-md",
                                isMine
                                    ? "bg-chat-sent text-chat-sent-fg rounded-br-md"
                                    : "bg-chat-received text-chat-received-fg rounded-bl-md"
                            )}
                        >
                            {message.mediaUrl && message.type !== "text" && (
                                <OptimizedMedia
                                    type={message.type}
                                    mediaUrl={message.mediaUrl}
                                    isMine={isMine}
                                />
                            )}
                            {isThinking ? (
                                <p className="italic text-purple-500">🤖 Thinking...</p>
                            ) :
                                isEditing ? (
                                    <div className="px-3.5 py-2 rounded-2xl bg-chat-sent text-chat-sent-fg" >
                                        <input
                                            ref={editInputRef}
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            onKeyDown={(e) => {
                                                e.stopPropagation();

                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    handleEdit();
                                                }

                                                if (e.key === "Escape") cancelEdit();
                                            }}
                                            className="border rounded px-2 py-1 text-sm w-full text-black"
                                        />

                                        <div className="flex gap-2 mt-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEdit();
                                                }}
                                                className="text-xs px-2 py-1 rounded bg-green-500 text-white"
                                            >
                                                Save
                                            </button>

                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    cancelEdit();
                                                }}
                                                className="text-xs px-2 py-1 rounded border"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>

                                ) : (
                                    <>
                                        {/* REPLY PREVIEW */}
                                        {message.replyTo && (
                                            <div className="mb-1 px-2 py-1 bg-muted rounded text-xs border-l-2 border-primary">
                                                <p className="text-[11px] text-primary font-semibold">
                                                    Reply
                                                </p>

                                                <p className="text-[11px] truncate text-muted-foreground">
                                                    {message.replyTo.text || "Media"}
                                                </p>
                                            </div>
                                        )}
                                        <MessageContent message={message} isAI={isAI} />
                                    </>
                                )}
                            <div className={cn("flex items-center gap-1 mt-1", isMine ? "justify-end" : "justify-start")}>
                                <span className={cn("text-[10px]", isMine ? "text-chat-sent-fg/60" : "text-muted-foreground")}>
                                    {new Date(message.createdAt).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </span>
                                {message.isEdited && (
                                    <span className={cn("text-[10px]", isMine ? "text-chat-sent-fg/60" : "text-muted-foreground")}>· edited</span>
                                )}
                                {isMine && statusIcon}
                            </div>
                        </div>
                    </DropdownMenuTrigger>

                    {!isEditing && <DropdownMenuContent side={isMine ? "left" : "right"} align="start">
                        <DropdownMenuItem onClick={() => setShowReactions(true)}>
                            <Smile className="h-4 w-4 mr-2" /> React
                        </DropdownMenuItem>

                        <DropdownMenuItem onClick={handleReply}>
                            <Reply className="h-4 w-4 mr-2" /> Reply
                        </DropdownMenuItem>

                        {isMine && (
                            <DropdownMenuItem onClick={() => setIsEditing(true)}>
                                <Edit3 className="h-4 w-4 mr-2" /> Edit
                            </DropdownMenuItem>
                        )}

                        <DropdownMenuItem onClick={handleDeleteMe}>
                            <Trash2 className="h-4 w-4 mr-2" /> Delete for me
                        </DropdownMenuItem>

                        {isMine && (
                            <DropdownMenuItem className="text-destructive" onClick={handleDeleteAll}>
                                <Trash2 className="h-4 w-4 mr-2" /> Delete for everyone
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>}
                </DropdownMenu>

                {Object.values(reactions).some((users) => users.length > 0) && (
                    <div className={cn("flex gap-0.5 mt-0.5", isMine ? "justify-end" : "justify-start")}>
                        {Object.entries(reactions)
                            .filter(([_, users]) => users.length > 0)
                            .map(([emoji, users]) => (
                                <span
                                    key={emoji}
                                    className="bg-card border border-border rounded-full px-1.5 py-0.5 text-xs shadow-sm"
                                >
                                    {emoji} {users.length}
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
        </div >
    );
};
