import { serveStatic } from "hono/bun";

import type { Hono } from "hono";

const isApiPath = (path: string) => path === "/api" || path.startsWith("/api/");

/**
 * In production the server also serves the built client from 'distDir'.
 * A page path that is not a file gets index.html, so the React app can load;
 * API paths never do, so an unknown API route still answers with a JSON 404.
 */
export const serveClient = (app: Hono, distDir: string) => {
  const serveIndex = serveStatic({ root: distDir, path: "index.html" });

  app.use("*", serveStatic({ root: distDir }));
  app.use("*", (c, next) =>
    isApiPath(c.req.path) ? next() : serveIndex(c, next),
  );
};
