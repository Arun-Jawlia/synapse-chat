import { useEffect, useState } from "react";

interface Props {
  file: File;
}

export const VideoThumbnail = ({ file }: Props) => {
  const [thumb, setThumb] = useState<string | null>(null);

  useEffect(() => {
    const video = document.createElement("video");
    video.src = URL.createObjectURL(file);
    video.currentTime = 1;

    video.onloadeddata = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      ctx?.drawImage(video, 0, 0);

      setThumb(canvas.toDataURL("image/png"));
    };
  }, [file]);

  if (!thumb) return null;

  return (
    <img
      src={thumb}
      alt="video preview"
      className="rounded-lg max-h-40 border"
    />
  );
};