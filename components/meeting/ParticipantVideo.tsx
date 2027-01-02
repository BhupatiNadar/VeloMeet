
"use client";

import { useEffect, useRef } from "react";

type ParticipantVideoProps = {
  stream: MediaStream | null;
  displayName: string;
  isLocal?: boolean;
};

export default function ParticipantVideo({
  stream,
  displayName,
  isLocal = false,
}: ParticipantVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    video.srcObject = stream;

    if (stream) {
      void video.play().catch((error: unknown) => {
        console.error("Video playback failed:", {
          displayName,
          isLocal,
          error,
        });
      });
    }

    return () => {
      video.srcObject = null;
    };
  }, [displayName, isLocal, stream]);

  const hasVideoTrack = stream?.getVideoTracks().some(
    (track) => track.enabled && track.readyState === "live"
  );

  return (
    <div className="relative aspect-video bg-gray-950 rounded-xl overflow-hidden">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className="w-full h-full object-cover"
      />

      {!hasVideoTrack && (
        <div className="absolute inset-0 flex items-center justify-center text-white">
          Camera unavailable
        </div>
      )}

      <div className="absolute bottom-3 left-3 bg-black/60 text-white px-3 py-1 rounded-lg text-sm">
        {displayName} {isLocal && "(You)"}
      </div>
    </div>
  );
}
