// Casandra — Tarjeta «Hogar»: información de la casa (solo lectura).
import { $, emptyBox, esc, paint, unavailable } from "../core.js";
import { state } from "../state.js";
import { WEATHER_ES } from "../phrases.js";

// ───────── Home Assistant ─────────
function renderHA(r) {
  const body = $("ha-body");
  if (!r?.ok) { paint(body, unavailable(r, "Home Assistant")); $("ha-sub").textContent = "Home Assistant"; return; }
  $("ha-sub").textContent = `${r.location || "Home Assistant"} · solo lectura`;
  const info = r.info || {};
  const o = info.outside || {};
  const f = state.context?.forecast?.today;
  const rain = f?.rainProb ?? state.context?.rainProb;
  let html = "";

  // Fuera
  if (o.temperature != null) {
    html += `<p class="section-label">Fuera</p><div class="readings">
      <div class="reading big"><b>${esc(Math.round(o.temperature * 10) / 10)}°</b><span>${esc(translateWeather(o.condition))}</span></div>
      ${o.feels != null ? `<div class="reading"><b>${esc(o.feels)}°</b><span>sensación</span></div>` : ""}
      ${f ? `<div class="reading"><b>${Math.round(f.max)}° / ${Math.round(f.min)}°</b><span>máx. / mín. hoy</span></div>` : ""}
      ${o.humidity != null ? `<div class="reading"><b>${esc(Math.round(o.humidity))}%</b><span>humedad</span></div>` : ""}
      ${rain != null ? `<div class="reading"><b>${Math.round(rain)}%</b><span>prob. de lluvia</span></div>` : ""}
      ${o.wind ? `<div class="reading"><b>${esc(o.wind)}</b><span>viento</span></div>` : ""}
    </div>`;
  }

  // Avisos (puertas abiertas, baterías bajas, problemas)
  if (info.alerts?.length) {
    html += `<p class="section-label">Avisos</p><ul class="list">` +
      info.alerts.map((a) => `<li><span class="dot ${a.kind === "problem" ? "bad" : "warn"}"></span><span class="grow">${esc(a.text)}</span></li>`).join("") + `</ul>`;
  }

  // Por habitaciones
  if (info.areas?.length) {
    html += `<p class="section-label">Por habitaciones</p>`;
    for (const room of info.areas) {
      html += `<div class="room"><div class="room-name">${esc(room.area)}${room.presence ? ` <span class="chip"><span class="dot ok"></span>hay alguien</span>` : ""}</div><div class="readings">` +
        room.readings.map((x) => `<div class="reading" title="${esc(x.name)}"><b>${esc(fmtReading(x))}</b><span>${esc(x.label.toLowerCase())}</span></div>`).join("") +
        `</div></div>`;
    }
  }

  // Aparatos y música
  if (info.devices?.length) {
    html += `<p class="section-label">Aparatos</p><ul class="list">`;
    for (const d of info.devices) {
      const what = d.kind === "media" ? `${esc(d.title || "Sonando")}${d.artist ? ` · ${esc(d.artist)}` : ""}` : esc(deviceState(d));
      html += `<li><span class="dot ${d.state === "error" ? "bad" : "ok"}"></span><span class="grow">${esc(d.name)}</span><span class="meta">${what}${d.battery != null ? ` · ${d.battery}%` : ""}</span></li>`;
    }
    html += `</ul>`;
  }

  // Quién está en casa y qué hay encendido (solo informativo)
  const on = r.controls.filter((c) => c.on && !c.run);
  if (r.people.length || on.length) {
    html += `<p class="section-label">Ahora en casa</p><div class="chips">`;
    for (const p of r.people) html += `<span class="chip"><span class="dot ${p.home ? "ok" : "off"}"></span>${esc(p.name)} · ${p.home ? "en casa" : p.state === "not_home" ? "fuera" : p.state === "unknown" ? "ubicación desconocida" : esc(p.state)}</span>`;
    for (const c of on.slice(0, 10)) html += `<span class="chip"><span class="dot ok"></span>${esc(c.name)}</span>`;
    if (on.length > 10) html += `<span class="chip">y ${on.length - 10} más</span>`;
    html += `</div>`;
  }
  paint(body, html || emptyBox("Todo tranquilo", "Home Assistant aún no tiene sensores que mostrar."));
}
const translateWeather = (s) => WEATHER_ES[s] || s;
function fmtReading(x) {
  const v = Math.abs(x.value) >= 100 ? Math.round(x.value) : Math.round(x.value * 10) / 10;
  return x.kind === "temperature" ? `${v}°` : x.kind === "humidity" ? `${v}%` : `${v} ${x.unit}`;
}
function deviceState(d) {
  return ({ cleaning: "limpiando", docked: "en su base", returning: "volviendo a la base", idle: "en reposo", paused: "en pausa",
    error: "con un problema", mowing: "cortando el césped", playing: "sonando" })[d.state] || d.state;
}

export { renderHA };
