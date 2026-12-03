// Casandra — Configuración leída de las variables de entorno (docker-compose.yml).

const env = (k, d = "") => (process.env[k] ?? d).trim();
const cfg = {
  port: Number(env("PORT", "8080")),
  name: env("PANEL_NAME", "Casandra"),
  owner: env("PANEL_OWNER"),
  user: env("PANEL_USER"),
  password: env("PANEL_PASSWORD"),
  ha: { url: env("HA_URL").replace(/\/$/, ""), token: env("HA_TOKEN"), public: env("HA_PUBLIC_URL") },
  pi: { url: env("PIWEB_URL").replace(/\/$/, ""), public: env("PIWEB_PUBLIC_URL") },
  omni: { url: env("OMNIROUTE_URL").replace(/\/$/, ""), token: env("OMNIROUTE_TOKEN"), public: env("OMNIROUTE_PUBLIC_URL") },
  dockerSocket: env("DOCKER_SOCKET", "/var/run/docker.sock"),
  hostRoot: env("HOST_ROOT", "/"),
};
for (const s of [cfg.ha, cfg.pi, cfg.omni]) s.public ||= s.url;

export { cfg, env };
