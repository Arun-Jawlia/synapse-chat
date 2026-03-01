import { VideoThumbnail } from "./VideoThumbnail";

interface Props {
    file: File;
    preview: string;
    fileType: string;
}

export const MediaPreview = ({ file, preview, fileType }: Props) => {
    if (fileType === "image") {
        return <img src={preview} className="max-h-32 rounded-lg border" />;
    }

    if (fileType === "video") {
        return <VideoThumbnail file={file} />;
    }

    if (fileType === "audio") {
        return (
            <div className="bg-muted px-3 py-2 rounded-lg border">
                <audio src={preview} controls />
            </div>
        );
    }

    return null;
};