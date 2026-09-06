import { useEffect, useRef, useState } from "react";
import { Paperclip, Send, Smile, X } from "lucide-react";
import { useChatStore } from "@/store/chat.store";
import { socket } from "@/socket/socket";
import { uploadsApi } from "@/api/uploads.api";
import { VoiceRecorder } from "./VoiceRecorder";
import { MediaPreview } from "./MediaPreview";
import { useAuthStore } from "@/store/auth.store";

export const MessageInput = () => {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const {
    sendMessage,
    currentChat,
    sendAiMessage,
    replyTo,
    setReplyTo
  } = useChatStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileType, setFileType] = useState<"image" | "video" | "audio" | null>(null);
  const { user } = useAuthStore()

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const chatId = currentChat?._id;
  const isAiChat = currentChat?.type === "ai"
  const isMine = String(replyTo?.senderId?._id || replyTo?.senderId) === user?.id;

  const startTyping = () => {
    if (!chatId || isTypingRef.current || currentChat?.type === "ai") return;
    isTypingRef.current = true;
    socket.emit("typing:start", { chatId });
  };

  const stopTyping = () => {
    if (!chatId || !isTypingRef.current) return;
    isTypingRef.current = false;
    socket.emit("typing:stop", { chatId });
  };

  const handleTextChange = (value: string) => {
    setText(value);

    if (!value.trim()) {
      stopTyping();
      return;
    }

    startTyping();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(stopTyping, 1200);
  };

  const handleFileSelect = (f: File) => {
    if (preview) URL.revokeObjectURL(preview);

    const url = URL.createObjectURL(f);

    let type: "image" | "video" | "audio" | null = null;

    if (f.type.startsWith("image")) type = "image";
    else if (f.type.startsWith("video")) type = "video";
    else if (f.type.startsWith("audio")) type = "audio";

    setFile(f);
    setPreview(url);
    setFileType(type);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setFileType(null);
    setProgress(0);
  };


  const handleSend = async () => {
    console.log(chatId, text)
    if (!chatId) return;
    if (!text.trim() && !file) return;
    if (isAiChat) {
      if (!text.trim()) return;
      await sendAiMessage(text.trim());
      setText("");
      return;
    }
    stopTyping();

    try {
      // IMAGE MESSAGE
      if (file) {
        setUploading(true);

        await uploadsApi.sendMessageMedia(
          {
            chatId,
            file,
            caption: text.trim() || undefined,
          },
          setProgress,
        );

      }
      // TEXT MESSAGE
      else {
        sendMessage(text.trim(), replyTo?._id || null);
      }

      // reset UI
      setText("");
      removeFile();
      // 🔥 reset reply
      setReplyTo(null);
    } finally {
      setUploading(false);
    }
  };

  /* ------------------ CLEANUP ------------------ */

  useEffect(() => {
    return () => {
      stopTyping();
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [chatId]);


  return (
    <div className="p-3 border-t border-border bg-card">
      {preview && file && (
        <div className="mb-2 relative w-fit max-w-[220px]">
          <MediaPreview file={file} preview={preview} fileType={fileType!} />

          <button
            onClick={removeFile}
            className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full w-5 h-5"
          >
            ✕
          </button>

          {uploading && (
            <div className="mt-1 text-xs text-gray-500">
              Uploading… {progress}%
            </div>
          )}
        </div>
      )}
      {replyTo && ( 
        <div className="px-4 pt-3 pb-1 flex items-center gap-3 w-[100%]">
          <button
            onClick={() => setReplyTo(null)}
            className="h-7 w-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex-1 bg-muted rounded-xl px-3 py-2 border-l-4 border-primary break-words w-10">
            <p className="text-xs font-medium text-primary">
              Replying to {isMine ? "yourself" : replyTo?.senderId?.name || "message"}
            </p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{replyTo.text || "Media"}</p>
          </div>
        </div>
      )}
      <div className="flex items-end gap-2">
        <div className="flex items-center gap-0.5">
          <div>

            <button onClick={() => fileInputRef.current?.click()} disabled={uploading || isAiChat} className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <Paperclip className="h-5 w-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,audio/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileSelect(f);
              }}
            />
          </div>
          {/* <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || isAiChat}
            className="h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Video className="h-5 w-5" />
          </button> */}
          <VoiceRecorder
            onRecorded={(file) => handleFileSelect(file)}
          />
        </div>
        <div className="flex-1 relative">
          <textarea
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder={isAiChat ? "Ask AI something…" : "Type a message"}
            rows={1}
            className="w-full resize-none bg-muted rounded-xl px-4 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!uploading) handleSend();
              }
            }}
            disabled={uploading}
          />
          <button className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <Smile className="h-5 w-5" />
          </button>
        </div>
        <button
          className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
          onClick={handleSend}
          disabled={uploading || (!text.trim() && !file)}
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
};
