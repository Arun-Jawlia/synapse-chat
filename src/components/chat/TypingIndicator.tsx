import { cn } from "@/lib/utils";

export default function TypingIndicator({ isMine = false }: { isMine?: boolean }) {
    return (
        <div className={cn("flex mb-1", isMine ? "justify-end" : "justify-start")}>
            <div
                className={cn(
                    "px-3.5 py-2 rounded-2xl text-sm flex items-center gap-1.5",
                    isMine
                        ? "bg-chat-sent text-chat-sent-fg rounded-br-md"
                        : "bg-chat-received text-chat-received-fg rounded-bl-md"
                )}
            >
                <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 bg-current rounded-full animate-bounce" />
                </div>
            </div>
        </div>
    );
}