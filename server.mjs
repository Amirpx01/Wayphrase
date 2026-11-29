import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import {
  DEFAULT_PROVIDER,
  providerUrl,
  rabatFootUrl,
  validateQuery,
} from "./lib/provider.mjs";

const base = resolve("out");
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
const provider = process.env.WAYPHRASE_ROUTER_URL || DEFAULT_PROVIDER;
const allowedOrigin = process.env.WAYPHRASE_CORS_ORIGIN;
const bins = new Map();
const cache = new Map();
let lastUpstream = 0;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".rsc": "text/x-component; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

function json(res, status, value, headers = {}) {
  res.writeHead(status, {
    "Content-Type": types[".json"],
    "Cache-Control": "no-store",
    ...headers,
  });
  return res.end(JSON.stringify(value));
}
function allowed(ip, now) {
  for (const [id, window] of bins) if (window.until <= now) bins.delete(id);
  if (bins.size >= 2500 && !bins.has(ip)) return false;
  const window = bins.get(ip) || { until: now + 60_000, count: 0 };
  bins.set(ip, window);
  return ++window.count <= 15;
}
async function routes(req, res, parameters) {
  const now = Date.now();
  if (!allowed(req.socket.remoteAddress || "unknown", now))
    return json(
      res,
      429,
      { error: "Too many requests" },
      { "Retry-After": "60" },
    );
  const query = validateQuery(parameters);
  if (!query)
    return json(res, 400, {
      error:
        "Choose two different locations in the selected city and a supported mode",
    });
  if (query.city === "rabat-sale" && !["all", "walk"].includes(query.mode))
    return json(res, 400, {
      error: "Rabat–Salé tram routes are planned in the app",
    });
  const key = `${query.city}/${query.from}/${query.to}/${query.mode}`;
  const saved = cache.get(key);
  if (saved && saved.until > now) return json(res, 200, saved.result);
  if (now - lastUpstream < 1000)
    return json(
      res,
      429,
      { error: "Please retry in a moment" },
      { "Retry-After": "1" },
    );
  lastUpstream = now;
  try {
    const endpoint =
      query.city === "rabat-sale"
        ? rabatFootUrl(query, process.env.WAYPHRASE_RABAT_FOOT_URL || undefined)
        : providerUrl(query, provider);
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/json",
        "User-Agent": "Wayphrase Lisbon Pilot/1.0",
      },
    });
    if (!response.ok) throw new Error("Routing service unavailable");
    const result = await response.json();
    if (cache.size >= 100) cache.delete(cache.keys().next().value);
    cache.set(key, { until: now + 30_000, result });
    return json(res, 200, result);
  } catch {
    return json(res, 503, {
      error: "The routing provider is temporarily unavailable",
    });
  }
}

createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "geolocation=(self), camera=(), microphone=()",
  );
  try {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname === "/api/routes") {
      if (allowedOrigin && req.headers.origin === allowedOrigin) {
        res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
        res.setHeader("Vary", "Origin");
      }
      if (req.method !== "GET")
        return json(res, 405, { error: "Use GET" }, { Allow: "GET" });
      return await routes(req, res, url.searchParams);
    }
    if (!["GET", "HEAD"].includes(req.method))
      return json(
        res,
        405,
        { error: "Use GET or HEAD" },
        { Allow: "GET, HEAD" },
      );
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.includes("\\") || pathname.includes("\0"))
      return json(res, 400, { error: "Invalid path" });
    const file = resolve(
      base,
      pathname === "/" ? "index.html" : `.${pathname}`,
    );
    if (!file.startsWith(`${base}${sep}`))
      return json(res, 404, { error: "Page not found" });
    const info = await stat(file).catch(() => undefined);
    if (!info?.isFile()) return json(res, 404, { error: "Page not found" });
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Content-Length": info.size,
      "Cache-Control": pathname.startsWith("/_next/static/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });
    if (req.method === "HEAD") return res.end();
    return createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
  } catch {
    if (!res.headersSent) json(res, 400, { error: "Invalid request" });
    else res.destroy();
  }
}).listen(port, host, () => console.log(`Local: http://${host}:${port}`));
