// Casandra — Fuente: el propio equipo (/proc, temperatura, disco) y Docker.
import http from "node:http";
import fs from "node:fs/promises";
import { cfg } from "../config.mjs";
import { errMsg } from "../lib/util.mjs";

// ───────────────────────── Sistema y Docker ─────────────────────────
function dockerGet(p) {
  return new Promise((resolve, reject) => {
    const req = http.request({ socketPath: cfg.dockerSocket, path: p, method: "GET", timeout: 4000 }, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        if (res.statusCode >= 400) return reject(new Error(`Docker HTTP ${res.statusCode}`));
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    });
    req.on("timeout", () => req.destroy(new Error("Docker timeout")));
    req.on("error", reject);
    req.end();
  });
}

let lastCpu = null;
async function cpuUsage() {
  const line = (await fs.readFile("/proc/stat", "utf8")).split("\n")[0];
  const n = line.trim().split(/\s+/).slice(1).map(Number);
  const idle = n[3] + (n[4] || 0), total = n.reduce((a, b) => a + b, 0);
  let pct = null;
  if (lastCpu && total > lastCpu.total) pct = 100 * (1 - (idle - lastCpu.idle) / (total - lastCpu.total));
  lastCpu = { idle, total };
  return pct;
}

async function systemSummary() {
  const out = { ok: true };
  try {
    const [loadavg, meminfo, uptime] = await Promise.all([
      fs.readFile("/proc/loadavg", "utf8"), fs.readFile("/proc/meminfo", "utf8"), fs.readFile("/proc/uptime", "utf8"),
    ]);
    const mem = Object.fromEntries(meminfo.split("\n").filter(Boolean).map((l) => {
      const [k, v] = l.split(":"); return [k, parseInt(v, 10) * 1024];
    }));
    out.load = loadavg.split(" ").slice(0, 3).map(Number);
    out.cpus = (await fs.readFile("/proc/cpuinfo", "utf8")).split("\n").filter((l) => l.startsWith("processor")).length || null;
    out.cpu = await cpuUsage();
    out.mem = { total: mem.MemTotal, used: mem.MemTotal - mem.MemAvailable };
    out.uptime = Number(uptime.split(" ")[0]);
  } catch { /* no Linux */ }
  try {
    const t = await fs.readFile("/sys/class/thermal/thermal_zone0/temp", "utf8");
    out.temp = Number(t) / 1000;
  } catch { out.temp = null; }
  try {
    const st = await fs.statfs(cfg.hostRoot);
    out.disk = { total: st.blocks * st.bsize, used: (st.blocks - st.bfree) * st.bsize };
  } catch { out.disk = null; }
  try {
    const list = await dockerGet("/containers/json?all=1");
    out.containers = list.map((c) => ({
      name: (c.Names?.[0] || c.Id.slice(0, 12)).replace(/^\//, ""),
      image: c.Image, state: c.State, status: c.Status,
    })).sort((a, b) => (a.state === "running" ? 0 : 1) - (b.state === "running" ? 0 : 1) || a.name.localeCompare(b.name));
  } catch (e) {
    out.containers = null;
    out.dockerReason = e.code === "ENOENT" ? "Monta /var/run/docker.sock para ver los contenedores" : errMsg(e);
  }
  return out;
}

export { systemSummary };
