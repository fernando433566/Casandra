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
    uiScale: 1,                                                    // tamaño de la interfaz (1 = 100 %)
  },
  JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"),
);
if (settings.manual && !settings.fixedMigrated) { settings.fixed = settings.manual; settings.fixedMigrated = true; }
document.documentElement.classList.toggle("lite", !!settings.lite);

// Tamaño de la interfaz: escala la "viewport". Una tablet con densidad 2× se comporta como
// una pantalla pequeña; al 75 % gana sitio para el diseño de 3 columnas. Los ordenadores lo
// ignoran (ahí se usa el zoom del navegador).
function applyUiScale(scale = settings.uiScale) {
  const s = Number(scale) > 0 ? Number(scale) : 1;
  document.querySelector('meta[name="viewport"]').content =
    `width=device-width, initial-scale=${s}, minimum-scale=${s}, maximum-scale=${s}, viewport-fit=cover`;
}
applyUiScale();
const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

// Estado de la interfaz compartido entre módulos (las importaciones ES son de solo lectura)
const ui = { captionMood: "calm", baseCaption: "" };
// Contexto de las frases (qué suena, última presencia…)
const phraseCtx = {};

export { applyUiScale, phraseCtx, saveSettings, settings, state, ui };
