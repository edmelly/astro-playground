import type { CacheProviderConfig } from "astro";

export function cloudflareCache(): CacheProviderConfig {
  return {
    entrypoint: new URL("./cloudflareCache.provider.ts", import.meta.url),
  };
}
