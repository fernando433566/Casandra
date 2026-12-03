// Casandra — Utilidades: peticiones JSON, caché corta, mensajes de error y respuestas HTTP.

// ───────────────────────── utilidades ─────────────────────────
async function getJSON(url, { headers = {}, timeout = 6000, method = "GET", body } = {}) {
  const res = await fetch(url, {
    method, headers: { accept: "application/json", ...headers },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const cache = new Map();
function cached(key, ttlMs, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < ttlMs) return hit.p;
  const p = fn().catch((e) => { cache.delete(key); throw e; });
  cache.set(key, { t: Date.now(), p });
  return p;
}

const errMsg = (e) =>
  e?.status === 401 || e?.status === 403 ? "Token no válido o sin permisos"
  : e?.name === "TimeoutError" ? "No responde (timeout)"
  : e?.cause?.code === "ECONNREFUSED" ? "Conexión rechazada"
  : e?.message || "Error desconocido";

const pick = (o, ...keys) => { for (const k of keys) if (o?.[k] != null && o[k] !== "") return o[k]; };
const asArray = (x, ...keys) => Array.isArray(x) ? x : (keys.map((k) => x?.[k]).find(Array.isArray) ?? []);


function send(res, code, body, headers = {}) {
  const isObj = typeof body !== "string" && !Buffer.isBuffer(body);
  res.writeHead(code, {
    "content-type": isObj ? "application/json; charset=utf-8" : headers["content-type"] || "text/plain; charset=utf-8",
    "cache-control": "no-store", ...headers,
  });
  res.end(isObj ? JSON.stringify(body) : body);
}

export { asArray, cache, cached, errMsg, getJSON, pick, send };
