// Conexión WebSocket permanente con Home Assistant:
//  - estado de los satélites de Assist (idle / listening / processing / responding)
//  - última interacción de Assist (lo que se oyó y lo que respondió), leída del
//    historial de depuración de las pipelines
//  - cambios de estado en tiempo real (para refrescar el panel y el tema de color)
//  - registro de entidades, dispositivos y áreas (habitación de cada entidad)

const LIVE_DOMAINS = new Set(["light", "switch", "fan", "input_boolean", "sun", "scene", "script", "climate", "media_player", "person", "weather", "assist_satellite"]);
const ACTIVE_RANK = { idle: 0, listening: 1, processing: 2, responding: 3 };

export function createHaLive({ url, token, onEvent, log = console }) {
  const live = {
    connected: false,
    registry: new Map(), // entity_id → { area, category, hidden }
    areas: new Map(),    // area_id → nombre
    satellites: new Map(), // entity_id → estado
    satelliteNames: new Map(), // entity_id → nombre
    assist: { state: "idle", satellite: null, last: null },
    connectedAt: null, lastEventAt: null, reconnects: 0, lastError: null,
    players: new Map(), // reproductores de Music Assistant: entity_id → estado completo
    music: null,        // lo que suena ahora (o null)
  };
  if (!url || !token || typeof WebSocket === "undefined") return live;

  let ws, nextId = 1, pending = new Map(), pipelines = [], seenRuns = new Map();
  let pollTimer, registryTimer, pingTimer, connectTimer, lastActivity = 0, backoff = 1000;

  const call = (msg) => new Promise((resolve, reject) => {
    if (!ws || ws.readyState !== 1) return reject(new Error("WS cerrado"));
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, ...msg }));
    setTimeout(() => { if (pending.delete(id)) reject(new Error("WS timeout")); }, 10000);
  });

  const stamp = () => new Date().toLocaleTimeString("es-ES");
  const info = (...a) => log.log(`[${stamp()}] HA:`, ...a);

  function connect() {
    const sock = new WebSocket(url.replace(/^http/, "ws") + "/api/websocket");
    ws = sock;
    // Si en 15 s no se ha completado la autenticación, se vuelve a intentar
    clearTimeout(connectTimer);
    connectTimer = setTimeout(() => { if (ws === sock && !live.connected) restart("no termina de conectar"); }, 15000);
    sock.onmessage = async (ev) => {
      if (ws !== sock) return; // conexión antigua
      const m = JSON.parse(ev.data);
      if (m.type === "auth_required") sock.send(JSON.stringify({ type: "auth", access_token: token }));
      else if (m.type === "auth_invalid") { live.lastError = "token no válido"; log.error("HA WebSocket: token no válido"); sock.close(); }
      else if (m.type === "auth_ok") {
        onReady(sock).catch((e) => restart(`fallo al preparar la conexión (${e.message})`));
      }
      else if (m.type === "event" && m.event?.event_type === "state_changed") { live.lastEventAt = new Date().toISOString(); onStateChanged(m.event.data); }
      else if ((m.type === "result" || m.type === "pong") && pending.has(m.id)) {
        const p = pending.get(m.id); pending.delete(m.id);
        m.type === "pong" || m.success ? p.resolve(m.result) : p.reject(new Error(m.error?.message || "error"));
      }
    };
    sock.onclose = () => { if (ws === sock) restart("conexión cerrada"); };
    sock.onerror = () => {};
  }

  // Abandona la conexión actual (aunque esté colgada) y abre otra
  function restart(reason) {
    const wasConnected = live.connected;
    live.connected = false;
    live.lastError = reason;
    clearTimeout(pollTimer); clearInterval(registryTimer); clearInterval(pingTimer); clearTimeout(connectTimer);
    for (const p of pending.values()) p.reject(new Error("WS cerrado"));
    pending.clear();
    const old = ws; ws = null;
    try { old && old.close(); } catch {}
    if (wasConnected || backoff <= 2000) info(`desconectado: ${reason}. Reintento en ${Math.round(backoff / 1000)} s`);
    live.reconnects++;
    setTimeout(connect, backoff);
    backoff = Math.min(backoff * 2, 30000);
    if (live.assist.state !== "idle") { live.assist.state = "idle"; live.assist.satellite = null; onEvent("assist", live.assist); }
  }

  async function onReady(sock) {
    // Suscripción primero: así no se pierde ningún cambio mientras se carga el resto
    await call({ type: "subscribe_events", event_type: "state_changed" });
    const states = await call({ type: "get_states" });
    const sats = states.filter((s) => s.entity_id.startsWith("assist_satellite."));
    live.satellites = new Map(sats.map((s) => [s.entity_id, s.state]));
    live.satelliteNames = new Map(sats.map((s) => [s.entity_id, s.attributes?.friendly_name || s.entity_id]));
    live.players = new Map(states.filter((s) => s.entity_id.startsWith("media_player.")).map((s) => [s.entity_id, s]));
    live.connected = true; live.connectedAt = new Date().toISOString(); backoff = 1000;
    clearTimeout(connectTimer);
    info(`conectado (${states.length} entidades, satélites: ${[...live.satellites].map(([k, v]) => `${k.replace("assist_satellite.", "")}=${v}`).join(", ") || "ninguno"})`);
    updateAssistState();
    // Latido: si HA deja de contestar, la conexión estaba colgada y se rehace
    pingTimer = setInterval(() => {
      if (ws !== sock) return;
      call({ type: "ping" }).catch(() => restart("HA no responde al ping"));
    }, 20000);
    await loadRegistry().catch((e) => log.error("HA registro:", e.message));
    updateMusic();
    registryTimer = setInterval(() => loadRegistry().catch(() => {}), 10 * 60_000);
    await loadPipelines().catch((e) => log.error("HA pipelines:", e.message));
    // Los runs que ya existían al arrancar no se anuncian como nuevos
    await pollRuns(true).catch(() => {});
    schedulePoll();
  }

  async function loadRegistry() {
    const [entities, devices, areas] = await Promise.all([
      call({ type: "config/entity_registry/list" }),
      call({ type: "config/device_registry/list" }),
      call({ type: "config/area_registry/list" }),
    ]);
    live.areas = new Map(areas.map((a) => [a.area_id, a.name]));
    const devArea = new Map(devices.map((d) => [d.id, d.area_id]));
    live.registry = new Map(entities.map((e) => [e.entity_id, {
      area: live.areas.get(e.area_id || devArea.get(e.device_id)) || null,
      category: e.entity_category || null,
      hidden: !!(e.hidden_by || e.disabled_by),
      platform: e.platform,
    }]));
  }

  async function loadPipelines() {
    const r = await call({ type: "assist_pipeline/pipeline/list" });
    pipelines = (r.pipelines || []).map((p) => ({ id: p.id, name: p.name }));
  }

  function onStateChanged({ entity_id, new_state, old_state }) {
    const domain = entity_id.split(".")[0];
    const dc = new_state?.attributes?.device_class;
    const presence = domain === "binary_sensor" && (["occupancy", "presence", "motion"].includes(dc) || /face_detected/.test(entity_id));
    const lux = domain === "sensor" && dc === "illuminance";
    if (!LIVE_DOMAINS.has(domain) && !presence && !lux) return;
    if (domain === "media_player") {
      if (new_state) live.players.set(entity_id, new_state); else live.players.delete(entity_id);
      updateMusic();
    }
    if (new_state?.state === old_state?.state && !lux) return; // solo cambios de estado, no de atributos
    if (domain === "assist_satellite") {
      info(`${entity_id.replace("assist_satellite.", "")}: ${old_state?.state} → ${new_state?.state}`);
      live.satellites.set(entity_id, new_state?.state ?? "unavailable");
      if (new_state?.attributes?.friendly_name) live.satelliteNames.set(entity_id, new_state.attributes.friendly_name);
      if (new_state?.state && new_state.state !== "idle") lastActivity = Date.now();
      updateAssistState();
      schedulePoll(150);
    }
    onEvent("ha", {
      entity_id, state: new_state?.state ?? null, old: old_state?.state ?? null,
      name: new_state?.attributes?.friendly_name ?? entity_id, kind: lux ? "lux" : presence ? "presence" : domain,
    });
  }

  // ───── Música (Music Assistant) ─────
  // Se elige el reproductor de Music Assistant que esté sonando (los grupos primero).
  const isMA = (id, s) => live.registry.get(id)?.platform === "music_assistant" || s.attributes?.app_id === "music_assistant";
  let queueKey = null;
  function updateMusic() {
    const candidates = [...live.players].filter(([id, s]) => isMA(id, s) && ["playing", "paused", "buffering"].includes(s.state) && s.attributes?.media_title);
    candidates.sort(([, a], [, b]) => (a.state === "playing" ? 0 : 1) - (b.state === "playing" ? 0 : 1)
      || (b.attributes.mass_player_type === "group") - (a.attributes.mass_player_type === "group"));
    const pick = candidates[0];
    let music = null;
    if (pick) {
      const [id, s] = pick, a = s.attributes;
      let position = Number(a.media_position) || 0;
      if (s.state === "playing" && a.media_position_updated_at) position += (Date.now() - Date.parse(a.media_position_updated_at)) / 1000;
      const cache = /[?&]cache=([^&]+)/.exec(a.entity_picture || "")?.[1] || a.media_content_id || "";
      music = {
        entity: id, name: a.friendly_name, area: live.registry.get(id)?.area || null, state: s.state,
        title: a.media_title, artist: a.media_artist || a.media_album_artist || "", album: a.media_album_name || "",
        track: a.media_content_id || `${a.media_title}|${a.media_artist}`,
        duration: Number(a.media_duration) || null, position: Math.max(0, position),
        art: a.entity_picture ? `/api/music/art?e=${encodeURIComponent(id)}&v=${encodeURIComponent(cache)}` : null,
        hasNext: live.music?.track === (a.media_content_id || `${a.media_title}|${a.media_artist}`) ? live.music.hasNext : null,
      };
    }
    const sig = (m) => m && JSON.stringify([m.entity, m.state, m.track, Math.round(m.position), m.duration, m.art, m.hasNext]);
    const changed = sig(music) !== sig(live.music);
    const trackChanged = (music?.track || null) !== (live.music?.track || null);
    live.music = music;
    if (changed) {
      if (trackChanged) info(music ? `música: «${music.title}» · ${music.artist} (${music.name})` : "música: nada sonando");
      onEvent("music", music);
    }
    // En cada canción nueva se mira si hay otra en la cola
    if (music && trackChanged) checkQueue(music.entity, music.track);
  }
  async function checkQueue(entity, track) {
    const key = `${entity}|${track}`;
    if (queueKey === key) return;
    queueKey = key;
    try {
      const r = await call({ type: "call_service", domain: "music_assistant", service: "get_queue",
        service_data: { entity_id: entity }, return_response: true });
      const q = r?.response?.[entity];
      if (live.music && live.music.track === track) {
        live.music.hasNext = !!q?.next_item;
        onEvent("music", live.music);
      }
    } catch { queueKey = null; }
  }

  function updateAssistState() {
    let best = { state: "idle", satellite: null };
    for (const [id, st] of live.satellites) {
      if ((ACTIVE_RANK[st] ?? -1) > (ACTIVE_RANK[best.state] ?? 0)) best = { state: st, satellite: id };
    }
    // Assist por texto (app o web de HA): no hay satélite, pero sí un run en curso
    const l = live.assist.last;
    if (best.state === "idle" && l && !l.done && Date.now() - Date.parse(l.at) < 30_000) best = { state: "processing", satellite: null };
    if (best.state !== live.assist.state || best.satellite !== live.assist.satellite) {
      // Dónde escucha: la habitación del satélite o, si no tiene, su nombre sin "Satélite Assist"
      best.where = best.satellite
        ? live.registry.get(best.satellite)?.area || String(live.satelliteNames.get(best.satellite) || "").replace(/\s*(satélite|satellite)\s*assist\s*$/i, "").trim() || null
        : null;
      Object.assign(live.assist, best);
      onEvent("assist", live.assist);
    }
  }

  function schedulePoll(delay) {
    clearTimeout(pollTimer);
    const busy = live.assist.state !== "idle" || Date.now() - lastActivity < 20_000;
    pollTimer = setTimeout(async () => {
      await pollRuns(false).catch(() => {});
      schedulePoll();
    }, delay ?? (busy ? 1200 : 8000));
  }

  async function pollRuns(initial) {
    if (!pipelines.length) await loadPipelines();
    let newest = null;
    for (const p of pipelines) {
      const r = await call({ type: "assist_pipeline/pipeline_debug/list", pipeline_id: p.id });
      for (const run of r.pipeline_runs || []) {
        if (!newest || run.timestamp > newest.run.timestamp) newest = { p, run };
      }
    }
    if (!newest) return;
    const key = newest.run.pipeline_run_id;
    const prev = seenRuns.get(key);
    if (prev?.done) return;
    const g = await call({ type: "assist_pipeline/pipeline_debug/get", pipeline_id: newest.p.id, pipeline_run_id: key });
    const it = parseRun(g.events || [], newest.p.name, newest.run.timestamp);
    seenRuns.set(key, it);
    if (seenRuns.size > 50) seenRuns.delete(seenRuns.keys().next().value);
    if (initial) { live.assist.last = it; return; }
    if (JSON.stringify(it) !== JSON.stringify(prev)) {
      if (it.done) info(`Assist (${it.pipeline}): «${(it.heard || "").trim()}» → «${it.response || it.error || ""}»`);
      lastActivity = Date.now();
      live.assist.last = it;
      updateAssistState();
      onEvent("assist", live.assist);
    }
  }

  function parseRun(events, pipeline, ts) {
    const it = { pipeline, at: ts, heard: null, response: null, error: null, stage: "start", done: false };
    for (const e of events) {
      const d = e.data || {};
      switch (e.type) {
        case "wake_word-end": it.stage = "listening"; break;
        case "stt-start": case "stt-vad-start": it.stage = "listening"; break;
        case "stt-end": it.heard = d.stt_output?.text ?? it.heard; it.stage = "processing"; break;
        case "intent-start": it.heard = it.heard ?? d.intent_input ?? null; it.stage = "processing"; break;
        case "intent-end": it.response = d.intent_output?.response?.speech?.plain?.speech ?? it.response; it.stage = "responding"; break;
        case "tts-start": it.response = it.response ?? d.tts_input ?? null; break;
        case "error": it.error = d.message || d.code || "Error"; it.done = true; break;
        case "run-end": it.done = true; break;
      }
    }
    return it;
  }

  connect();
  return live;
}
