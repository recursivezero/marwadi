# Marwadi Safar — मारवाड़ी सफर

A simple, full-screen Marwadi folk music player. Astro + React + TypeScript,
plain CSS (no framework), works on mobile and desktop.

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:8080>

## Add your songs (the only file you need to touch)

Open `src/data/tracks.ts`. It's a plain array:

```ts
{
  id: "kesariya-balam",
  title: "Kesariya Balam",
  titleHindi: "केसरिया बालम",
  artist: "Traditional Marwadi",
  src: "/audio/kesariya-balam.mp3",   // <- point this at your file
  cover: 1,                            // <- 1 to 6, picks a built-in pattern
}
```

You have two options for `src`:

**Option A — Cloudflare R2 (recommended for a real deploy)**

1. Create an R2 bucket, upload your mp3 files.
2. Either enable the bucket's public dev URL, or attach a custom domain to
   it (R2 → your bucket → Settings → Public Access).
3. Use the resulting URL directly as `src`, e.g.
   `"https://music.yourdomain.com/kesariya-balam.mp3"`.
4. R2 has no egress fees, so this is cheap to run even with regular
   listening traffic.

**Option B — Local files**

1. Drop the mp3 into `public/audio/`.
2. Reference it as `"/audio/your-file.mp3"`.
3. Fine for a handful of songs; for a lot of audio, R2 (or any CDN) keeps
   your deploy small.

Covers are generated mandala/bandhani patterns (no images needed) — just
cycle `cover` through 1–6. If you'd rather use a real photo, drop it in
`public/covers/` and set `cover: "/covers/your-image.jpg"`.

## Deploy

This is a fully static site (`output: "static"` in `astro.config.mjs`), so
any static host works.

**Cloudflare Pages**

1. Push this repo to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo.
3. Build command: `npm run build`, output directory: `dist`.
4. Deploy. If your audio also lives on R2, you can attach both to the same
   Cloudflare account/domain.

**Vercel / Netlify**

- Build command: `npm run build`
- Output directory: `dist`
- Framework preset: Astro (auto-detected)

## Structure

```
src/
  data/tracks.ts        # the playlist — edit this to add songs
  components/
    Background.astro    # static dusk-sky + dune background (no JS)
    Player.tsx           # play/pause/next/prev, seek bar, playlist drawer
    MandalaCover.tsx      # generated cover art
  styles/
    global.css           # design tokens (colors, fonts)
    player.css            # layout + component styles
  pages/index.astro       # the one page
public/
  audio/                  # optional local audio files
  favicon.svg
```

## Notes

- Playlist opens as a bottom sheet on mobile, a side panel on desktop —
  same component, CSS media query handles the switch.
- Autoplay policies: the first tap on Play is what starts audio — that's
  required by all mobile browsers, there's no way around it.
- No backend, no database, no build step beyond `astro build`. Just static
  files.
