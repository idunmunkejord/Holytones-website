// Holytones releases, read from lib/music-catalogue.json. New releases are added to that file by
// hand; scripts/sync-apple-music.mjs then fills in the Apple Music links. YouTube links
// (`youtubeUrl`) are added by hand, and `youtubeOnly` lists songs that are only on YouTube.
import catalogue from "@/lib/music-catalogue.json";
import type { Lang } from "@/lib/i18n";

// `url` is the Spotify link.
export type Song = {
  id: string;
  title: string;
  durationMs: number;
  url: string;
  appleMusicUrl?: string;
  youtubeUrl?: string;
};

// A song that is only on YouTube, not on Spotify or Apple Music.
type YouTubeOnlySong = {
  id: string;
  title: string;
  releaseDate: string;
  durationMs: number;
  youtubeUrl: string;
};

export type Release = {
  id: string;
  title: string;
  type: "album" | "single";
  releaseDate: string;
  url: string;
  appleMusicUrl?: string;
  cover: string;
  tracks: Song[];
};

// `url` (Spotify) is missing for a song that is only on YouTube.
export type ListedSong = Omit<Song, "url"> & { url?: string; releaseDate: string; releaseTitle: string };

// Newest first.
export const releases = (catalogue.releases as Release[])
  .slice()
  .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));

export const albums = releases.filter((release) => release.type === "album");
export const singles = releases.filter((release) => release.type === "single");

// Every song once, newest first, including the songs that are only on YouTube. A song released both
// as a single and on an album is listed with its newest release.
export const allSongs: ListedSong[] = (() => {
  const seen = new Set<string>();
  const songs: ListedSong[] = [];
  for (const release of releases) {
    for (const track of release.tracks) {
      const key = track.title.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      songs.push({ ...track, releaseDate: release.releaseDate, releaseTitle: release.title });
    }
  }
  for (const song of catalogue.youtubeOnly as YouTubeOnlySong[]) {
    const key = song.title.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    songs.push({ ...song, releaseTitle: song.title });
  }
  // A stable sort, so the songs of one album keep their order.
  return songs.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
})();

export function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatReleaseDate(date: string, lang: Lang = "en") {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(lang === "no" ? "nb-NO" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
