import type { CacheProviderFactory } from "astro";

/**
 * Minimal Cloudflare Cache API provider for Astro's experimental route caching.
 * @see https://docs.astro.build/en/reference/experimental-flags/route-caching/
 */
const cloudflareCacheProvider: CacheProviderFactory = (_config) => {
  return {
    name: "cloudflare",

    setHeaders(options) {
      const headers = new Headers();
      if (options.maxAge !== undefined) {
        let value = `max-age=${options.maxAge}`;
        if (options.swr !== undefined) {
          value += `, stale-while-revalidate=${options.swr}`;
        }
        headers.set("CDN-Cache-Control", value);
      }
      if (options.tags?.length) {
        headers.set("Cache-Tag", options.tags.join(","));
      }
      return headers;
    },

    async onRequest(context, next) {
      // REPRO: log whether waitUntil is available on context
      console.log(
        `[repro] typeof waitUntil = ${typeof (context as any).waitUntil}`,
      );
      // Expected: "function"
      // Actual:   "undefined"

      if (context.request.method !== "GET" || typeof caches === "undefined") {
        return next();
      }

      const cfCache = (caches as CacheStorage & { default: Cache }).default;
      const cached = await cfCache.match(context.request);

      if (cached) {
        const response = new Response(cached.body, {
          status: cached.status,
          statusText: cached.statusText,
          headers: new Headers(cached.headers),
        });
        response.headers.set("X-Cache-Status", "HIT");
        return response;
      }

      const response = await next();

      const cdnCacheControl = response.headers.get("CDN-Cache-Control");
      if (
        response.ok &&
        cdnCacheControl &&
        !response.headers.has("Set-Cookie")
      ) {
        const toCache = new Response(response.clone().body, {
          status: response.status,
          statusText: response.statusText,
          headers: new Headers(response.headers),
        });
        toCache.headers.set("Cache-Control", cdnCacheControl);

        // WORKAROUND: await directly because context.waitUntil is not available.
        // Desired: (context as any).waitUntil(cfCache.put(context.request, toCache))
        await cfCache.put(context.request, toCache);
      }

      return response;
    },

    async invalidate(_options) {},
  };
};

export default cloudflareCacheProvider;
