// Casandra — Assist: onda de escucha en la escena y bocadillo con la respuesta.
import { $, esc } from "./core.js";
import { restoreCaption } from "./hero.js";
import { showMusicCaption } from "./music.js";
import { settings, state, ui } from "./state.js";

// ───────── Assist ─────────
// Mientras un satélite está activo, la escena se cambia por una onda de sonido dibujada a mano
// que reacciona como si estuviera recibiendo la voz.
const ASSIST_LABEL = { listening: "Te escucho", processing: "Pensando", responding: "Respondiendo" };
// La respuesta se ve mientras el satélite responde y unos segundos después; luego se va,
// igual que la onda. Al cargar la página no se recuperan respuestas viejas.
const BUBBLE_AFTER = 6000;   // lo que dura en pantalla cuando el satélite ya ha terminado
const BUBBLE_FRESH = 30_000; // respuestas más antiguas que esto no se muestran
let bubbleTimer, lastBubbleKey = "", dismissedKey = "", timerKey = "";

function renderAssist() {
  const a = state.assist;
  const active = ["listening", "processing", "responding"].includes(a.state);
  document.body.dataset.assist = active ? a.state : "idle";
  $("assist-label").textContent = active ? `${ASSIST_LABEL[a.state]}…${a.where ? ` · ${a.where}` : ""}` : "";
  if (active) setCaption(`${ASSIST_LABEL[a.state]}${a.where ? ` · ${a.where}` : ""}`);
  else if (ui.captionMood === "assist") { restoreCaption(); showMusicCaption(); }
  waveTo(active ? a.state : "idle");

  // Bocadillo: solo la respuesta de Assist
  const last = a.last;
  const recent = last && (active || Date.now() - Date.parse(last.at) < BUBBLE_FRESH);
  const answer = recent && (last.response || last.error) && (last.done || a.state === "responding")
    ? (last.error ? "No he podido ayudarte con eso." : esc(last.response)) : "";
  const key = last ? `${last.at}|${answer}` : "";
  const bubble = $("assist-bubble");
  if (!answer || key === dismissedKey) { if (!bubble.classList.contains("leaving")) bubble.hidden = true; return; }
  if (key !== lastBubbleKey) {
    bubble.classList.remove("fresh", "leaving"); void bubble.offsetWidth; bubble.classList.add("fresh");
    lastBubbleKey = key;
  }
  $("assist-answer").innerHTML = answer;
  bubble.hidden = false;
  if (active) { clearTimeout(bubbleTimer); timerKey = ""; return; }
  // El satélite ha terminado: la respuesta se queda unos segundos y se desvanece
  if (timerKey === key) return; // ya está programada
  timerKey = key;
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => {
    dismissedKey = key;
    bubble.classList.add("leaving");
    setTimeout(() => { if (dismissedKey === key) { bubble.hidden = true; bubble.classList.remove("leaving"); } }, 700);
  }, BUBBLE_AFTER);
}
function setCaption(text) {
  ui.captionMood = "assist";
  $("scene-caption").classList.remove("fade");
  $("scene-caption").textContent = text;
}

// Motor de la onda: cada fotograma recalcula una línea con picos y pausas, como sílabas
const wave = { mode: "idle", level: 0, target: 0, t: 0, raf: 0, nextBeat: 0, last: 0 };
function waveTo(mode) {
  wave.mode = mode;
  if (!wave.raf && mode !== "idle") { wave.last = performance.now(); wave.raf = requestAnimationFrame(waveFrame); }
}
function wavePath(level, t, shift) {
  const N = 56, x0 = 60, x1 = 460, cy = 150;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), env = Math.pow(Math.sin(Math.PI * u), 1.5);
    const y = cy + env * level * 78 * (
      Math.sin(u * 23 + t * 9 + shift) * 0.55 +
      Math.sin(u * 41 - t * 14 + shift * 2) * 0.3 +
      Math.sin(u * 8 + t * 3.5) * 0.3);
    pts.push([x0 + (x1 - x0) * u, y]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < N - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  return d + ` L${pts[N - 1][0].toFixed(1)},${pts[N - 1][1].toFixed(1)}`;
}
function waveFrame(now) {
  const dt = Math.min(0.05, (now - wave.last) / 1000);
  // Modo ligero: como mucho 30 fotogramas por segundo
  if (settings.lite && dt < 1 / 30) { wave.raf = requestAnimationFrame(waveFrame); return; }
  wave.last = now;
  if (wave.mode === "listening") {
    if (now > wave.nextBeat) { // nueva "sílaba" o una pausa breve
      wave.target = Math.random() < 0.18 ? 0.08 : 0.3 + Math.random() * 0.7;
      wave.nextBeat = now + 90 + Math.random() * 160;
    }
    wave.t += dt * 1.1;
  } else if (wave.mode === "processing") {
    wave.target = 0.16; wave.t += dt * 0.45; // pensando: ondulación lenta y tranquila
  } else if (wave.mode === "responding") {
    wave.target = 0.35 + 0.3 * Math.abs(Math.sin(now / 170)) * (0.6 + 0.4 * Math.sin(now / 900));
    wave.t += dt * 0.9;
  } else wave.target = 0;
  wave.level += (wave.target - wave.level) * Math.min(1, dt * 12);
  $("wave").setAttribute("d", wavePath(wave.level, wave.t, 0));
  $("wave-echo").setAttribute("d", wavePath(wave.level * 0.55, wave.t - 0.25, 1.4));
  if (wave.mode === "idle" && wave.level < 0.01) { wave.raf = 0; return; }
  wave.raf = requestAnimationFrame(waveFrame);
}

export { renderAssist };
