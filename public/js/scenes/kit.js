// Casandra — piezas básicas para dibujar escenas.
// Lienzo de 520×300; el suelo está hacia y = 250. Los objetos se dibujan con su base en (0,0)
// y se colocan con at(x, y). Los movimientos son clases CSS (public/scenes.css) o SMIL (turn).

const f = (n) => Math.round(n * 10) / 10;

// Mancha orgánica que cambia de forma despacio (fondo de todas las escenas)
const BLOB_D = [
  "M260.0,64.3 C288.6,65.0 316.6,83.7 331.5,108.7 C346.3,133.7 351.2,170.8 337.5,194.8 C323.8,218.7 288.4,234.5 260.0,233.7 C231.6,233.0 204.2,215.5 189.3,190.8 C174.4,166.2 168.8,129.4 182.4,105.2 C195.9,80.9 231.4,63.6 260.0,64.3Z",
  "M260.0,59.1 C291.1,59.2 324.0,76.1 340.9,103.3 C357.9,130.5 364.0,174.6 348.5,201.1 C333.0,227.5 292.3,242.1 260.0,241.2 C227.7,240.2 195.8,222.6 180.2,196.1 C164.5,169.6 163.2,129.2 178.5,103.0 C193.8,76.7 228.9,59.1 260.0,59.1Z",
  "M260.0,47.8 C292.0,46.6 332.1,69.3 349.0,98.6 C365.8,127.9 364.9,175.1 347.8,200.7 C330.8,226.3 292.5,232.7 260.0,232.0 C227.5,231.3 193.4,221.5 178.4,197.1 C163.5,172.7 166.3,133.5 181.9,104.9 C197.5,76.3 228.0,49.0 260.0,47.8Z",
];
export function blob(cx, cy, s = 1, extra = "") {
  const values = [...BLOB_D, BLOB_D[0]].join(";");
  return `<g transform="translate(${f(cx - 260 * s)} ${f(cy - 150 * s)}) scale(${s})"><g class="blob-wrap ${extra}"><path class="blob" d="${BLOB_D[0]}">
    <animate attributeName="d" dur="14s" repeatCount="indefinite" calcMode="spline"
      keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" values="${values}"/></path></g></g>`;
}

// ── Formas ───────────────────────────────────────────────────────────────────
export const circle = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`;
export const ellipse = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0`;
export const rect = (x, y, w, h) => `M${x},${y} h${w} v${h} h${-w} z`;

// Estrella de cinco puntas
export function star(cx, cy, r, k = 0.45) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * k : r;
    d += `${i ? "L" : "M"}${f(cx + rr * Math.cos(a))},${f(cy + rr * Math.sin(a))} `;
  }
  return d + "Z";
}

// Hoja (o pétalo) de largo 2r, girada `deg` grados
export function leaf(cx, cy, r = 8, deg = 0) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const P = (x, y) => `${f(cx + x * c - y * s)},${f(cy + x * s + y * c)}`;
  return `M${P(-r, 0)} C${P(-r / 2, -r * 0.8)} ${P(r / 2, -r * 0.8)} ${P(r, 0)} C${P(r / 2, r * 0.8)} ${P(-r / 2, r * 0.8)} ${P(-r, 0)} Z`;
}

// Corazón con la punta en (cx, cy)
export const heart = (cx, cy, s = 1) =>
  `M${cx},${cy} c${-14 * s},${-10 * s} ${-16 * s},${-24 * s} ${-6 * s},${-26 * s} c${4 * s},${-1 * s} ${6 * s},${3 * s} ${6 * s},${6 * s} c0,${-3 * s} ${2 * s},${-7 * s} ${6 * s},${-6 * s} c${10 * s},${2 * s} ${8 * s},${16 * s} ${-6 * s},${26 * s} z`;

// Luna creciente: círculo de radio r al que otro círculo le "muerde" un lado
export function crescent(cx, cy, r, bite = 0.5) {
  const dx = r * bite, dy = -r * 0.3, r2 = r * 0.82, d = Math.hypot(dx, dy);
  const a = (r * r - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r * r - a * a);
  const mx = (a * dx) / d, my = (a * dy) / d;
  const p1 = [cx + mx + (h * dy) / d, cy + my - (h * dx) / d], p2 = [cx + mx - (h * dy) / d, cy + my + (h * dx) / d];
  return `M${f(p1[0])},${f(p1[1])} A${r},${r} 0 1,0 ${f(p2[0])},${f(p2[1])} A${f(r2)},${f(r2)} 0 0,1 ${f(p1[0])},${f(p1[1])} Z`;
}

// Línea ondulada horizontal (agua, viento, hierba…)
export function wavy(x0, x1, y, amp = 5, step = 30) {
  let d = `M${x0},${y}`;
  for (let x = x0, up = true; x < x1; x += step, up = !up) d += ` q${step / 2},${up ? -amp : amp} ${step},0`;
  return d;
}

// ── Trazo con bucles (la línea de acento que se dibuja en cada escena) ────────
// Va de (x0,y0) a (x1,y1) haciendo n bucles. size agranda los bucles; side = -1 los pone
// al otro lado; flat < 1 los aplasta.
export function loops(x0, y0, x1, y1, n = 2, { size = 1, side = 1, flat = 1 } = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = uy * side, ny = -ux * side;
  const r = (2.3 * size * L) / (2 * Math.PI * n);
  const steps = 14 * n + 6, pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, env = Math.sqrt(Math.sin(Math.PI * u)), th = 2 * Math.PI * n * u - Math.PI;
    const a = L * u - r * env * Math.sin(th), b = r * flat * env * (1 - Math.cos(th));
    pts.push([x0 + ux * a + nx * b, y0 + uy * a + ny * b]);
  }
  return smooth(pts);
}

// Curva suave que pasa por todos los puntos (Catmull-Rom → Bézier)
export function smooth(p) {
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
  }
  return d;
}

// ── Montaje ──────────────────────────────────────────────────────────────────
export const p = (cls, d, attrs = "") => `<path class="${cls}" d="${d}"${attrs ? " " + attrs : ""}/>`;
export const g = (cls, ...kids) => `<g class="${cls}">${kids.join("")}</g>`;
export const at = (x, y, inner, s = 1) => `<g transform="translate(${f(x)} ${f(y)})${s === 1 ? "" : ` scale(${s})`}">${inner}</g>`;
export const scribble = (x0, y0, x1, y1, n, opts) => p("scribble", loops(x0, y0, x1, y1, n, opts), `pathLength="1"`);
export const line = (d) => p("scribble", d, `pathLength="1"`);

// Giro continuo con SMIL alrededor de (cx, cy): para ruedas, aspas y agujas.
// Va dentro de un <g> sin transform propio.
export const turn = (cx, cy, dur, dir = 1) =>
  `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${360 * dir} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;

// Recorre un camino (SMIL). keyPoints/keyTimes opcionales para pausas.
export const along = (path, dur, { rotate = "0", pause = 0 } = {}) =>
  `<animateMotion dur="${dur}s" repeatCount="indefinite" rotate="${rotate}" path="${path}"${pause ? ` keyPoints="0;1;1" keyTimes="0;${1 - pause};1" calcMode="linear"` : ""}/>`;

export const DESK = `<path class="thin" d="M30,252 C150,248 330,256 490,250"/>`;
export const FLOOR = `<path class="thin" d="M20,254 C160,250 340,258 500,252"/>`;
export const GRASS = `<path class="thin" d="M20,254 C120,248 220,256 300,252 C380,248 450,256 500,252"/>`;

// Escena terminada: { id, name, captions, svg, hideOrb }
//  - blob: [cx, cy, escala, clase extra] de la mancha
//  - back: lo que va detrás de la mancha (marcos de ventana, cielo…)
//  - ink: lo que va delante; texto o lista de piezas
//  - hideOrb: oculta el sol/luna del panel cuando la escena ya trae su propio cielo
export function scene({ id, name, captions, blob: b, back = "", ink, hideOrb = false }) {
  const art = Array.isArray(ink) ? ink.join("") : ink;
  const svg = `${back ? `<g class="ink">${back}</g>` : ""}${b ? blob(...b) : ""}<g class="ink">${art}</g>`;
  return { id, name, captions, hideOrb, svg };
}
