// Casandra — frases del día.
// Saludos cortos y frases tranquilas que cambian según el momento, el tiempo, el
// calendario y lo que ocurre en casa. Redacción neutra (sin género gramatical).

export const WEATHER_ES = {
  sunny: "sol", "clear-night": "cielo despejado", cloudy: "nublado", partlycloudy: "algunas nubes",
  rainy: "lluvia", pouring: "lluvia fuerte", snowy: "nieve", "snowy-rainy": "aguanieve", fog: "niebla",
  hail: "granizo", windy: "viento", "windy-variant": "viento y nubes", lightning: "tormenta",
  "lightning-rainy": "tormenta con lluvia", exceptional: "tiempo raro",
};
const wx = (c) => WEATHER_ES[c] || c || "";
const hhmm = (t) => new Date(t).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
const round = (n) => Math.round(Number(n));

function hash(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
// Elige una variante estable durante la franja del día (no cambia en cada recarga)
const stablePick = (list, seed) => list[hash(seed) % list.length];

export function period(now = new Date()) {
  const h = now.getHours();
  return h < 5 ? "late" : h < 12 ? "morning" : h < 20 ? "afternoon" : "evening";
}

// ───────── saludo (título grande) ─────────
export function buildGreeting({ owner, now = new Date(), ha }) {
  const n = owner ? `, ${owner}` : "";
  const p = period(now);
  const dow = now.getDay(); // 0 domingo

  const options = {
    morning: [`Buenos días${n}`, `Buenos días${n}`, `¿Café${n}?`, `Buen día${n}`, `Arriba${n}`],
    afternoon: [`Buenas tardes${n}`, `Buenas tardes${n}`, `¿Qué tal el día${n}?`, `Hola${n}`],
    evening: [`Buenas noches${n}`, `Buenas noches${n}`, `Hora de bajar el ritmo${n}`, `¿Qué tal ha ido el día${n}?`],
    late: [`Es tarde${n}`, `Buenas noches${n}`, `¿Sin sueño${n}?`],
  }[p];
  if (p === "morning" && dow === 6) options.push(`Sábado tranquilo${n}`);
  if (p === "morning" && dow === 0) options.push(`Domingo sin prisas${n}`);
  if (p === "morning" && dow === 1) options.push(`Lunes, poco a poco${n}`);
  if (dow === 5 && p !== "late") options.push(`Por fin es viernes${n}`);
  return stablePick(options, `${now.toDateString()}-${p}-${owner}`);
}

// ───────── frases que van rotando bajo el saludo ─────────
// Cada frase lleva un peso: cuanto más relevante ahora mismo, más a menudo aparece.
export function buildPhrases(ctx) {
  const { ha, context, omni, pi, sys, down = [], now = new Date() } = ctx;
  const out = [];
  const add = (text, weight = 1) => text && out.push({ text, weight });
  const p = period(now);
  const h = now.getHours();

  // Algo va mal: se dice con calma, pero primero
  if (down.length) add(`${down.join(" y ")} no responde${down.length > 1 ? "n" : ""}. Lo sigo intentando.`, 6);

  // Tiempo ahora
  const w = ha?.weather;
  if (w?.temperature != null) {
    const t = round(w.temperature), c = w.state;
    if (["rainy", "pouring", "lightning-rainy"].includes(c)) add(`Está lloviendo fuera. Buen momento para quedarse dentro.`, 3);
    else if (c === "snowy") add(`Está nevando. Todo se ve más tranquilo.`, 3);
    else if (c === "fog") add(`Hay niebla fuera, ${t}°. Sin prisas.`, 2);
    else if (t <= 4) add(`Fuera hace ${t}°. Abrígate bien si sales.`, 2.5);
    else if (t <= 12) add(`Fuera hace ${t}° y ${wx(c)}. Fresquito.`, 2);
    else if (t >= 32) add(`Fuera hace ${t}°. Mejor a la sombra, y agua cerca.`, 2.5);
    else if (c === "sunny" && h >= 9 && h < 19) add(`${t}° y sol. Buen día para salir un rato.`, 2);
    else add(`Fuera hace ${t}°, con ${wx(c)}.`, 1.2);
  }

  // Previsión: por la mañana la de hoy, por la tarde-noche la de mañana
  const f = context?.forecast;
  const rain = f?.today?.rainProb ?? context?.rainProb;
  if (f?.today && p === "morning") {
    add(`Hoy, ${wx(f.today.condition)}: máxima de ${round(f.today.max)}° y mínima de ${round(f.today.min)}°.`, 3);
  }
  if (rain != null && rain >= 40 && p !== "late") add(`Hoy hay un ${round(rain)}% de lluvia. El paraguas, cerca de la puerta.`, 3);
  if (f?.tomorrow && (p === "evening" || (p === "afternoon" && h >= 17))) {
    const diff = round(f.tomorrow.max) - round(f.today?.max ?? f.tomorrow.max);
    const trend = diff >= 3 ? "más templado que hoy" : diff <= -3 ? "más frío que hoy" : wx(f.tomorrow.condition);
    add(`Mañana: ${trend}, hasta ${round(f.tomorrow.max)}°.`, 2);
  }

  // Sol
  const sun = ha?.sun;
  if (sun) {
    const toSet = Date.parse(sun.next_setting) - now;
    const sinceRise = now - (Date.parse(sun.next_rising) - 86400_000);
    if (sun.state === "above_horizon" && toSet > 0 && toSet < 90 * 60_000) add(`El sol se pone a las ${hhmm(sun.next_setting)}.`, 2.5);
    if (sun.state === "above_horizon" && sinceRise > 0 && sinceRise < 60 * 60_000) add(`Ya ha salido el sol.`, 2);
    if (sun.state === "below_horizon" && p === "evening") add(`Fuera ya es de noche. Aquí dentro, todo tranquilo.`, 1);
  }

  // Calendario
  const events = context?.events || [];
  const todayStr = now.toDateString();
  const isToday = (e) => new Date(e.allDay ? e.start + "T12:00" : e.start).toDateString() === todayStr;
  const ongoing = events.find((e) => !e.allDay && Date.parse(e.start) <= now && Date.parse(e.end) > now);
  const next = events.find((e) => !e.allDay && Date.parse(e.start) > now && isToday(e));
  const allDay = events.filter((e) => e.allDay && isToday(e));
  if (ongoing) add(`Ahora mismo: ${ongoing.summary}, hasta las ${hhmm(ongoing.end)}.`, 3);
  if (next) {
    const mins = Math.round((Date.parse(next.start) - now) / 60_000);
    add(mins <= 60 ? `En ${mins} min: ${next.summary}.` : `A las ${hhmm(next.start)}: ${next.summary}.`, mins <= 60 ? 4 : 2.5);
  }
  for (const e of allDay) add(`Hoy toca: ${e.summary}.`, p === "morning" ? 3 : 1.5);
  if (p === "morning" && !next && !ongoing && !allDay.length && context?.events) add(`Hoy no tienes nada en el calendario.`, 1.5);
  if (p === "evening" || (p === "afternoon" && h >= 18)) {
    const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
    const first = events.find((e) => new Date(e.allDay ? e.start + "T12:00" : e.start).toDateString() === tomorrow.toDateString());
    if (first) add(first.allDay ? `Mañana: ${first.summary}.` : `Mañana empiezas a las ${hhmm(first.start)} con ${first.summary}.`, 2.5);
  }

  // Listas de tareas
  for (const t of context?.todos || []) {
    if (t.count > 0) add(`${t.count === 1 ? "Hay una cosa" : `Hay ${t.count} cosas`} en ${t.name.toLowerCase().startsWith("lista") ? "la " + t.name.toLowerCase() : t.name}.`, 1.5);
  }

  // Personas
  for (const person of ha?.people || []) {
    const since = Date.now() - Date.parse(person.since);
    if (person.home && since < 30 * 60_000) add(`Qué bien tenerte en casa.`, 3);
    else if (person.state === "not_home") add(`Estás fuera. Cuido de la casa mientras tanto.`, 1.5);
  }

  // Casa
  if (ha?.ok) {
    const on = ha.controls.filter((c) => c.on && !c.run);
    if (on.length === 0) add(`Todo apagado en casa.`, 1);
    else if (on.length === 1) add(`Solo queda una cosa encendida: ${on[0].name}.`, 1);
    else add(`Hay ${on.length} cosas encendidas en casa.`, 1);
    const outdoor = /aemet|forecast|previs|weather|exterior|outdoor|feel|sensaci|cpu/i;
    const inT = ha.sensors?.find((s) => s.kind === "temperature" && !outdoor.test(`${s.id} ${s.name}`));
    const inH = ha.sensors?.find((s) => s.kind === "humidity" && !outdoor.test(`${s.id} ${s.name}`));
    if (inT) add(`Dentro, ${inT.value}${inT.unit}${inH ? ` y ${inH.value}% de humedad` : ""}.`, 1.5);
  }

  // Música sonando
  const np = ctx.music;
  if (np?.state === "playing" && np.title) {
    add(`Suena «${np.title}»${np.artist ? `, de ${np.artist}` : ""}.`, 3);
    add(np.artist ? `Ahora mismo, ${np.artist} de fondo.` : `Hay música de fondo.`, 1.5);
  }

  // Agentes y modelos
  if (pi?.active) add(pi.active === 1 ? `Hay un agente trabajando ahora mismo.` : `Hay ${pi.active} agentes trabajando ahora mismo.`, 2.5);
  if (omni?.today?.requests > 0) add(`Tus modelos han atendido ${omni.today.requests} peticiones en las últimas 24 h.`, 1);

  // La propia Pi
  if (sys?.temp >= 70) add(`La Pi está algo caliente: ${round(sys.temp)}°.`, 3);

  // El día
  const dow = now.getDay();
  if (dow === 5 && p !== "morning") add(`Es viernes. El fin de semana ya asoma.`, 1);
  if ((dow === 6 || dow === 0) && p === "morning") add(`Fin de semana: sin prisas.`, 1.5);
  if (h >= 23 || h < 5) add(`Es tarde. Mañana más.`, 2);
  if (p === "morning" && h < 9) add(`Empieza el día con calma.`, 1);

  if (!out.length || (!down.length && out.length < 3)) add(`Todo en calma por aquí.`, 1);
  return out;
}

// Elección ponderada, evitando repetir la última frase
export function pickPhrase(list, last) {
  const pool = list.length > 1 ? list.filter((x) => x.text !== last) : list;
  const total = pool.reduce((n, x) => n + x.weight, 0);
  let r = Math.random() * total;
  for (const x of pool) { r -= x.weight; if (r <= 0) return x.text; }
  return pool[0]?.text ?? "";
}

// ───────── frases puntuales: reaccionan a lo que acaba de pasar ─────────
export function eventPhrase(evt, ctx) {
  const { entity_id, state, old, name, kind } = evt;
  if (state === "unavailable" || old === "unavailable" || old == null) return null;
  const d = entity_id.split(".")[0];
  if (["light", "switch", "fan", "input_boolean"].includes(d) && (state === "on" || state === "off")) {
    return `Se ha ${state === "on" ? "encendido" : "apagado"}: ${name}.`;
  }
  if (d === "person") {
    if (state === "home") return `Qué bien tenerte en casa.`;
    if (old === "home") return `Hasta luego. Cuido de la casa.`;
  }
  if (d === "sun") return state === "below_horizon" ? `Se ha puesto el sol.` : `Buenos días: ya ha salido el sol.`;
  if (d === "media_player") return musicPhrase(evt, ctx);
  return null;
}

// ───────── música ─────────
// Varias frases para cada momento; nunca se repite la anterior.
function pickFresh(list, ctx) {
  const pool = list.filter((x) => x && x !== ctx.lastMusicPhrase);
  const text = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
  ctx.lastMusicPhrase = text;
  return text;
}
function musicPhrase({ entity_id, state, old, name }, ctx) {
  const m = ctx.music?.entity === entity_id ? ctx.music : null; // qué suena (si ya se sabe)
  const where = `«${name}»`;
  const song = m?.title ? `«${m.title}»` : null;
  if (state === "playing" && old === "paused") {
    return pickFresh([
      "Seguimos donde lo dejamos.",
      "De vuelta a la música.",
      "Y la música continúa.",
      song && `Vuelve a sonar ${song}.`,
    ], ctx);
  }
  if (state === "playing") {
    return pickFresh([
      "¿Escuchas eso?",
      `Algo suena en ${where}.`,
      "Hay música en casa.",
      "Que no pare la música.",
      "Un poco de música para acompañar.",
      "Suena bien, ¿verdad?",
      "Ritmo para un rato.",
      "Le has dado al play.",
      "Música de fondo. Así se está a gusto.",
      `${where} se ha animado.`,
      song && `Ya suena ${song}.`,
      song && m.artist && `${song}, de ${m.artist}. Buena elección.`,
      song && m.artist && `Ahora, un poco de ${m.artist}.`,
    ], ctx);
  }
  if (old === "playing" && state === "paused") {
    return pickFresh(["Música en pausa.", "Pausa. Aquí te espero.", "Un respiro entre canciones."], ctx);
  }
  if (old === "playing" && ["idle", "off", "standby"].includes(state)) {
    return pickFresh(["Silencio de nuevo.", "Se acabó la música por ahora.", "Vuelve la calma."], ctx);
  }
  return null;
}

export function themePhrase(theme) {
  return { day: "La luz vuelve. Buen día.", evening: "Empieza a atardecer.", night: "Luces fuera. La casa descansa." }[theme];
}
