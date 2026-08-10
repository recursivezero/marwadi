/**
 * TRACK LIST — generated dynamically from public/audio.
 *
 * Drop new audio files into /public/audio and they will be picked up
 * automatically at build time.
 */

import fs from "fs";
import { fileURLToPath } from "url";

export interface Track {
  id: string;
  title: string;
  titleHindi?: string;
  artist: string;
  /** Direct URL to the audio file — Cloudflare R2, any CDN, or /audio/... */
  src: string;
  /** 1–6, picks a generated mandala pattern, or a path to a real image */
  cover: number | string;
}

const audioDir = fileURLToPath(new URL("../../public/audio", import.meta.url));

function normalizeId(filename: string) {
  return filename
    .replace(/\.[^.]+$/, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeTitle(filename: string) {
  const title = filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
  return title.replace(/\b\w/g, (char) => char.toUpperCase());
}

function toAudioUrl(filename: string) {
  return "/audio/" + encodeURIComponent(filename);
}

const audioFiles = fs
  .readdirSync(audioDir, { withFileTypes: true })
  .filter(
    (item) => item.isFile() && /\.(mp3|wav|ogg|m4a|aac)$/i.test(item.name),
  )
  .map((item) => item.name)
  .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

export const tracks: Track[] = audioFiles.map(
  (filename: string, index: number) => ({
    id: normalizeId(filename),
    title: normalizeTitle(filename),
    artist: "Traditional Marwadi",
    src: toAudioUrl(filename),
    cover: 1 + (index % 6),
  }),
);
