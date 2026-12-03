// Casandra — Panel de ajustes (⚙).
import { $, esc, fmt } from "./core.js";
import { applyUiScale, saveSettings, settings, state } from "./state.js";
import { PALETTES, PHASE_NAME, applyTheme, dayPhase, luxToSlider, resetLuxPhase, roomLight, sliderToLux } from "./theme.js";

// ───────── panel de ajustes ─────────
function renderPhaseInfo() {
  const sun = state.ha?.sun;
  const { phase, by, lx } = dayPhase();
  const light = roomLight();
  let txt = `Ahora: <b>${PHASE_NAME[phase]}</b>`;
  if (by === "lux") txt += ` · ${fmt.num(lx)} lx en la habitación`;
  else if (sun) txt += sun.state === "above_horizon" ? ` · el sol se pone a las ${fmt.time(sun.next_setting)}` : ` · amanece a las ${fmt.time(sun.next_rising)}`;
  else txt += " · sin datos del sol, uso el reloj";
  if (settings.source === "lux" && by !== "lux") txt += " · el sensor no da lectura, uso el sol";
  if (phase === "night" && settings.auto) txt += light ? ` · la luz está ${light.on ? "encendida" : "apagada"}` : "";
  $("phase-info").innerHTML = txt;
  const sensor = state.ha?.lux?.find((x) => x.id === settings.lux);
  $("lux-now").innerHTML = !settings.lux ? "Elige un sensor para ver su lectura."
    : sensor?.value != null ? `Lectura actual: <b>${fmt.num(sensor.value)} lx</b>`
    : "Este sensor ahora no da lectura (¿dispositivo desconectado?).";
}
function renderSettings() {
  $("set-auto").checked = settings.auto;
  $("field-room").classList.toggle("disabled", !settings.auto);
  $("field-source").classList.toggle("disabled", !settings.auto);
  $("field-lux").hidden = settings.source !== "lux";
  $("field-lux").classList.toggle("disabled", !settings.auto);
  document.querySelectorAll('input[name="source"]').forEach((r) => (r.checked = r.value === settings.source));
  const luxSensors = state.ha?.lux || [];
  $("set-lux").innerHTML = `<option value="">Elige un sensor…</option>` + luxSensors.map((x) =>
    `<option value="${esc(x.id)}">${esc(x.name)}${x.area ? ` · ${esc(x.area)}` : ""}${x.value == null ? " (sin lectura)" : ` · ${fmt.num(x.value)} lx`}</option>`).join("")
    + (luxSensors.length ? "" : `<option value="" disabled>No hay sensores de luminosidad en Home Assistant</option>`);
  $("set-lux").value = settings.lux;
  $("set-evening").value = luxToSlider(settings.eveningLux);
  $("set-night").value = luxToSlider(settings.nightLux);
  $("out-evening").textContent = `${settings.eveningLux} lx`;
  $("out-night").textContent = `${settings.nightLux} lx`;
  renderPalettes();
  document.querySelectorAll('input[name="scale"]').forEach((r) => (r.checked = Number(r.value) === Number(settings.uiScale)));
  renderScaleInfo();
  $("set-lite").checked = !!settings.lite;
  const app = window.CasandraApp;
  $("field-app").hidden = !app;
  $("field-getapp").hidden = !!app || !/Android/i.test(navigator.userAgent);
  if (app) {
    $("set-dim").checked = settings.dimNight;
    try { $("set-launcher").checked = !!app.isLauncher(); } catch {}
  }
  const sel = $("set-room");
  const rooms = state.ha?.rooms || [];
  const groups = new Map();
  for (const r of rooms) {
    const g = r.area || "Sin habitación";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(r);
  }
  let html = `<option value="">Ninguna: solo la hora</option>`;
  for (const [g, list] of groups) {
    html += `<optgroup label="${esc(g)}">` + list.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}${r.domain === "light" ? "" : ` (${esc(r.domain)})`}</option>`).join("") + `</optgroup>`;
  }
  if (settings.room && !rooms.some((r) => r.id === settings.room)) html += `<option value="${esc(settings.room)}">${esc(settings.room)} (no encontrada)</option>`;
  sel.innerHTML = html;
  sel.value = settings.room;
  renderPhaseInfo();
}
$("open-settings").addEventListener("click", () => { renderSettings(); $("settings").showModal(); });
$("settings").addEventListener("click", (e) => { if (e.target === $("settings")) $("settings").close(); });
$("set-auto").addEventListener("change", (e) => { settings.auto = e.target.checked; saveSettings(); renderSettings(); applyTheme(); });
$("set-room").addEventListener("change", (e) => { settings.room = e.target.value; saveSettings(); applyTheme(); renderPhaseInfo(); });
document.querySelectorAll('input[name="source"]').forEach((r) => r.addEventListener("change", () => { settings.source = r.value; resetLuxPhase(); saveSettings(); renderSettings(); applyTheme(); }));
$("set-lux").addEventListener("change", (e) => { settings.lux = e.target.value; resetLuxPhase(); saveSettings(); renderPhaseInfo(); applyTheme(); });
for (const [id, key] of [["set-evening", "eveningLux"], ["set-night", "nightLux"]]) {
  $(id).addEventListener("input", (e) => {
    settings[key] = sliderToLux(Number(e.target.value));
    if (settings.nightLux > settings.eveningLux) { // la noche siempre por debajo del atardecer
      if (key === "nightLux") settings.eveningLux = settings.nightLux; else settings.nightLux = settings.eveningLux;
    }
    $("out-evening").textContent = `${settings.eveningLux} lx`;
    $("out-night").textContent = `${settings.nightLux} lx`;
    $("set-evening").value = luxToSlider(settings.eveningLux);
    $("set-night").value = luxToSlider(settings.nightLux);
    resetLuxPhase(); saveSettings(); renderPhaseInfo(); applyTheme();
  });
}
const SLOT_NAME = { day: "Por el día", evening: "Por la tarde", night: "Por la noche", fixed: "Siempre" };
function renderPalettes() {
  const slots = settings.auto ? ["day", "evening", "night"] : ["fixed"];
  $("palette-rows").innerHTML = slots.map((slot) => {
    const current = slot === "fixed" ? settings.fixed : settings.palettes[slot];
    const swatches = Object.entries(PALETTES).map(([k, p]) =>
      `<button type="button" class="swatch${k === current ? " on" : ""}" data-slot="${slot}" data-pal="${k}" title="${esc(p.name)}" aria-label="${esc(p.name)}"
        style="--sw-bg:${p.bg};--sw-card:${p.card};--sw-accent:${p.accent};--sw-blob:${p.blob}"><i></i></button>`).join("");
    return `<div class="pal-row"><span class="pal-label">${SLOT_NAME[slot]} <b>· ${esc(PALETTES[current]?.name ?? "")}</b></span><div class="swatches">${swatches}</div></div>`;
  }).join("");
}
$("palette-rows").addEventListener("click", (e) => {
  const b = e.target.closest(".swatch");
  if (!b) return;
  if (b.dataset.slot === "fixed") settings.fixed = b.dataset.pal;
  else settings.palettes = { ...settings.palettes, [b.dataset.slot]: b.dataset.pal };
  saveSettings(); renderPalettes(); applyTheme();
});
$("set-lite").addEventListener("change", (e) => {
  settings.lite = e.target.checked; saveSettings();
  document.documentElement.classList.toggle("lite", settings.lite);
});
$("set-dim").addEventListener("change", (e) => { settings.dimNight = e.target.checked; saveSettings(); applyTheme(); });
$("set-launcher").addEventListener("change", (e) => { try { window.CasandraApp.setLauncher(e.target.checked); } catch {} });
$("app-url").addEventListener("click", () => { try { window.CasandraApp.changeUrl(); } catch {} });
$("app-exit").addEventListener("click", () => { try { window.CasandraApp.exit(); } catch {} });

// Si el tema cambia con el panel abierto, se actualiza el texto de la fase
document.addEventListener("casandra:theme", () => { if ($("settings").open) renderPhaseInfo(); });

// Tamaño de la interfaz
function renderScaleInfo() {
  $("scale-info").textContent = `Ahora la pantalla equivale a ${Math.round(innerWidth)} × ${Math.round(innerHeight)} puntos.` +
    (innerWidth >= 1080 && innerWidth > innerHeight ? " Cabe el diseño de 3 columnas." : " Por debajo de 1080 de ancho se usa el diseño apilado.");
}
document.querySelectorAll('input[name="scale"]').forEach((r) => r.addEventListener("change", () => {
  settings.uiScale = Number(r.value); saveSettings(); applyUiScale();
  setTimeout(renderScaleInfo, 300); // la pantalla tarda un instante en recolocarse
}));
addEventListener("resize", () => { if ($("settings").open) renderScaleInfo(); });
