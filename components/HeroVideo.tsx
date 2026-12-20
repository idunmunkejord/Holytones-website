"use client";

import { prefersReducedMotion, savesData, useBrowserCheck } from "@/lib/save-data";

// Visitors who save data or have asked their device for less motion get only the still image,
// so the video is never downloaded.
const shouldShowVideo = () => !savesData() && !prefersReducedMotion();

// A muted looping video that starts as its still image. The video file is only
// attached in the browser, and only when the visitor's settings allow it.
export default function HeroVideo({
  src,
  poster,
  label,
  className = "absolute inset-0 h-full w-full object-cover",
}: {
  src: string;
  poster: string;
  label: string;
  className?: string;
}) {
  // Null on the server and before the page is interactive, so only the image is sent.
  const showVideo = useBrowserCheck(shouldShowVideo) === true;

  return (
    <video
      src={showVideo ? src : undefined}
      poster={poster}
      aria-label={label}
      autoPlay
      muted
      loop
      playsInline
      preload={showVideo ? "auto" : "none"}
      className={className}
    />
  );
}
