// Casandra — Fuente: OmniRoute (uso de modelos, llamadas y proveedores).
import { cfg } from "../config.mjs";
import { asArray, cached, errMsg, getJSON, pick } from "../lib/util.mjs";

// ───────────────────────── OmniRoute ─────────────────────────
function normModel(m) {
  return {
    model: pick(m, "model", "modelName", "name", "id") ?? "?",
    provider: pick(m, "provider", "providerName", "providerId") ?? "",
    requests: Number(pick(m, "requests", "count", "totalRequests") ?? 0),
    tokens: Number(pick(m, "totalTokens", "tokens") ?? (Number(m.promptTokens || 0) + Number(m.completionTokens || 0))),
    cost: Number(pick(m, "cost", "totalCost") ?? 0),
    lastUsed: pick(m, "lastUsed", "lastUsedAt") ?? null,
  };
}
function normLog(l) {
  const status = pick(l, "status", "statusCode", "httpStatus");
  return {
    model: pick(l, "model", "modelName", "requestedModel") ?? "?",
    provider: pick(l, "provider", "providerName", "providerId") ?? "",
    status: status ?? null,
    ok: l.success ?? l.ok ?? (status == null ? true : Number(status) < 400),
    at: pick(l, "timestamp", "createdAt", "created_at", "time", "startedAt") ?? null,
    ms: pick(l, "duration", "durationMs", "latency", "latencyMs", "responseTime") ?? null,
    tokens: pick(l, "totalTokens", "tokens") ?? null,
  };
}
function normProvider(p) {
  const status = pick(p, "testStatus", "status", "health", "lastTestStatus");
  return {
    name: pick(p, "name", "displayName", "label", "provider") ?? "?",
    provider: pick(p, "provider", "type", "providerId") ?? "",
    active: p.isActive ?? p.enabled ?? p.active ?? true,
    status: status ?? null,
  };
}

async function omniSummary() {
  if (!cfg.omni.url) return { configured: false, reason: "Falta OMNIROUTE_URL" };
  const health = await getJSON(`${cfg.omni.url}/api/health`);
  const out = { configured: true, ok: health?.status === "ok", url: cfg.omni.public, health: health?.status ?? "?", authed: false };
  if (!cfg.omni.token) {
    out.reason = "Añade OMNIROUTE_TOKEN (Settings → Access Tokens, alcance read) para ver modelos y uso";
    return out;
  }
  const h = { authorization: `Bearer ${cfg.omni.token}` };
  const [analytics, providers, logs, nodes] = await Promise.allSettled([
    getJSON(`${cfg.omni.url}/api/usage/analytics?range=1d`, { headers: h, timeout: 10000 }),
    getJSON(`${cfg.omni.url}/api/providers`, { headers: h }),
    getJSON(`${cfg.omni.url}/api/usage/call-logs?limit=200`, { headers: h }),
    cached("omni-nodes", 300_000, () => getJSON(`${cfg.omni.url}/api/provider-nodes`, { headers: h })),
  ]);
  if ([analytics, providers, logs].every((r) => r.status === "rejected")) {
    out.reason = errMsg(analytics.reason);
    return out;
  }
  out.authed = true;
  // Los proveedores "openai-compatible-chat-<uuid>" tienen nombre legible en /api/provider-nodes
  const nodeNames = new Map(nodes.status === "fulfilled"
    ? asArray(nodes.value, "nodes").map((n) => [n.id, n.name || n.prefix]) : []);
  const provName = (id) => nodeNames.get(id) || String(id || "").replace(/-[0-9a-f]{8}-[0-9a-f-]{27}$/i, "");

  if (analytics.status === "fulfilled") {
    const a = analytics.value || {};
    const s = a.summary || {};
    out.today = {
      requests: Number(pick(s, "totalRequests", "requests") ?? 0),
      tokens: Number(pick(s, "totalTokens", "tokens") ?? 0),
      cost: Number(pick(s, "totalCost", "cost") ?? 0),
      success: s.successRatePct != null ? Number(s.successRatePct) : null,
      latency: s.avgLatencyMs != null ? Number(s.avgLatencyMs) : null,
    };
    const models = asArray(a.byModel).map(normModel).map((m) => ({ ...m, provider: provName(m.provider) }));
    out.models = [...models].sort((x, y) => y.requests - x.requests).slice(0, 8);
    out.recentModels = models.filter((m) => m.lastUsed)
      .sort((x, y) => String(y.lastUsed).localeCompare(String(x.lastUsed))).slice(0, 6);
  }
  if (providers.status === "fulfilled") {
    // Muchas cuentas por proveedor: se agrupan por tipo de proveedor
    const groups = new Map();
    for (const c of asArray(providers.value, "connections", "providers", "data", "items").map(normProvider)) {
      const key = provName(c.provider || c.name);
      const g = groups.get(key) || { name: key, accounts: 0, active: 0, failing: 0 };
      g.accounts++;
      if (c.active) g.active++;
      if (c.active && c.status && /error|fail|invalid|expired|unauth|banned/i.test(String(c.status))) g.failing++;
      groups.set(key, g);
    }
    out.providers = [...groups.values()].sort((x, y) => y.active - x.active || x.name.localeCompare(y.name));
    out.accounts = { total: [...groups.values()].reduce((n, g) => n + g.accounts, 0), active: [...groups.values()].reduce((n, g) => n + g.active, 0) };
  }
  if (logs.status === "fulfilled") {
    out.calls = asArray(logs.value, "logs", "items", "data", "callLogs", "rows").map(normLog)
      .filter((c) => !/^(connection-test|model-sync|health-?check|ping)$/i.test(c.model)).slice(0, 12)
      .map((c) => ({ ...c, provider: provName(c.provider) }));
  }
  return out;
}

export { omniSummary };
