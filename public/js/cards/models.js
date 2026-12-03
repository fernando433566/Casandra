// Casandra — Tarjeta «Modelos»: uso de OmniRoute.
import { $, emptyBox, esc, fmt, paint, shown, unavailable } from "../core.js";
import { state } from "../state.js";

// ───────── OmniRoute ─────────
function renderOmni(r) {
  const body = $("omni-body");
  if (!r?.ok && !(r?.configured && r?.health)) { paint(body, unavailable(r, "OmniRoute")); return; }
  $("omni-sub").textContent = `OmniRoute · ${r.ok ? "en marcha" : r.health}`;
  if (!r.authed) {
    paint(body, emptyBox("El enrutador está en marcha", `${esc(r.reason || "")}<br>Configúralo en <code>.env</code> como <code>OMNIROUTE_TOKEN</code>.`));
    return;
  }
  let html = "";
  if (r.today) {
    html += `<div class="stats">
      <div class="stat"><b>${fmt.num(r.today.requests)}</b><span>peticiones</span></div>
      ${r.today.success != null ? `<div class="stat"><b>${Math.round(r.today.success)}%</b><span>con éxito</span></div>` : ""}
      <div class="stat"><b>${fmt.money(r.today.cost)}</b><span>coste</span></div>
    </div>`;
  }
  if (r.models?.length) {
    const max = Math.max(...r.models.map((m) => m.requests), 1);
    html += `<p class="section-label">Modelos en uso · ${fmt.num(r.today?.tokens)} tokens en 24 h</p><div class="bars">`;
    for (const m of r.models.slice(0, 6)) {
      html += `<div class="bar-row"><span class="name">${esc(m.model)} <small>${esc(m.provider)}</small></span>
        <span class="num">${fmt.num(m.requests)} · ${fmt.num(m.tokens)} tok</span>
        <div class="bar-track"><div class="bar-fill" data-key="${esc(`b:${m.model}|${m.provider}`)}" style="width:${shown.get(`b:${m.model}|${m.provider}`) ?? 0}%" data-w="${Math.max(3, (m.requests / max) * 100).toFixed(1)}"></div></div></div>`;
    }
    html += `</div>`;
  } else if (r.today) {
    html += `<p class="section-label">Modelos en uso · últimas 24 h</p>` + emptyBox("Sin actividad", "Ningún modelo ha recibido peticiones en las últimas 24 horas.");
  }
  if (r.calls?.length) {
    html += `<p class="section-label">Últimas llamadas</p><ul class="list">`;
    for (const c of r.calls.slice(0, 6)) {
      html += `<li><span class="dot ${c.ok ? "ok" : "bad"}"></span><span class="grow">${esc(c.model)}</span>
        ${c.provider ? `<span class="tag">${esc(c.provider)}</span>` : ""}
        ${c.ms != null ? `<span class="meta">${(Number(c.ms) / 1000).toFixed(1)} s</span>` : ""}
        <span class="meta">${fmt.ago(c.at)}</span></li>`;
    }
    html += `</ul>`;
  } else if (r.recentModels?.length) {
    html += `<p class="section-label">Usados recientemente</p><ul class="list">`;
    for (const m of r.recentModels) {
      html += `<li><span class="dot ok"></span><span class="grow">${esc(m.model)}</span>
        ${m.provider ? `<span class="tag">${esc(m.provider)}</span>` : ""}<span class="meta">${fmt.ago(m.lastUsed)}</span></li>`;
    }
    html += `</ul>`;
  }
  if (r.providers?.length) {
    const live = r.providers.filter((p) => p.active).length;
    html += `<p class="section-label">Proveedores · ${live} activos · ${r.accounts?.active ?? "?"} cuentas</p><div class="chips">`;
    const max = state.omniExpanded ? r.providers.length : 12;
    for (const p of r.providers.slice(0, max)) {
      const cls = !p.active ? "off" : p.failing ? (p.failing === p.active ? "bad" : "warn") : "ok";
      const title = `${p.active}/${p.accounts} cuentas activas${p.failing ? ` · ${p.failing} con errores` : ""}`;
      html += `<span class="chip" title="${esc(title)}"><span class="dot ${cls}"></span>${esc(p.name)}${p.accounts > 1 ? ` <small>×${p.accounts}</small>` : ""}</span>`;
    }
    html += `</div>`;
    if (r.providers.length > 12) html += `<button class="more" data-more-omni>${state.omniExpanded ? "Ver menos" : `Ver los ${r.providers.length}`}</button>`;
  }
  paint(body, html || emptyBox("Sin datos", "OmniRoute no ha devuelto información de uso."));
}
$("omni-body").addEventListener("click", (e) => {
  if (e.target.closest("[data-more-omni]")) { state.omniExpanded = !state.omniExpanded; renderOmni(state.omni); }
});

export { renderOmni };
