// Casandra — Tiempo real: conexión con HA y canal SSE hacia los navegadores.
import { createHaLive } from "./ha-live.mjs";
import { cfg } from "../config.mjs";
import { cache } from "../lib/util.mjs";

// ───────────────────────── Tiempo real (SSE) ─────────────────────────
const sseClients = new Set();
function broadcast(type, data) {
  const msg = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) res.write(msg);
}
const haLive = createHaLive({
  url: cfg.ha.url, token: cfg.ha.token,
  onEvent: (type, data) => {
    if (type === "ha") cache.delete("ha");
    broadcast(type, data);
  },
});
function sse(req, res) {
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive", "x-accel-buffering": "no" });
  res.write(`retry: 3000\nevent: assist\ndata: ${JSON.stringify(haLive.assist)}\n\n`);
  res.write(`event: music\ndata: ${JSON.stringify(haLive.music)}\n\n`);
  sseClients.add(res);
  // latido con nombre: el navegador lo usa para saber que el canal sigue vivo
  const ping = setInterval(() => res.write(`event: ping\ndata: ${Date.now()}\n\n`), 20_000);
  req.on("close", () => { clearInterval(ping); sseClients.delete(res); });
}

export { haLive, sse, sseClients };
