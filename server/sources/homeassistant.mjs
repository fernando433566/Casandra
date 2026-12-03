// Casandra — Fuente: Home Assistant (casa, contexto del día y portada de la música).
import { cfg, env } from "../config.mjs";
import { getJSON, send } from "../lib/util.mjs";
import { haLive } from "../live/hub.mjs";

// ───────────────────────── Home Assistant ─────────────────────────
const HA_TOGGLE_DOMAINS = new Set(["light", "switch", "fan", "input_boolean", "automation"]);
const HA_RUN_DOMAINS = new Set(["script", "scene"]);

// Información de la casa para la tarjeta Hogar: solo lectura, agrupada por habitación
const OUTDOOR = /aemet|forecast|previs|weather|met_no|openweather|outdoor|exterior/i;
const READINGS = { temperature: "Temperatura", humidity: "Humedad", carbon_dioxide: "CO₂", co2: "CO₂", illuminance: "Luz",
  power: "Consumo", pm25: "PM2.5", volatile_organic_compounds: "Aire (COV)", noise: "Ruido" };
function houseInfo(states, weather) {
  const name = (s) => s.attributes?.friendly_name || s.entity_id;
  const byId = new Map(states.map((s) => [s.entity_id, s]));
  const outside = weather ? { temperature: weather.temperature, unit: weather.unit || "°C", condition: weather.state, humidity: weather.humidity } : {};
  const areas = new Map(), alerts = [], devices = [];
  const areaOf = (id) => haLive.registry.get(id)?.area || null;
  const room = (a) => areas.get(a) || areas.set(a, { area: a, readings: [], presence: false }).get(a);
  for (const s of states) {
    if (s.state === "unavailable" || s.state === "unknown") continue;
    const id = s.entity_id, d = id.split(".")[0], a = s.attributes || {}, dc = a.device_class;
    const reg = haLive.registry.get(id) || {};
    if (reg.hidden) continue;
    const val = Number(s.state);
    if (d === "sensor" && OUTDOOR.test(id)) {
      if (dc === "temperature" && /feel|sensac/i.test(id)) outside.feels = val;
      else if (dc === "wind_speed" && !/max|daily|forecast/.test(id)) outside.wind = `${val} ${a.unit_of_measurement || ""}`.trim();
      continue;
    }
    if (d === "sensor" && READINGS[dc] && !reg.category && Number.isFinite(val)) {
      room(areaOf(id) || "Casa").readings.push({ kind: dc, label: READINGS[dc], value: val, unit: a.unit_of_measurement || "", name: name(s) });
    } else if (d === "sensor" && dc === "battery" && Number.isFinite(val) && val <= 20) {
      alerts.push({ kind: "battery", text: `Batería baja: ${name(s)} (${val}%)` });
    } else if (d === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(dc) && s.state === "on") {
      alerts.push({ kind: "open", text: `Abierto: ${name(s)}` });
    } else if (d === "binary_sensor" && dc === "problem" && s.state === "on") {
      alerts.push({ kind: "problem", text: `Necesita atención: ${name(s)}` });
    } else if (d === "binary_sensor" && (["occupancy", "presence", "motion"].includes(dc) || /face_detected/.test(id)) && !reg.category && s.state === "on") {
      room(areaOf(id) || "Casa").presence = true;
    } else if (d === "vacuum" || d === "lawn_mower") {
      const obj = id.split(".")[1];
      const bat = a.battery_level ?? Number(byId.get(`sensor.${obj}_battery`)?.state);
      devices.push({ kind: d, name: name(s), state: s.state, battery: Number.isFinite(bat) ? bat : null, area: areaOf(id) });
    } else if (d === "media_player" && s.state === "playing") {
      devices.push({ kind: "media", name: name(s), state: s.state, title: a.media_title, artist: a.media_artist, area: areaOf(id) });
    }
  }
  const list = [...areas.values()].filter((r) => r.readings.length || r.presence)
    .sort((x, y) => (x.area === "Casa") - (y.area === "Casa") || x.area.localeCompare(y.area));
  return { outside, areas: list, alerts, devices };
}

async function haSummary() {
  if (!cfg.ha.url) return { configured: false, reason: "Falta HA_URL" };
  if (!cfg.ha.token) return { configured: false, url: cfg.ha.public, reason: "Falta HA_TOKEN (token de larga duración)" };
  const h = { authorization: `Bearer ${cfg.ha.token}` };
  const [conf, states] = await Promise.all([
    getJSON(`${cfg.ha.url}/api/config`, { headers: h }),
    getJSON(`${cfg.ha.url}/api/states`, { headers: h }),
  ]);
  const name = (s) => s.attributes?.friendly_name || s.entity_id;
  const domains = {};
  let unavailable = 0;
  const controls = [], sensors = [], people = [], climate = [], media = [], rooms = [], lux = [];
  let weather = null, sun = null;
  for (const s of states) {
    const d = s.entity_id.split(".")[0];
    domains[d] = (domains[d] || 0) + 1;
    const a = s.attributes || {};
    // Los sensores de luminosidad se listan aunque estén desconectados, para poder elegirlos en ajustes
    if (d === "sensor" && a.device_class === "illuminance") {
      lux.push({ id: s.entity_id, name: name(s), area: haLive.registry.get(s.entity_id)?.area ?? null,
        value: Number.isFinite(Number(s.state)) ? Number(s.state) : null, unit: a.unit_of_measurement || "lx" });
    }
    if (s.state === "unavailable") { unavailable++; continue; }
    if (a.hidden) continue;
    const reg = haLive.registry.get(s.entity_id) || {};
    if (reg.hidden) continue;
    if (["light", "switch", "input_boolean", "fan"].includes(d)) {
      rooms.push({ id: s.entity_id, name: name(s), domain: d, area: reg.area, on: s.state === "on" });
    }
    if (d === "sun") {
      sun = { state: s.state, elevation: a.elevation, rising: a.rising, next_rising: a.next_rising, next_setting: a.next_setting, next_dawn: a.next_dawn, next_dusk: a.next_dusk };
    } else if (HA_TOGGLE_DOMAINS.has(d) && d !== "automation") {
      // Las entidades de configuración/diagnóstico (bloqueo infantil, etc.) no son controles del día a día
      if (reg.category) continue;
      controls.push({ id: s.entity_id, name: name(s), domain: d, area: reg.area, on: s.state === "on",
        brightness: a.brightness != null ? Math.round((a.brightness / 255) * 100) : null });
    } else if (HA_RUN_DOMAINS.has(d)) {
      controls.push({ id: s.entity_id, name: name(s), domain: d, area: reg.area, on: false, run: true });
    } else if (d === "sensor" && ["temperature", "humidity", "power", "energy", "battery", "co2", "illuminance", "pm25"].includes(a.device_class)) {
      sensors.push({ id: s.entity_id, name: name(s), kind: a.device_class, value: s.state, unit: a.unit_of_measurement || "" });
    } else if (d === "person") {
      people.push({ id: s.entity_id, name: name(s), home: s.state === "home", state: s.state, since: s.last_changed });
    } else if (d === "climate") {
      climate.push({ id: s.entity_id, name: name(s), state: s.state, current: a.current_temperature, target: a.temperature });
    } else if (d === "media_player" && s.state === "playing") {
      media.push({ name: name(s), title: a.media_title, artist: a.media_artist });
    } else if (d === "weather" && !weather) {
      weather = { name: name(s), state: s.state, temperature: a.temperature, unit: a.temperature_unit, humidity: a.humidity };
    }
  }
  const info = houseInfo(states, weather);
  controls.sort((x, y) => (x.domain === "light" ? 0 : 1) - (y.domain === "light" ? 0 : 1) || Number(y.on) - Number(x.on) || x.name.localeCompare(y.name));
  rooms.sort((x, y) => String(x.area ?? "~").localeCompare(String(y.area ?? "~")) || x.name.localeCompare(y.name));
  return {
    configured: true, ok: true, url: cfg.ha.public,
    location: conf.location_name, version: conf.version,
    total: states.length, unavailable, domains,
    controls: controls.slice(0, 40), sensors: sensors.slice(0, 24), people, climate, media, weather,
    sun, rooms, lux, info, live: haLive.connected,
    satellites: [...haLive.satellites].map(([id, st]) => ({ id, state: st })),
  };
}


// Contexto para las frases del día: previsión, calendario y listas de tareas
async function haContext() {
  if (!cfg.ha.url || !cfg.ha.token) return { configured: false };
  const h = { authorization: `Bearer ${cfg.ha.token}`, "content-type": "application/json" };
  const states = await getJSON(`${cfg.ha.url}/api/states`, { headers: h });
  const out = { configured: true, ok: true, forecast: null, events: [], todos: [], rainProb: null };

  // Previsión diaria: se prueba cada entidad weather (o la de WEATHER_ENTITY) hasta que una responda
  const weathers = states.filter((s) => s.entity_id.startsWith("weather.")).map((s) => s.entity_id);
  const preferred = env("WEATHER_ENTITY");
  for (const w of preferred ? [preferred, ...weathers.filter((x) => x !== preferred)] : weathers) {
    try {
      const r = await getJSON(`${cfg.ha.url}/api/services/weather/get_forecasts?return_response`, {
        method: "POST", headers: h, body: { entity_id: w, type: "daily" },
      });
      const f = r?.service_response?.[w]?.forecast;
      if (Array.isArray(f) && f.length) {
        const day = (x) => x && { condition: x.condition, max: x.temperature, min: x.templow, precipitation: x.precipitation, rainProb: x.precipitation_probability ?? null, date: x.datetime };
        out.forecast = { entity: w, today: day(f[0]), tomorrow: day(f[1]) };
        break;
      }
    } catch { /* siguiente */ }
  }
  const rain = states.find((s) => /daily_forecast_precipitation_probability|rain_probability/.test(s.entity_id) && Number.isFinite(Number(s.state)));
  if (rain) out.rainProb = Number(rain.state);

  // Calendarios: lo que queda de hoy y todo mañana
  const now = new Date();
  const end = new Date(now); end.setDate(end.getDate() + 2); end.setHours(0, 0, 0, 0);
  const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
  const cals = states.filter((s) => s.entity_id.startsWith("calendar."));
  const lists = await Promise.all(cals.map((c) =>
    getJSON(`${cfg.ha.url}/api/calendars/${c.entity_id}?start=${startOfDay.toISOString()}&end=${end.toISOString()}`, { headers: h })
      .then((evs) => evs.map((e) => ({
        calendar: c.attributes.friendly_name, summary: e.summary,
        start: e.start?.dateTime || e.start?.date, end: e.end?.dateTime || e.end?.date, allDay: !e.start?.dateTime,
      }))).catch(() => [])));
  out.events = lists.flat().filter((e) => e.allDay || Date.parse(e.end) > now.getTime())
    .sort((a, b) => String(a.start).localeCompare(String(b.start))).slice(0, 12);

  out.todos = states.filter((s) => s.entity_id.startsWith("todo.") && Number.isFinite(Number(s.state)))
    .map((s) => ({ name: s.attributes.friendly_name || s.entity_id, count: Number(s.state) }));
  return out;
}

// Portada de la canción: se pide a Home Assistant con el token del servidor (nunca llega al navegador)
async function musicArt(url, res) {
  const id = url.searchParams.get("e") || "";
  if (!/^media_player\.[a-z0-9_]+$/.test(id) || !cfg.ha.token) return send(res, 400, "Petición no válida");
  try {
    const picture = haLive.players.get(id)?.attributes?.entity_picture;
    if (!picture) return send(res, 404, "Sin portada");
    const r = await fetch(new URL(picture, cfg.ha.url), { headers: { authorization: `Bearer ${cfg.ha.token}` }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return send(res, 502, "Portada no disponible");
    const buf = Buffer.from(await r.arrayBuffer());
    send(res, 200, buf, { "content-type": r.headers.get("content-type") || "image/jpeg", "cache-control": "public, max-age=86400" });
  } catch {
    send(res, 502, "Portada no disponible");
  }
}

export { haContext, haSummary, musicArt };
