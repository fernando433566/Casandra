// Casandra — Arranque: carga de datos, canal en tiempo real y bucles de actualización.
import { renderAssist } from "./assist.js";
import { renderPi } from "./cards/agents.js";
import { renderHA } from "./cards/home.js";
import { renderSys } from "./cards/machine.js";
import { renderOmni } from "./cards/models.js";
import { $, api, setLink } from "./core.js";
import { PHRASE_EVERY, nextPhrase, renderOverview, showNewScene, showTransient, tickClock } from "./hero.js";
import { onMusic } from "./music.js";
import { phraseCtx, state, ui } from "./state.js";
import { applyTheme } from "./theme.js";
import { eventPhrase } from "./phrases.js";
import "./settings-panel.js"; // registra el panel de ajustes (⚙)

// ───────── datos y tiempo real ─────────
async function loadHA() { state.ha = await api("/api/ha").catch((e) => ({ ok: false, error: e.message })); renderHA(state.ha); applyTheme(); renderOverview(); }
async function loadOmni() { state.omni = await api("/api/omniroute").catch((e) => ({ ok: false, error: e.message })); renderOmni(state.omni); renderOverview(); }
async function loadContext() { state.context = await api("/api/context").catch(() => null); if (state.ha) renderHA(state.ha); }
async function loadPi() { state.pi = await api("/api/piweb").catch((e) => ({ ok: false, error: e.message })); renderPi(state.pi); renderOverview(); }
async function loadSys() { state.sys = await api("/api/system").catch((e) => ({ ok: false, error: e.message })); renderSys(state.sys); renderOverview(); }

let haReloadTimer, events = null, lastSse = Date.now();
function connectEvents() {
  if (events) events.close();
  const es = (events = new EventSource("/api/events"));
  lastSse = Date.now();
  es.addEventListener("ping", () => (lastSse = Date.now()));
  es.addEventListener("music", (e) => { lastSse = Date.now(); onMusic(JSON.parse(e.data)); });
  es.addEventListener("assist", (e) => {
    lastSse = Date.now();
    state.assist = JSON.parse(e.data);
    renderAssist();
  });
  es.addEventListener("ha", (e) => {
    lastSse = Date.now();
    const evt = JSON.parse(e.data);
    const { entity_id, state: st, kind } = evt;
    if (kind === "lux") {
      const s = state.ha?.lux?.find((x) => x.id === entity_id);
      if (s) { s.value = Number.isFinite(Number(st)) ? Number(st) : null; applyTheme(); }
      return;
    }
    // La luz de la habitación cambia el tema al instante, sin esperar a recargar
    const room = state.ha?.rooms?.find((r) => r.id === entity_id);
    if (room) { room.on = st === "on"; applyTheme(); }
    showTransient(eventPhrase(evt, phraseCtx));
    if (kind === "presence") return;
    clearTimeout(haReloadTimer);
    haReloadTimer = setTimeout(loadHA, 400);
  });
}

function every(fn, ms) {
  fn();
  setInterval(() => { if (!document.hidden) fn(); }, ms);
}

(async function init() {
  // Escena de este arranque: una que no haya salido todavía
  showNewScene();
  applyTheme();
  state.config = await api("/api/config").catch(() => ({}));
  if (state.config.name) { document.title = state.config.name; $("brand-name").textContent = state.config.name; }
  setLink("ha-link", state.config.links?.ha);
  setLink("pi-link", state.config.links?.pi);
  setLink("omni-link", state.config.links?.omni);
  tickClock(); setInterval(tickClock, 10_000);
  setInterval(applyTheme, 60_000);
  every(loadHA, 30_000); // el resto llega en tiempo real por /api/events
  every(loadOmni, 20_000);
  every(loadPi, 15_000);
  every(loadContext, 5 * 60_000);
  setInterval(nextPhrase, PHRASE_EVERY);
  every(loadSys, 6_000);
  connectEvents();
  // Vigilante: si el canal en vivo lleva un rato mudo (sin latidos), se reabre
  setInterval(() => { if (Date.now() - lastSse > 50_000) connectEvents(); }, 10_000);
  // Al encender la pantalla, escena nueva: la app Android avisa con «casandra:wake»; en un
  // navegador normal se usa la vuelta a la vista tras más de un minuto oculta.
  window.addEventListener("casandra:wake", () => showNewScene({ animate: true }));
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!window.CasandraApp && hiddenAt && Date.now() - hiddenAt > 60_000) showNewScene({ animate: true });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    loadHA(); loadSys();
    if (Date.now() - lastSse > 30_000) connectEvents();
  });
})();
