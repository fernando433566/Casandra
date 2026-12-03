// Casandra — Música: tocadiscos con la portada cuando suena Music Assistant.
import { $ } from "./core.js";
import { restoreCaption } from "./hero.js";
import { phraseCtx, state, ui } from "./state.js";

// ───────── Música: tocadiscos ─────────
// Si Music Assistant está sonando, la escena se cambia por un vinilo con la portada del álbum
// que gira. La aguja avanza hacia el centro según lo que queda de canción. Al acabar:
// si hay otra en la cola, el brazo sale, el disco se da la vuelta y el brazo vuelve;
// si no hay nada más (o se para), vuelve la escena normal.
const VINYL = { C: [260, 148], P: [398, 71], L: 154, rOut: 123, rIn: 5, rRest: 160 }; // la aguja va del borde (r 123) al centro (r 5) // disco grande, brazo corto junto a él
VINYL.D = Math.hypot(VINYL.C[0] - VINYL.P[0], VINYL.C[1] - VINYL.P[1]);
VINYL.base = Math.atan2(VINYL.C[1] - VINYL.P[1], VINYL.C[0] - VINYL.P[0]);
// Giro del brazo (grados) para que la aguja quede a distancia r del centro del disco
function armRot(r) {
  const { L, D, base } = VINYL;
  const c = Math.max(-1, Math.min(1, (L * L + D * D - r * r) / (2 * L * D)));
  return ((base - Math.acos(c)) * 180) / Math.PI - 90;
}
const vinyl = { np: null, pending: null, mode: "off", arm: armRot(VINYL.rRest), receivedAt: 0, timers: [], raf: 0, last: 0 };
const later = (ms, fn) => vinyl.timers.push(setTimeout(fn, ms));
const clearLater = () => { vinyl.timers.forEach(clearTimeout); vinyl.timers = []; };

function setArt(url) {
  const img = $("vinyl-art");
  if (url) img.setAttribute("href", url); else img.removeAttribute("href");
}
function musicCaption() {
  const np = vinyl.pending || vinyl.np;
  if (!np || vinyl.mode === "off") return null;
  return `${np.title}${np.artist ? ` · ${np.artist}` : ""}`;
}
function showMusicCaption() {
  const text = musicCaption();
  if (!text || state.assist.state !== "idle") return;
  ui.captionMood = "music";
  $("scene-caption").classList.remove("fade");
  $("scene-caption").textContent = text;
}

function onMusic(np) {
  phraseCtx.music = np; // para que las frases sepan qué suena
  const playing = np && np.state === "playing";
  document.body.dataset.musicState = np?.state || "off";
  if (playing) {
    if (vinyl.mode === "off" || vinyl.mode === "leaving") return startVinyl(np);
    if (vinyl.mode === "swap") { vinyl.pending = np; vinyl.pendingAt = performance.now(); return; }
    if (vinyl.np && np.track !== vinyl.np.track) return swapVinyl(np);
    // seguía sonando (o vuelve tras una pausa breve): se cancela el "volver a la normalidad"
    if (vinyl.mode === "waiting") { clearLater(); vinyl.mode = "playing"; }
    vinyl.np = np; vinyl.receivedAt = performance.now();
    return;
  }
  if (vinyl.mode === "off") return;
  // En pausa o parada: se espera un poco por si es solo el paso a la siguiente canción
  if (np) { vinyl.np = { ...np }; vinyl.receivedAt = performance.now(); }
  clearLater();
  vinyl.mode = "waiting";
  later(np?.state === "paused" ? 700 : 3500, leaveVinyl);
}

function startVinyl(np) {
  clearLater();
  vinyl.np = np; vinyl.pending = null; vinyl.receivedAt = performance.now();
  setArt(np.art);
  vinyl.mode = "intro";
  vinyl.arm = armRot(VINYL.rRest);
  document.body.dataset.music = "on";
  showMusicCaption();
  loopVinyl();
  later(900, () => { if (vinyl.mode === "intro") vinyl.mode = "playing"; }); // la aguja baja al disco
}
function swapVinyl(np) {
  clearLater();
  vinyl.mode = "swap";
  vinyl.pending = np; vinyl.pendingAt = performance.now();
  // 1) el brazo sale del disco  2) el disco se da la vuelta con la portada nueva  3) el brazo vuelve
  later(1000, () => {
    const flip = $("disc-flip");
    flip.classList.remove("flipping"); void flip.getBBox(); flip.classList.add("flipping");
    later(500, () => setArt(vinyl.pending?.art));
    later(1100, () => {
      flip.classList.remove("flipping");
      const p = vinyl.pending;
      vinyl.np = { ...p, position: p.position + (p.state === "playing" ? (performance.now() - vinyl.pendingAt) / 1000 : 0) };
      vinyl.pending = null; vinyl.receivedAt = performance.now();
      vinyl.mode = "playing";
      showMusicCaption();
    });
  });
  showMusicCaption();
}
function leaveVinyl() {
  clearLater();
  vinyl.mode = "leaving";
  later(1000, () => {
    document.body.dataset.music = "off";
    later(900, () => {
      vinyl.mode = "off"; vinyl.np = null;
      if (ui.captionMood === "music") restoreCaption();
    });
  });
}

function progress() {
  const np = vinyl.np;
  if (!np?.duration) return 0;
  const pos = np.position + (np.state === "playing" ? (performance.now() - vinyl.receivedAt) / 1000 : 0);
  return Math.max(0, Math.min(1, pos / np.duration));
}
function loopVinyl() {
  if (vinyl.raf) return;
  vinyl.last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - vinyl.last) / 1000);
    vinyl.last = now;
    const onDisc = vinyl.mode === "playing" || vinyl.mode === "waiting";
    const r = onDisc ? VINYL.rOut - (VINYL.rOut - VINYL.rIn) * progress() : VINYL.rRest;
    const target = armRot(r);
    vinyl.arm += (target - vinyl.arm) * Math.min(1, dt * (onDisc ? 3 : 4.5));
    $("tonearm").setAttribute("transform", `translate(${VINYL.P[0]} ${VINYL.P[1]}) rotate(${vinyl.arm.toFixed(2)})`);
    if (vinyl.mode === "off") { vinyl.raf = 0; return; }
    vinyl.raf = requestAnimationFrame(frame);
  };
  vinyl.raf = requestAnimationFrame(frame);
}

export { onMusic, showMusicCaption };
