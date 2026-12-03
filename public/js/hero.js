// Casandra — Escena principal: saludo, frases, leyenda y cifras.
import { $, esc, fmt } from "./core.js";
import { phraseCtx, state, ui } from "./state.js";
import { buildGreeting, buildPhrases, pickPhrase } from "./phrases.js";
import { pickScene } from "./scenes.js";

// ───────── escena principal y estado general ─────────
function downServices() {
  return [["Home Assistant", state.ha], ["pi-web", state.pi], ["OmniRoute", state.omni]]
    .filter(([, r]) => r && r.configured !== false && !r.ok).map(([n]) => n);
}

// Frase bajo el saludo: rota cada 30 s; los sucesos de la casa la interrumpen un momento
const PHRASE_EVERY = 30_000, EVENT_HOLD = 25_000;
let lastPhrase = "", transientUntil = 0, phraseTimer;
function setStatus(text, isEvent = false) {
  const el = $("hero-status");
  if (el.textContent === text) return;
  el.classList.add("fade");
  setTimeout(() => { el.textContent = text; el.classList.toggle("event", isEvent); el.classList.remove("fade"); }, 700);
}
function nextPhrase() {
  if (Date.now() < transientUntil) return;
  if (![state.ha, state.pi, state.omni].every(Boolean)) return;
  const list = buildPhrases({ ha: state.ha, context: state.context, omni: state.omni, pi: state.pi, sys: state.sys, music: phraseCtx.music, down: downServices() });
  lastPhrase = pickPhrase(list, lastPhrase);
  setStatus(lastPhrase);
}
function showTransient(text) {
  if (!text) return;
  transientUntil = Date.now() + EVENT_HOLD;
  setStatus(text, true);
  clearTimeout(phraseTimer);
  phraseTimer = setTimeout(() => { transientUntil = 0; nextPhrase(); }, EVENT_HOLD);
}

function renderOverview() {
  const down = downServices();
  const loaded = [state.ha, state.pi, state.omni].every(Boolean);

  $("overall-pill").querySelector(".dot").className = `dot ${!loaded ? "" : down.length ? "warn" : "ok"}`;
  $("overall-text").textContent = !loaded ? "Conectando…" : down.length ? `${down.length} servicio${down.length > 1 ? "s" : ""} con problemas` : "Todo en orden";
  const g = buildGreeting({ owner: state.config?.owner, ha: state.ha });
  if ($("greeting").textContent !== g) $("greeting").textContent = g;
  if (loaded && !lastPhrase) nextPhrase(); // primera frase en cuanto hay datos

  const stats = [];
  const outdoor = /aemet|forecast|previs|weather|tiempo|exterior|outdoor|outside|fuera|feel|sensaci|dew|roc[ií]o|cpu|soc|processor/i;
  const temp = state.ha?.sensors?.find((s) => s.kind === "temperature" && !outdoor.test(`${s.id} ${s.name}`));
  if (temp) stats.push([`${temp.value}${temp.unit}`, "dentro de casa"]);
  else if (state.ha?.weather) stats.push([`${state.ha.weather.temperature}${state.ha.weather.unit || "°"}`, "fuera"]);
  if (state.ha?.ok) stats.push([state.ha.controls.filter((c) => c.on && !c.run).length, "cosas encendidas"]);
  if (state.omni?.today) stats.push([fmt.num(state.omni.today.requests), "peticiones IA"]);
  if (state.pi?.ok) stats.push([state.pi.active, state.pi.active === 1 ? "agente trabajando" : "agentes trabajando"]);
  if (stats.length < 4 && state.sys?.temp != null) stats.push([`${Math.round(state.sys.temp)}°`, "CPU de la Pi"]);
  $("hero-stats").innerHTML = stats.slice(0, 4).map(([b, s]) => `<li><b>${esc(b)}</b><span>${esc(s)}</span></li>`).join("");

}

// Leyenda de la escena: se elige una vez por arranque (como la escena) y no rota.
// Assist o la música la sustituyen mientras están activos; después vuelve la misma.
function restoreCaption() {
  ui.captionMood = "calm";
  $("scene-caption").textContent = ui.baseCaption;
}

function tickClock() {
  const d = new Date();
  $("clock").textContent = d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const day = d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  $("today").textContent = day.charAt(0).toUpperCase() + day.slice(1);
}

// Escena de la ilustración: se estrena una (que no haya salido) al cargar y cada vez que
// la tablet se enciende. Con animate, la anterior se funde antes de cambiar.
function showNewScene({ animate = false } = {}) {
  const scene = pickScene();
  const slot = $("scene-slot");
  const apply = () => {
    slot.innerHTML = scene.svg;
    document.body.classList.toggle("hide-orb", !!scene.hideOrb);
    ui.baseCaption = scene.captions[Math.floor(Math.random() * scene.captions.length)];
    if (ui.captionMood === "calm") $("scene-caption").textContent = ui.baseCaption;
    requestAnimationFrame(() => (slot.style.opacity = "")); // vuelve a mandar el CSS (Assist, música)
  };
  if (!animate) return apply();
  slot.style.transition = "opacity .5s ease";
  slot.style.opacity = "0";
  setTimeout(apply, 520);
}

export { showNewScene, PHRASE_EVERY, nextPhrase, renderOverview, restoreCaption, showTransient, tickClock };
