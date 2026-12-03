// Casandra — Estado compartido: datos recibidos, ajustes de esta tablet y estado de la interfaz.

const state = { config: null, ha: null, context: null, omni: null, pi: null, sys: null, omniExpanded: false, assist: { state: "idle", last: null } };
// ───────── ajustes (se guardan en cada tablet) ─────────
const SETTINGS_KEY = "casandra.settings";
const settings = Object.assign(
  {
    auto: true, room: "", source: "sun", lux: "", eveningLux: 120, nightLux: 12,
    palettes: { day: "day", evening: "evening", night: "night" }, // paleta de cada momento
    fixed: "day",                                                  // paleta si no va según la hora
    lite: /Android [4-7]\./.test(navigator.userAgent),            // tablets antiguas: menos efectos
    dimNight: true,
  },
  JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"),
);
if (settings.manual && !settings.fixedMigrated) { settings.fixed = settings.manual; settings.fixedMigrated = true; }
document.documentElement.classList.toggle("lite", !!settings.lite);
const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

// Estado de la interfaz compartido entre módulos (las importaciones ES son de solo lectura)
const ui = { captionMood: "calm", baseCaption: "" };
// Contexto de las frases (qué suena, última presencia…)
const phraseCtx = {};

export { phraseCtx, saveSettings, settings, state, ui };
