interface Track {
  id: string;
  title: string;
  artist: string;
  src: string;
  cover: number;
}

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

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/tracks") {
      const tracks: Track[] = [];

      let cursor: string | undefined;

      do {
        const result = await env.MUSIC_BUCKET.list({
          prefix: "marwadi/",
          cursor
        });

        for (const object of result.objects) {
          const filename = object.key.replace(/^marwadi\//, "");

          if (!/\.(mp3|wav|ogg|m4a|aac)$/i.test(filename)) {
            continue;
          }

          tracks.push({
            id: normalizeId(filename),
            title: normalizeTitle(filename),
            artist: "Traditional Marwadi",
            src: `https://muzic.abcdkbd.com/${object.key.split("/").map(encodeURIComponent).join("/")}`,
            cover: 1 + (tracks.length % 6)
          });
        }

        cursor = result.truncated ? result.cursor : undefined;
      } while (cursor);

      tracks.sort((a, b) => a.title.localeCompare(b.title));

      return new Response(JSON.stringify(tracks), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
} satisfies ExportedHandler<Env>;
