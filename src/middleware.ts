import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware((context, next) => {
  console.log(
    `[middleware] typeof context.waitUntil = ${typeof context.locals.cfContext.waitUntil}`,
  );

  return next();
});
