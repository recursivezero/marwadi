import partytown from "@astrojs/partytown";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

const isProd = process.env.NODE_ENV === "production";


export default defineConfig({
  site: "https://marwadi.abcdkbd.com",
  integrations: [react(),
  ...(isProd
    ? [
      partytown({
        config: {
          forward: ["dataLayer.push"]
        }
      })
    ]
    : []),
  sitemap(),
  ],
  output: "static",
  build: {
    format: "directory"
  },
  prefetch: {
    prefetchAll: true
  },
  devToolbar: {
    enabled: false,
  },
  server: {
    port: 8080,
  },
});
