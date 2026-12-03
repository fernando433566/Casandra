// Casandra — Tarjeta «Agentes»: sesiones de pi-web.
import { $, emptyBox, esc, fmt, paint, unavailable } from "../core.js";

// ───────── pi-web ─────────
function renderPi(r) {
  const body = $("pi-body");
  if (!r?.ok) { paint(body, unavailable(r, "pi-web")); return; }
  $("pi-sub").textContent = `pi-web${r.components[0]?.version ? ` ${r.components[0].version}` : ""}${r.piVersion ? ` · pi ${r.piVersion}` : ""}`;
  let html = `<div class="stats">
    <div class="stat"><b>${r.active}</b><span>${r.active === 1 ? "sesión activa" : "sesiones activas"}</span></div>
    <div class="stat"><b>${r.projects.length}</b><span>proyectos</span></div>
    <div class="stat"><b>${r.sessionsTotal}</b><span>sesiones</span></div>
  </div>`;
  if (r.recent.length) {
    html += `<p class="section-label">Actividad reciente</p><ul class="list">`;
    const now = Date.now();
    for (const s of r.recent.slice(0, 6)) {
      const live = now - Date.parse(s.modified) < 15 * 60_000;
      html += `<li class="${live ? "live" : ""}"><span class="dot ${live ? "ok" : "off"}"></span>
        <span class="grow" title="${esc(s.name)}">${esc(s.name)}</span><span class="tag">${esc(s.project)}</span>
        <span class="meta">${fmt.ago(s.modified)}</span></li>`;
    }
    html += `</ul>`;
  } else {
    html += `<p class="section-label">Actividad reciente</p>` + emptyBox("Escritorio despejado", "No hay sesiones de agentes todavía. Abre pi-web para empezar una.");
  }
  if (r.projects.length) {
    html += `<p class="section-label">Proyectos</p><ul class="list">`;
    for (const p of r.projects) html += `<li><span class="grow">${esc(p.name)}</span><span class="meta">${p.sessions} ${p.sessions === 1 ? "sesión" : "sesiones"}</span></li>`;
    html += `</ul>`;
  }
  if (r.components.length) {
    html += `<p class="section-label">Componentes</p><div class="chips">`;
    for (const c of r.components) html += `<span class="chip"><span class="dot ${c.ok ? (c.stale ? "warn" : "ok") : "bad"}"></span>${esc(c.label)}${c.version ? ` · ${esc(c.version)}` : ""}</span>`;
    html += `</div>`;
  }
  paint(body, html);
}

export { renderPi };
