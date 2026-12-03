// Casandra — Servidor HTTP: rutas de la API, ficheros estáticos y autenticación opcional.
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cfg } from "./config.mjs";
import { cached, errMsg, send } from "./lib/util.mjs";
import { haLive, sse, sseClients } from "./live/hub.mjs";
import { haContext, haSummary, musicArt } from "./sources/homeassistant.mjs";
import { omniSummary } from "./sources/omniroute.mjs";
import { piSummary } from "./sources/piweb.mjs";
import { systemSummary } from "./sources/system.mjs";

const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".apk": "application/vnd.android.package-archive", ".woff2": "font/woff2",
};


// ───────────────────────── HTTP ─────────────────────────
function authorized(req) {
  if (!cfg.password) return true;
  const m = /^Basic (.+)$/.exec(req.headers.authorization || "");
  if (!m) return false;
  const [u, ...rest] = Buffer.from(m[1], "base64").toString().split(":");
  return (!cfg.user || u === cfg.user) && rest.join(":") === cfg.password;
}

const routes = {
  "GET /api/config": async () => ({
    name: cfg.name, owner: cfg.owner,
    links: { ha: cfg.ha.public || null, pi: cfg.pi.public || null, omni: cfg.omni.public || null },
  }),
  "GET /api/ha": () => cached("ha", 4000, haSummary),
  "GET /api/context": () => cached("ctx", 5 * 60_000, haContext),
  "GET /api/piweb": () => cached("pi", 8000, piSummary),
  "GET /api/omniroute": () => cached("omni", 8000, omniSummary),
  "GET /api/system": () => cached("sys", 4000, systemSummary),
  "GET /healthz": async () => ({ ok: true }),
  // Diagnóstico de la conexión en vivo con HA y de Assist
  "GET /api/music": async () => haLive.music,
  "GET /api/assist": async () => ({
    connected: haLive.connected, connectedAt: haLive.connectedAt, lastEventAt: haLive.lastEventAt,
    reconnects: haLive.reconnects, lastError: haLive.lastError, browsers: sseClients.size,
    satellites: Object.fromEntries(haLive.satellites ?? []), assist: haLive.assist,
  }),
};

async function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, "Prohibido");
  try {
    const data = await fs.readFile(file);
    send(res, 200, data, {
      "content-type": MIME[path.extname(file)] || "application/octet-stream",
      // HTML, JS y CSS se revalidan siempre: así las tablets cogen la versión nueva al recargar
      "cache-control": /\.(html|js|css|webmanifest)$/.test(rel) ? "no-cache" : "public, max-age=3600",
    });
  } catch {
    send(res, 404, "No encontrado");
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname !== "/healthz" && !authorized(req)) {
    return send(res, 401, "Autenticación requerida", { "www-authenticate": `Basic realm="${cfg.name}"` });
  }
  if (req.method === "GET" && url.pathname === "/api/events") return sse(req, res);
  if (req.method === "GET" && url.pathname === "/api/music/art") return musicArt(url, res);
  const route = routes[`${req.method} ${url.pathname}`];
  if (route) {
    try {
      send(res, 200, await route(req));
    } catch (e) {
      const code = e.http || 502;
      send(res, code, { configured: true, ok: false, error: errMsg(e) });
    }
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Método no permitido");
  serveStatic(req, res, url.pathname);
});

server.listen(cfg.port, () => {
  console.log(`${cfg.name} escuchando en :${cfg.port}`);
  console.log(`  Home Assistant: ${cfg.ha.url || "—"}${cfg.ha.token ? " (con token)" : ""}`);
  console.log(`  pi-web:         ${cfg.pi.url || "—"}`);
  console.log(`  OmniRoute:      ${cfg.omni.url || "—"}${cfg.omni.token ? " (con token)" : ""}`);
});
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => server.close(() => process.exit(0)));
