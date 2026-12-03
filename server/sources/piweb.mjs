// Casandra — Fuente: pi-web (proyectos y sesiones de agentes).
import { cfg } from "../config.mjs";
import { asArray, getJSON } from "../lib/util.mjs";

// ───────────────────────── pi-web ─────────────────────────
async function piSummary() {
  if (!cfg.pi.url) return { configured: false, reason: "Falta PIWEB_URL" };
  const [status, projects] = await Promise.all([
    getJSON(`${cfg.pi.url}/api/pi-web/status`).catch(() => null),
    getJSON(`${cfg.pi.url}/api/projects`),
  ]);
  const perProject = await Promise.all(projects.map(async (p) => {
    const list = await getJSON(`${cfg.pi.url}/api/sessions?cwd=${encodeURIComponent(p.path)}`).catch(() => []);
    return asArray(list).map((s) => ({
      id: s.id, name: s.name || s.firstMessage?.slice(0, 60) || "Sesión sin título",
      project: p.name, modified: s.modified || s.created, messages: s.messageCount ?? null,
      archived: !!s.archived,
    }));
  }));
  const sessions = perProject.flat().sort((a, b) => String(b.modified).localeCompare(String(a.modified)));
  const now = Date.now();
  const components = Object.values(status?.components || {}).map((c) => ({
    label: c.label || c.component, version: c.runtimeVersion || c.installedVersion,
    ok: c.available !== false, stale: !!c.stale,
  }));
  return {
    configured: true, ok: true, url: cfg.pi.public,
    piVersion: Object.values(status?.components || {})[0]?.piVersion ?? null,
    components,
    projects: projects.map((p) => ({
      name: p.name,
      sessions: sessions.filter((s) => s.project === p.name && !s.archived).length,
    })),
    sessionsTotal: sessions.length,
    active: sessions.filter((s) => now - Date.parse(s.modified) < 15 * 60_000).length,
    recent: sessions.slice(0, 8),
  };
}

export { piSummary };
