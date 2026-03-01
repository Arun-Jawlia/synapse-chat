import { useRef } from "react";
import { cn } from "@/lib/utils";
import { Play } from "lucide-react";

interface Props {
    type: "image" | "video" | "audio";
    mediaUrl: string;
    isMine: boolean;
}
const ImageMedia = ({ mediaUrl }: { mediaUrl: string }) => (
    <img
        src={mediaUrl}
        loading="lazy"
        className="rounded-xl mb-1.5 max-w-[260px] w-full object-cover cursor-pointer hover:opacity-90 transition"
    />
);

const VideoMedia = ({ mediaUrl }: { mediaUrl: string }) => {
    const videoRef = useRef<HTMLVideoElement | null>(null);

    const handleEnter = () => {
        if (!videoRef.current) return;
        videoRef.current.currentTime = 0;
        videoRef.current.play();
    };

    const handleLeave = () => {
        if (!videoRef.current) return;
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
    };

    return (
        <div
            className="relative cursor-pointer"
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
        >
            <video
                ref={videoRef}
                src={mediaUrl}
                muted
                loop
                playsInline
                preload="metadata"
                className="rounded-xl mb-1.5 max-w-[260px] w-full"
            />

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30 rounded-xl">
                <Play className="h-8 w-8 text-white" />
            </div>
        </div>
    );
};

const AudioMedia = ({ mediaUrl, isMine }: { mediaUrl: string; isMine: boolean }) => (
    <div
        className={cn(
            "px-3 py-2 rounded-xl mb-1.5 flex items-center gap-2",
            isMine ? "bg-chat-sent/20" : "bg-chat-received/20"
        )}
    >
        <audio src={mediaUrl} controls className="w-[200px] h-8" />
    </div>
);
export const OptimizedMedia = ({ type, mediaUrl, isMine }: Props) => {
    if (type === "image") return <ImageMedia mediaUrl={mediaUrl} />;
    if (type === "video") return <VideoMedia mediaUrl={mediaUrl} />;
    if (type === "audio") return <AudioMedia mediaUrl={mediaUrl} isMine={isMine} />;
    return null;
};