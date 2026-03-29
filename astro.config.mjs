// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import { cloudflareCache } from "./src/lib/cloudflareCache.config";

export default defineConfig({
  output: "server",
  adapter: cloudflare(),
  experimental: {
    cache: {
      provider: cloudflareCache(),
    },
  },
});
