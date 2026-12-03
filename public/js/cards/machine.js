// Casandra — Tarjeta «Máquina»: estado del equipo y contenedores.
import { $, emptyBox, esc, fmt, gauge, paint, unavailable } from "../core.js";

// ───────── Sistema ─────────
function renderSys(r) {
  const body = $("sys-body");
  if (!r || r.ok === false) { paint(body, unavailable(r, "el sistema")); return; }
  $("sys-sub").textContent = r.uptime ? `Encendida ${fmt.uptime(r.uptime)}` : "Host";
  const memPct = r.mem ? (r.mem.used / r.mem.total) * 100 : null;
  const diskPct = r.disk ? (r.disk.used / r.disk.total) * 100 : null;
  const cpuPct = r.cpu ?? (r.load && r.cpus ? (r.load[0] / r.cpus) * 100 : null);
  let html = `<div class="gauges">
    ${gauge("CPU", cpuPct, cpuPct == null ? "—" : `${Math.round(cpuPct)}%`)}
    ${gauge(r.mem ? `RAM · ${fmt.bytes(r.mem.total)}` : "RAM", memPct, memPct == null ? "—" : `${Math.round(memPct)}%`, 80, 92)}
    ${gauge("Temperatura", r.temp != null ? (r.temp / 85) * 100 : null, r.temp != null ? `${Math.round(r.temp)}°` : "—", 75, 90)}
    ${gauge(r.disk ? `Disco · ${fmt.bytes(r.disk.total)}` : "Disco", diskPct, diskPct == null ? "—" : `${Math.round(diskPct)}%`, 80, 92)}
  </div>`;
  if (r.containers) {
    const running = r.containers.filter((c) => c.state === "running").length;
    html += `<p class="section-label">Contenedores · ${running}/${r.containers.length} en marcha</p><ul class="list">`;
    for (const c of r.containers) {
      const cls = c.state === "running" ? (/unhealthy/.test(c.status) ? "warn" : "ok") : c.state === "exited" ? "off" : "warn";
      html += `<li><span class="dot ${cls}"></span><span class="grow">${esc(c.name)}</span><span class="meta">${esc(translateStatus(c.status))}</span></li>`;
    }
    html += `</ul>`;
  } else if (r.dockerReason) {
    html += `<p class="section-label">Contenedores</p>` + emptyBox("Docker no visible", esc(r.dockerReason));
  }
  paint(body, html);
}
function translateStatus(s = "") {
  return s.replace(/^Up /, "Activo ").replace(/^Exited \((\d+)\) /, "Parado ($1) ")
    .replace(/About an? /, "1 ").replace(/(\d+) seconds?/, "$1 s").replace(/(\d+) minutes?/, "$1 min")
    .replace(/(\d+) hours?/, "$1 h").replace(/(\d+) days?/, "$1 d").replace(/(\d+) weeks?/, "$1 sem")
    .replace(/(\d+) months?/, "$1 meses").replace(/ ago$/, "").replace("(healthy)", "· sano").replace("(unhealthy)", "· con problemas");
}

export { renderSys };
