"use client";

import Image from "next/image";
import { useState } from "react";
import { savesData, useBrowserCheck } from "@/lib/save-data";

// A YouTube video that shows only its thumbnail and a play button until it is clicked. Nothing is
// loaded from YouTube itself (no player, no cookies) before the visitor chooses to play it, and the
// player then comes from youtube-nocookie.com. Visitors who save data get only a link to the video.
export default function YouTubeVideo({
  id,
  title,
  playLabel,
  linkLabel,
}: {
  id: string;
  title: string;
  playLabel: string;
  linkLabel: string;
}) {
  const [playing, setPlaying] = useState(false);
  // Null on the server and before the page is interactive: the box is sent without its thumbnail.
  const saving = useBrowserCheck(savesData);

  if (saving) {
    return (
      <a
        href={`https://www.youtube.com/watch?v=${id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="link-underline text-sm uppercase tracking-[0.18em] text-accent"
      >
        {linkLabel}
      </a>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden border border-border-soft bg-brown-dark">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${playLabel}: ${title}`}
          className="group absolute inset-0 h-full w-full cursor-pointer"
        >
          {saving === false && (
            <Image
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              fill
              unoptimized
              className="object-cover transition-opacity group-hover:opacity-90"
            />
          )}
          <span className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow-lg transition-transform group-hover:scale-110">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 h-7 w-7 fill-accent">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
