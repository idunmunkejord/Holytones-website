"use client";

import { useSyncExternalStore } from "react";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

// Visitors who have turned on data saving, are on a very slow connection, or have
// asked their device for less motion get only the still image, so the video is never downloaded.
function shouldShowVideo() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (connection?.saveData) return false;
  if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return false;
  if (window.matchMedia("(prefers-reduced-data: reduce)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return true;
}

// The settings rarely change while a page is open, so there is nothing to listen for.
const subscribe = () => () => {};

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
  // On the server, and before the page is interactive, this is false, so only the image is sent.
  const showVideo = useSyncExternalStore(subscribe, shouldShowVideo, () => false);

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
