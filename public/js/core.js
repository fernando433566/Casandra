// Casandra — Utilidades comunes: DOM, formato, llamadas a la API y piezas de las tarjetas.

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const fmt = {
  num: (n) => (n == null || isNaN(n) ? "—" : new Intl.NumberFormat("es-ES", { notation: n >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n)),
  money: (n) => (n == null || isNaN(n) ? "—" : new Intl.NumberFormat("es-ES", { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", maximumFractionDigits: n < 1 ? 3 : 2 }).format(n)),
  bytes: (b) => {
    if (b == null) return "—";
    const u = ["B", "KB", "MB", "GB", "TB"]; let i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return `${b.toFixed(i > 2 ? 1 : 0)} ${u[i]}`;
  },
  ago: (t) => {
    if (!t) return "";
    const ms = typeof t === "number" && t < 1e12 ? t * 1000 : Date.parse(t) || Number(t);
    const s = Math.round((Date.now() - ms) / 1000);
    if (isNaN(s)) return "";
    if (s < 45) return "ahora";
    if (s < 3600) return `hace ${Math.round(s / 60)} min`;
    if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
    if (s < 86400 * 30) return `hace ${Math.round(s / 86400)} d`;
    return new Date(ms).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  },
  time: (t) => (t ? new Date(t).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "—"),
  uptime: (s) => {
    if (!s) return "—";
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
    return d ? `${d} d ${h} h` : `${h} h ${Math.floor((s % 3600) / 60)} min`;
  },
};


async function api(path, opts) {
  const res = await fetch(path, opts);
  const body = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  if (!res.ok && body.ok !== false) body.ok = false;
  return body;
}

// ───────── piezas reutilizables ─────────
const knotSvg = `<svg viewBox="0 0 256 256" aria-hidden="true"><use href="#knot"/></svg>`;
function emptyBox(title, text, isError = false) {
  return `<div class="empty${isError ? " error" : ""}">${knotSvg}<p><b>${esc(title)}</b>${text}</p></div>`;
}
function unavailable(r, service) {
  if (!r) return `<div class="loading"></div>`;
  if (r.configured === false) return emptyBox(`${service} sin configurar`, esc(r.reason || ""));
  return emptyBox(`No consigo hablar con ${service}`, esc(r.error || "Error desconocido"), true);
}
// Último valor mostrado de cada anillo y barra: al refrescar, cada uno nace donde estaba
// y se desliza al valor nuevo (en vez de vaciarse y volver a llenarse desde cero)
const shown = new Map();
function gauge(label, pct, text, warnAt = 70, badAt = 88) {
  const p = Math.max(0, Math.min(100, pct ?? 0));
  const cls = pct == null ? "" : p >= badAt ? "bad" : p >= warnAt ? "warn" : "";
  const key = `g:${label.split(" · ")[0]}`;
  return `<div class="gauge">
    <svg viewBox="0 0 84 84"><g>
      <circle class="track" cx="42" cy="42" r="34"/>
      <circle class="val ${cls}" cx="42" cy="42" r="34" pathLength="100" data-key="${esc(key)}" data-pct="${p}" style="stroke-dasharray:${shown.get(key) ?? 0} 100"/>
    </g><text x="42" y="43">${esc(text)}</text></svg>
    <span>${esc(label)}</span></div>`;
}
function settle(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    root.querySelectorAll(".val[data-pct]").forEach((c) => {
      c.style.strokeDasharray = `${c.dataset.pct} 100`;
      shown.set(c.dataset.key, c.dataset.pct);
    });
    root.querySelectorAll(".bar-fill[data-w]").forEach((b) => {
      b.style.width = `${b.dataset.w}%`;
      shown.set(b.dataset.key, b.dataset.w);
    });
  }));
}
// Sustituye el contenido conservando la posición de scroll de la tarjeta
function paint(el, html) {
  const top = el.scrollTop;
  el.innerHTML = html;
  el.scrollTop = top;
  settle(el);
}
function setLink(id, url) {
  const a = $(id);
  if (url) { a.href = url; a.hidden = false; } else a.hidden = true;
}

export { $, api, emptyBox, esc, fmt, gauge, paint, setLink, shown, unavailable };
