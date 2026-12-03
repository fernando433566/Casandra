// Casandra — Tema: fase del día (sol o luminosidad) y paleta elegida para cada momento.
import { $ } from "./core.js";
import { showTransient } from "./hero.js";
import { settings, state } from "./state.js";
import { themePhrase } from "./phrases.js";

// ───────── tema según la hora del día ─────────
const PHASE_NAME = { day: "Día", evening: "Atardecer", night: "Noche" };
// Muestras para el selector de paletas (los colores completos están en styles.css)
const PALETTES = {"day": {"name": "Cielo", "bg": "#a9dff7", "card": "#ffffff", "accent": "#1c9fe7", "blob": "#9adaf6", "ink": "#0b3558", "dark": false}, "evening": {"name": "Atardecer", "bg": "#f8c592", "card": "#fffaf4", "accent": "#ea7424", "blob": "#fbc48e", "ink": "#5a2710", "dark": false}, "rose": {"name": "Rosa", "bg": "#efc4d2", "card": "#fff8fa", "accent": "#d9668e", "blob": "#f4b6c8", "ink": "#4a2346", "dark": false}, "sage": {"name": "Salvia", "bg": "#c6dcc4", "card": "#fbfdf9", "accent": "#4a9466", "blob": "#a7cdac", "ink": "#22402e", "dark": false}, "sand": {"name": "Arena", "bg": "#eedfca", "card": "#fffcf6", "accent": "#c46a3d", "blob": "#e6caa8", "ink": "#3d2e22", "dark": false}, "night": {"name": "Noche", "bg": "#0e0a17", "card": "#1b1530", "accent": "#9c7cff", "blob": "#4a3889", "ink": "#ece6ff", "dark": true}, "ocean": {"name": "Océano", "bg": "#0a1c24", "card": "#12303a", "accent": "#4cc3d9", "blob": "#1f5866", "ink": "#e2f3f6", "dark": true}, "midnight": {"name": "Medianoche", "bg": "#070b16", "card": "#111a2e", "accent": "#5b8cff", "blob": "#22346a", "ink": "#e6ecff", "dark": true}};
const COOL = new Set(["day", "sage"]), WARM = new Set(["evening", "sand"]);

function sunPhase() {
  const sun = state.ha?.sun;
  if (!sun || sun.elevation == null) {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    return h >= 7.5 && h < 17.5 ? "day" : h >= 17.5 && h < 19.5 ? "evening" : "night";
  }
  const el = Number(sun.elevation);
  if (sun.state === "above_horizon") return !sun.rising && el < 10 ? "evening" : "day"; // hora dorada
  if (!sun.rising && el > -6) return "evening"; // crepúsculo tras la puesta
  if (sun.rising && el > -6) return "day";      // amanecer
  return "night";
}
// Luminosidad: escala logarítmica en los deslizadores (0–100 → 0–2000 lx)
const sliderToLux = (v) => Math.round(10 ** ((v / 100) * 3.3)) - 1;
const luxToSlider = (lx) => Math.round((Math.log10(lx + 1) / 3.3) * 100);
function luxReading() {
  if (!settings.lux) return null;
  const s = state.ha?.lux?.find((x) => x.id === settings.lux);
  return s && s.value != null ? s.value : null;
}
// Con un margen del 20 % para que no parpadee cuando la luz ronda el umbral
let luxPhaseState = null;
function luxPhase(lx) {
  const E = settings.eveningLux, N = Math.min(settings.nightLux, settings.eveningLux), m = 1.2;
  let p = luxPhaseState ?? (lx >= E ? "day" : lx >= N ? "evening" : "night");
  if (p === "day" && lx < E) p = lx < N ? "night" : "evening";
  else if (p === "evening") { if (lx > E * m) p = "day"; else if (lx < N) p = "night"; }
  else if (p === "night" && lx > N * m) p = lx > E * m ? "day" : "evening";
  return (luxPhaseState = p);
}
function dayPhase() {
  if (settings.source === "lux") {
    const lx = luxReading();
    if (lx != null) return { phase: luxPhase(lx), by: "lux", lx };
  }
  return { phase: sunPhase(), by: "sun" };
}

function roomLight() {
  if (!settings.room) return null;
  return state.ha?.rooms?.find((r) => r.id === settings.room) ?? null;
}
const validPalette = (k, fallback) => (PALETTES[k] ? k : fallback);
// Devuelve la fase real del día (para el sol, la luna y las estrellas) y la paleta elegida para ella
function currentTheme() {
  const { phase } = dayPhase();
  if (!settings.auto) return { phase, palette: validPalette(settings.fixed, "day") };
  // De noche, la paleta nocturna solo con la luz de la habitación apagada; si está encendida, la de la tarde
  const slot = phase === "night" && roomLight()?.on ? "evening" : phase;
  return { phase, palette: validPalette(settings.palettes?.[slot], slot) };
}
let themeReady = false, shiftTimer, viaTimer, targetTheme = null, lastPhase = null;
function setThemeAttr(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]').content = PALETTES[t].bg;
}
function applyTheme() {
  const { phase, palette: theme } = currentTheme();
  document.documentElement.dataset.phase = phase;
  if (targetTheme !== theme) {
    const from = targetTheme;
    targetTheme = theme;
    clearTimeout(viaTimer);
    // Entre una paleta clara fría y una cálida se pasa por el rosa (como el cielo), no por el gris
    const crossing = (COOL.has(from) && WARM.has(theme)) || (WARM.has(from) && COOL.has(theme));
    if (themeReady && crossing) {
      setThemeAttr("rose");
      viaTimer = setTimeout(() => setThemeAttr(targetTheme), 2000);
    } else setThemeAttr(theme);
    if (themeReady) {
      // la mancha respira mientras la paleta se funde (4 s)
      document.body.classList.add("theme-shift");
      clearTimeout(shiftTimer);
      shiftTimer = setTimeout(() => document.body.classList.remove("theme-shift"), 4200);
    }
  }
  if (themeReady && lastPhase && phase !== lastPhase && settings.auto) showTransient(themePhrase(phase));
  lastPhase = phase;
  // Hasta tener datos de HA (o que falle), la fase sale del reloj: ese primer ajuste no se anima ni se comenta
  if (state.ha && !themeReady) requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("boot")));
  themeReady = !!state.ha;
  // App de la tablet: brillo bajo de noche
  if (window.CasandraApp?.setBrightness) {
    try { window.CasandraApp.setBrightness(settings.dimNight && phase === "night" && !roomLight()?.on ? 0.08 : -1); } catch {}
  }
  // Aviso para quien lo necesite (p. ej. el panel de ajustes abierto), sin depender de él
  document.dispatchEvent(new Event("casandra:theme"));
}

function resetLuxPhase() { luxPhaseState = null; }

export { PALETTES, PHASE_NAME, applyTheme, dayPhase, luxToSlider, resetLuxPhase, roomLight, sliderToLux };
