// Casandra — objetos de exterior: naturaleza, cielo y agua. Mismo convenio que props-casa.js:
// base en (x, y), movimiento con clases de public/scenes.css o con turn()/along() (SMIL).
import { at, p, g, circle, ellipse, rect, star, leaf, crescent, wavy, turn, along } from "./kit.js";

// ── Cielo ────────────────────────────────────────────────────────────────────
// Nube (centro en x, y); big = nube grande
export const cloud = (x, y, cls = "drift", big = false) => at(x, y, g(cls, p("fill-card", big
  ? "M-30,0 C-48,0 -48,-22 -28,-22 C-26,-40 0,-44 8,-30 C16,-42 40,-36 38,-20 C54,-20 54,0 36,0 Z"
  : "M-10,0 c-10,0 -10,-14 0,-14 c2,-10 18,-10 20,0 c10,0 10,14 0,14 z")));

// Nube de lluvia con gotas
export function rainCloud(x, y, drops = 5) {
  let d = "";
  for (let i = 0; i < drops; i++) d += p(`thin drop l${i + 1}`, `M${-28 + i * 14},${10 + (i % 2) * 8} v8`);
  return at(x, y, `${d}${g("drift", p("fill-card", "M-30,0 C-48,0 -48,-22 -28,-22 C-26,-40 0,-44 8,-30 C16,-42 40,-36 38,-20 C54,-20 54,0 36,0 Z"))}`);
}

// Sol con rayos que giran
export const sun = (x, y, r = 22) => {
  let rays = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
    rays += `M${(c * (r + 8)).toFixed(1)},${(s * (r + 8)).toFixed(1)} L${(c * (r + 18)).toFixed(1)},${(s * (r + 18)).toFixed(1)} `;
  }
  return at(x, y, `${g("spin slow", p("thin", rays))}${p("fill", circle(0, 0, r))}`);
};

// Luna creciente
export const moon = (x, y, r = 22) => at(x, y, `${p("halo", circle(0, 0, r + 14))}${p("fill-card", crescent(0, 0, r))}`);

// Estrellas que titilan: lista de [x, y, r]
export const stars = (list) => list.map(([x, y, r = 6], i) => g(`tw l${(i % 6) + 1}`, p(i % 3 ? "accent-fill" : "fill-card", star(x, y, r)))).join("");

// Bandada (gaviotas o pájaros en V)
export const birds = (x, y, cls = "bob") => g(cls, p("thin", `M${x},${y} q7,-7 14,0 q7,-7 14,0`));

// Estrella fugaz (cruza cada pocos segundos)
export const shootingStar = (x, y) => g("shoot", p("faint", `M${x},${y} l40,-20`), p("accent-fill", star(x, y, 7)));

// Arcoíris que se dibuja
export const rainbow = (x, y, r = 110) => [["arc-c", 0], ["arc-b", 14], ["arc-a", 28]]
  .map(([c, k], i) => p(`${c} paint${i ? ` w${i}` : ""}`, `M${x - r + k},${y} A${r - k},${r - k} 0 0 1 ${x + r - k},${y}`, `pathLength="1"`)).join("");

// Globo aerostático
export const balloon = (x, y, cls = "", s = 1) => at(x, y, g(`drift ${cls}`, g("float",
  p("fill-card", "M0,-60 C34,-60 44,-30 36,-6 C30,12 14,22 8,30 H-8 C-14,22 -30,12 -36,-6 C-44,-30 -34,-60 0,-60 Z"),
  p("faint", "M0,-60 C-18,-40 -18,10 -6,30 M0,-60 C18,-40 18,10 6,30"),
  p("accent-fill", "M-38,-12 C-20,-6 20,-6 38,-12 C36,-4 34,0 32,4 C14,8 -14,8 -32,4 C-34,0 -36,-4 -38,-12 Z"),
  p("thin", "M-8,30 L-10,46 M8,30 L10,46"),
  p("fill", rect(-12, 46, 24, 14)))), s);

// Cometa con cola (x, y = cometa); el hilo baja hacia (hx, hy) relativo
export const kite = (x, y, hx = -120, hy = 170, cls = "") => at(x, y, g(`float ${cls}`, g("swing-soft",
  p("faint", `M0,40 C-30,${hy / 2} ${hx / 2},${hy - 30} ${hx},${hy}`),
  p("fill-card", "M0,-30 L22,0 L0,40 L-22,0 Z"), p("thin", "M0,-30 V40 M-22,0 H22"),
  p("thin", "M0,40 C12,60 -12,74 4,94"),
  p("accent-fill", "M2,56 l-6,-4 v8 z M2,56 l6,-4 v8 z M0,80 l-6,-4 v8 z M0,80 l6,-4 v8 z"))));

// Farolillo que sube por la noche
export const lantern = (x, y, cls = "") => at(x, y, g(`up ${cls}`,
  p("halo", circle(0, -14, 18)), p("fill-card", "M-10,0 L-14,-26 H14 L10,0 Z"), p("accent-fill", "M-5,0 h10 v-6 h-10z")));

// Planeta con luna que da vueltas
export const planet = (x, y) => at(x, y, `
  ${p("fill", circle(0, 0, 30))}
  ${p("thin", "M-48,8 C-30,22 30,4 48,-10")}
  ${p("faint", "M-18,-12 C-8,-16 4,-14 10,-8")}
  ${g("", p("accent-fill", circle(0, 0, 7)), along("M-70,0 A70,26 0 1,0 70,0 A70,26 0 1,0 -70,0", 12))}`);

// Constelación que se dibuja estrella a estrella
export const constellation = (pts) => `
  ${p("faint paint", pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" "), `pathLength="1"`)}
  ${stars(pts.map(([x, y]) => [x, y, 7]))}`;

// Aurora: bandas que se dibujan y ondean (y = altura media)
export const aurora = (y) => `
  ${g("slide", p("paint", `M20,${y} C120,${y - 50} 200,${y + 30} 300,${y - 20} C380,${y - 60} 440,${y + 10} 500,${y - 30}`, `pathLength="1"`))}
  ${g("slide l3", p("faint paint w1", `M40,${y + 24} C140,${y - 20} 220,${y + 50} 320,${y} C400,${y - 40} 450,${y + 30} 490,${y}`, `pathLength="1"`))}`;

// ── Tierra ───────────────────────────────────────────────────────────────────
// Colinas al fondo
export const hills = (k = 0) => [
  p("fill-soft", "M10,262 C110,228 200,232 262,250 C330,228 420,226 510,262 Z"),
  p("fill-soft", "M0,266 C60,236 150,222 230,240 C310,258 380,214 520,236 V266 Z"),
  p("fill-card", "M0,262 C60,214 120,196 190,212 C260,228 330,180 410,186 C460,190 500,214 520,226 V262 Z"),
][k];

// Árbol frondoso; con falling = true deja caer hojas
export const tree = (x, y = 254, s = 1, falling = true) => at(x, y, `
  ${g("sway", p("fill-soft", "M0,-150 C30,-152 50,-128 46,-104 C60,-94 54,-64 30,-64 C20,-56 -20,-56 -30,-64 C-54,-64 -60,-94 -46,-104 C-50,-128 -30,-152 0,-150 Z"))}
  ${p("thick", "M0,0 C-2,-30 2,-50 0,-74 M0,-46 L-16,-64 M0,-56 L14,-72")}
  ${falling ? g("fall", p("accent-fill", leaf(24, -70, 7, 30))) + g("fall l3", p("fill-card", leaf(-30, -76, 7, -20))) + g("fall l5", p("accent-fill", leaf(6, -64, 6, 80))) : ""}`, s);

// Pino
export const pine = (x, y = 254, s = 1, cls = "sway") => at(x, y, `
  ${g(cls, p("fill-card", "M0,-120 L-22,-80 H-12 L-32,-44 H-20 L-40,-10 H40 L20,-44 H32 L12,-80 H22 Z"))}
  ${p("thick", "M0,-10 V0")}`, s);

// Palmera
export const palm = (x, y = 250) => at(x, y, `
  ${p("thick", "M0,0 C4,-40 -2,-80 10,-120")}
  ${g("swing-soft", p("fill-soft", "M10,-120 C-10,-140 -40,-136 -54,-118 C-34,-128 -16,-124 10,-120 Z"),
    p("fill-soft", "M10,-120 C30,-142 60,-138 72,-118 C52,-128 34,-126 10,-120 Z"),
    p("fill-soft", "M10,-120 C0,-150 20,-170 40,-168 C24,-160 14,-142 10,-120 Z"),
    p("fill-soft", "M10,-120 C-20,-118 -36,-96 -34,-80 C-24,-100 -10,-110 10,-120 Z"),
    p("fill-soft", "M10,-120 C40,-118 56,-96 54,-80 C44,-100 30,-112 10,-120 Z"))}
  ${p("ink-fill", `${circle(4, -114, 5)} ${circle(14, -112, 5)}`)}`);

// Flor que crece y se abre (cls = desfase)
export const flower = (x, y = 252, h = 60, cls = "") => at(x, y, g(`sprout ${cls}`,
  p("thin", `M0,0 C-4,${-h / 3} 4,${(-2 * h) / 3} 0,${-h}`),
  p("fill-soft", leaf(-10, -h / 3, 8, -30)),
  p("accent-fill", `${circle(0, -h - 9, 6)} ${circle(9, -h, 6)} ${circle(0, -h + 9, 6)} ${circle(-9, -h, 6)}`),
  p("card-fill", circle(0, -h, 5))));

// Brote con dos hojas
export const sprout = (x, y = 252, cls = "") => at(x, y, g(`sprout ${cls}`,
  p("thin", "M0,0 V-26"), p("fill-soft", leaf(-10, -28, 10, -20)), p("fill-soft", leaf(10, -32, 10, 200))));

// Hierba que se mece
export const grass = (x, y = 254) => at(x, y, g("sway", p("thin", "M-8,0 C-8,-10 -12,-18 -16,-24 M0,0 C0,-12 2,-22 0,-32 M8,0 C8,-10 12,-16 16,-22")));

// Seta
export const mushroom = (x, y = 252, s = 1) => at(x, y, `
  ${p("fill-card", "M-8,0 C-10,-14 -8,-24 -6,-30 H6 C8,-24 10,-14 8,0 Z")}
  ${p("fill-accent", "M-30,-28 C-28,-52 28,-52 30,-28 Z")}
  ${p("card-fill", `${circle(-12, -38, 4)} ${circle(8, -42, 3)} ${circle(16, -32, 3)}`)}`, s);

// Cactus en maceta con flor
export const cactus = (x, y = 252, s = 1) => at(x, y, `
  ${p("fill-soft", "M-10,-30 V-60 H-20 C-28,-60 -30,-66 -30,-72 V-84 C-30,-90 -22,-90 -22,-84 V-70 H-10 V-100 C-10,-112 10,-112 10,-100 V-76 H20 V-90 C20,-96 28,-96 28,-90 V-74 C28,-68 26,-64 20,-64 H10 V-30 Z")}
  ${p("faint", "M0,-40 V-96")}
  ${g("pulse-soft", p("accent-fill", `${circle(0, -112, 5)} ${circle(-6, -108, 4)} ${circle(6, -108, 4)}`))}
  ${p("fill", "M-22,0 L-26,-30 H26 L22,0 Z")}`, s);

// Casa con chimenea humeante
export const house = (x, y = 252, s = 1) => at(x, y, `
  ${p("fill", "M24,-84 V-114 H40 V-72 Z")}
  ${g("smoke", p("fill-card", circle(32, -124, 7)))}${g("smoke l2", p("fill-card", circle(32, -124, 7)))}${g("smoke l4", p("fill-card", circle(32, -124, 7)))}
  ${p("fill-card", rect(-50, -60, 100, 60))}
  ${p("fill", "M-62,-56 L0,-104 L62,-56 Z")}
  ${p("fill-soft", rect(-36, -34, 22, 34))}
  ${p("halo", rect(14, -46, 24, 20))}${p("accent-fill", rect(18, -42, 16, 12))}`, s);

// Molino de viento
export const windmill = (x, y = 254) => at(x, y, `
  ${p("fill-card", "M-20,0 L-12,-100 H12 L20,0 Z")}
  ${p("fill-soft", "M-7,0 V-20 a7,7 0 0 1 14,0 V0 Z")}
  <g>${[0, 90, 180, 270].map((a) => p("fill-card", "M-3,-106 L-12,-162 H8 L3,-106 Z", `transform="rotate(${a} 0 -100)"`)).join("")}${turn(0, -100, 14)}</g>
  ${p("ink-fill", circle(0, -100, 5))}`);

// Molinillo de papel
export const pinwheel = (x, y = 254) => at(x, y, `
  ${p("thin", "M0,0 V-90")}
  <g>${[0, 90, 180, 270].map((a, i) => p(i % 2 ? "fill-card" : "fill-accent", "M0,-96 L0,-124 C14,-124 18,-108 0,-96 Z", `transform="rotate(${a} 0 -96)"`)).join("")}${turn(0, -96, 3)}</g>
  ${p("ink-fill", circle(0, -96, 4))}`);

// Bicicleta en marcha
export const bicycle = (x, y = 252) => {
  const wheel = (cx) => `<g>${p("thin", `${circle(cx, -26, 26)} M${cx - 26},-26 H${cx + 26} M${cx},-52 V0 M${cx - 18},-44 L${cx + 18},-8 M${cx + 18},-44 L${cx - 18},-8`)}${turn(cx, -26, 1.6)}</g>`;
  return at(x, y, `${wheel(-44)}${wheel(44)}
    ${p("thick", "M-44,-26 L-14,-26 L22,-62 L-22,-62 Z M-14,-26 L-28,-72 M22,-62 L44,-26 M22,-62 L18,-78")}
    ${p("thick", "M-38,-74 H-18 M8,-80 H28")}
    ${p("fill-card", "M30,-58 H58 L54,-40 H34 Z")}${p("accent-fill", `${circle(38, -64, 5)} ${circle(50, -66, 5)}`)}`);
};

// Tienda de campaña con banderín
export const tent = (x, y = 252) => at(x, y, `
  ${p("fill-card", "M-70,0 L0,-90 L70,0 Z")}
  ${p("fill-soft", "M-20,0 L0,-56 L20,0 Z")}
  ${p("thin", "M0,-90 V-112")}${g("flag", p("accent-fill", "M0,-112 l20,6 l-20,6 z"))}`);

// Hoguera con chispas
export const campfire = (x, y = 252) => at(x, y, `
  ${p("halo", circle(0, -26, 36))}
  ${g("flicker", p("accent-fill", "M-18,-8 C-24,-26 -10,-36 -8,-52 C0,-40 4,-46 6,-58 C18,-42 24,-26 18,-8 Z"))}
  ${g("flicker l2", p("card-fill", "M-8,-8 C-10,-18 -2,-24 0,-32 C6,-24 10,-16 8,-8 Z"))}
  ${p("thick", "M-30,0 L28,-12 M-28,-12 L30,0")}
  ${p("accent-fill bubble", circle(-6, -60, 2.5))}${p("accent-fill bubble l3", circle(8, -64, 2))}${p("accent-fill bubble l5", circle(0, -70, 2))}`);

// Mariposa que revolotea por un camino
export const butterfly = (path, dur = 16) => g("",
  g("flap", p("fill-accent", "M0,0 C-14,-18 -26,-6 -16,2 C-24,12 -10,18 0,4 Z"), p("fill-card", "M0,0 C14,-18 26,-6 16,2 C24,12 10,18 0,4 Z")),
  p("thin", "M0,-6 V8"), along(path, dur));

// Abeja que da vueltas
export const bee = (path, dur = 9) => g("",
  g("flap", p("fill-card", `${ellipse(-6, -10, 6, 8)} ${ellipse(6, -10, 6, 8)}`)),
  p("fill-accent", ellipse(0, 0, 12, 8)), p("thin", "M-2,-7 V7 M4,-6 V6"), along(path, dur, { rotate: "auto" }));

// Caracol que avanza muy despacio
export const snail = (x, y = 252) => at(x, y, g("crawl",
  p("fill-soft", "M-34,0 C-30,-8 -16,-8 -10,-8 H24 C32,-8 36,-14 38,-22 C42,-14 40,0 30,0 Z"),
  p("thin", "M36,-18 L42,-36 M32,-16 L28,-34"), p("ink-fill", `${circle(42, -38, 3)} ${circle(28, -36, 3)}`),
  p("fill-card", circle(0, -24, 18)), p("thin", "M0,-24 c4,0 6,4 2,8 c-6,4 -14,-2 -12,-10 c2,-10 18,-12 22,-2")));

// Tortuga
export const turtle = (x, y = 252) => at(x, y, g("crawl",
  p("fill-soft", "M30,-14 C44,-14 50,-24 44,-30 C38,-34 30,-28 28,-20 Z"), p("ink-fill", circle(40, -24, 2.5)),
  p("thin", "M-22,0 v-8 M18,0 v-8 M-36,-10 l-8,4"),
  p("fill", "M-36,-8 C-36,-46 32,-46 32,-8 Z"),
  p("faint", "M-20,-8 L-14,-30 L8,-30 L16,-8 M-14,-30 L-2,-40 L8,-30")));

// Conejo que da saltitos
export const rabbit = (x, y = 252) => at(x, y, g("bounce",
  p("fill-card", "M-26,0 C-34,-30 -10,-44 10,-40 C26,-36 30,-14 22,0 Z"),
  g("sway", p("fill-card", "M12,-58 C6,-80 10,-96 16,-96 C22,-94 20,-78 18,-58 Z M22,-56 C24,-78 32,-90 36,-88 C40,-84 34,-70 28,-54 Z")),
  p("fill-card", circle(18, -48, 14)), p("ink-fill", circle(24, -50, 2.5)), p("fill-card", circle(-28, -16, 7))));

// Diente de león que suelta semillas
export function dandelion(x, y = 252) {
  let rays = "", seeds = "";
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6, c = Math.cos(a), s = Math.sin(a);
    rays += `M0,-110 L${(c * 18).toFixed(1)},${(-110 + s * 18).toFixed(1)} `;
  }
  for (let i = 1; i <= 5; i++) seeds += g(`seed l${i}`, p("faint", `M${i * 3},-116 l6,-8 M${i * 3 + 2},-120 l8,-2 M${i * 3 + 2},-120 l4,-8`));
  return at(x, y, `${p("thin", "M0,0 C-6,-40 6,-80 0,-110")}${p("fill-soft", leaf(-14, -20, 14, -30))}${p("faint", rays)}${p("ink-fill", circle(0, -110, 4))}${seeds}`);
}

// Columpio colgado de una rama (x, y = rama)
export const swingSeat = (x, y) => at(x, y, `
  ${p("thick", "M-90,0 C-40,-6 40,4 90,-2")}
  ${g("swing", p("thin", "M-24,0 V110 M24,0 V110"), p("fill", rect(-32, 110, 64, 9)))}`);

// Hamaca entre dos postes
export const hammock = (x, y = 254) => at(x, y, `
  ${p("thick", "M-110,0 V-110 M110,0 V-110")}
  ${g("swing-soft", p("fill-soft", "M-108,-96 C-60,-14 60,-14 108,-96 C60,-46 -60,-46 -108,-96 Z"),
    p("fill-card", "M-36,-46 C-40,-62 -20,-68 -12,-56 Z"))}`);

// Muñeco de nieve con bufanda al viento
export const snowman = (x, y = 252) => at(x, y, `
  ${p("fill-card", circle(0, -34, 34))}${p("fill-card", circle(0, -92, 24))}
  ${p("ink-fill", `${circle(-8, -96, 3)} ${circle(8, -96, 3)} ${circle(0, -50, 3)} ${circle(0, -30, 3)}`)}
  ${p("accent-fill", "M0,-90 l16,4 l-16,4 z")}
  ${p("fill-accent", "M-22,-72 C-8,-66 8,-66 22,-72 V-64 C8,-58 -8,-58 -22,-64 Z")}
  ${g("flag", p("fill-accent", "M18,-68 C30,-66 40,-60 48,-62 L44,-52 C36,-50 26,-56 18,-58 Z"))}
  ${p("thin", "M-30,-58 L-56,-80 M28,-56 L52,-72")}
  ${p("fill", "M-18,-112 H18 V-118 H-18 Z M-12,-118 V-136 H12 V-118 Z")}`);

// Copos de nieve cayendo: lista de [x, y]
export const snowfall = (list) => list.map(([x, y], i) => g(`snow l${(i % 6) + 1}`,
  p("faint", `M${x - 6},${y} h12 M${x - 3},${y - 5} l6,10 M${x + 3},${y - 5} l-6,10`))).join("");

// Lluvia: gotas cayendo en una zona
export const rain = (list) => list.map(([x, y], i) => p(`faint drop l${(i % 6) + 1}`, `M${x},${y} l-3,10`)).join("");

// Hojas que caen desde arriba
export const leaves = (list) => list.map(([x, y], i) => g(`fall l${(i % 6) + 1}`, p(i % 2 ? "accent-fill" : "fill-card", leaf(x, y, 8, i * 50)))).join("");

// Paraguas
export const umbrella = (x, y = 252) => at(x, y, g("rock",
  p("thick", "M0,-104 V-14 c0,12 -16,12 -16,2"),
  p("fill-accent", "M-56,-84 C-52,-130 52,-130 56,-84 C46,-92 34,-92 28,-84 C20,-92 8,-92 0,-84 C-8,-92 -20,-92 -28,-84 C-34,-92 -46,-92 -56,-84 Z")));

// Ondas que se abren en el agua
export const ripples = (x, y, w = 30) => `${p("faint ring", ellipse(x, y, w, w / 4))}${p("faint ring l2", ellipse(x, y, w, w / 4))}`;

// Tren que cruza con humo
export const train = (x, y = 240) => at(x, y, g("cross",
  g("smoke", p("fill-card", circle(156, -66, 7))), g("smoke l2", p("fill-card", circle(156, -66, 7))),
  p("fill-card", rect(0, -40, 60, 32)), p("fill-card", rect(68, -40, 60, 32)),
  p("faint", "M10,-30 h14 v10 h-14z M34,-30 h14 v10 h-14z M78,-30 h14 v10 h-14z M102,-30 h14 v10 h-14z"),
  p("fill", "M136,-40 H186 V-70 H206 V-40 H220 V-8 H136 Z"), p("fill", rect(150, -58, 12, 18)),
  p("card-fill", rect(190, -64, 10, 10)), p("thin", "M60,-18 h8 M128,-18 h8"),
  ...[14, 46, 82, 114, 154, 176, 202].map((cx) => `<g>${p("fill-card", circle(cx, -6, 7))}${p("thin", `M${cx - 7},-6 h14`)}${turn(cx, -6, 1)}</g>`)));

// ── Agua ─────────────────────────────────────────────────────────────────────
export const sea = (y = 226) => p("fill-soft", `M0,270 C10,${y} 60,${y + 4} 130,${y} C200,${y - 4} 260,${y + 4} 330,${y} C400,${y - 4} 470,${y + 2} 510,${y + 4} C520,${y + 20} 520,250 520,270 Z`);
export const waves = (x0, x1, y, cls = "slide") => g(cls, p("faint", wavy(x0, x1, y)));

// Velero
export const sailboat = (x, y, s = 1) => at(x, y, g("bob", g("rock",
  p("thin", "M0,-16 V-96"),
  p("fill-card", "M4,-92 C26,-70 34,-44 36,-22 H4 Z"), p("fill-soft", "M-4,-80 C-20,-60 -26,-40 -28,-22 H-4 Z"),
  g("flag", p("accent-fill", "M0,-96 l14,4 l-14,4 z")),
  p("fill", "M-44,-16 H44 L32,0 H-32 Z"))), s);

// Barquito de papel
export const paperBoat = (x, y) => at(x, y, g("bob", g("rock",
  p("fill-card", "M-12,-14 L2,-42 L14,-14 Z"), p("fill-card", "M-32,-14 H32 L20,0 H-20 Z"))));

// Faro con luz que barre
export const lighthouse = (x, y = 240) => at(x, y, `
  ${g("sweep", p("cone", "M0,-132 L150,-160 L150,-104 Z"))}
  ${p("fill-card", "M-22,0 L-14,-120 H14 L22,0 Z")}
  ${p("fill-soft", "M-20,-30 L-19,-46 H19 L20,-30 Z M-17,-76 L-16,-92 H16 L17,-76 Z")}
  ${p("fill-card", rect(-16, -142, 32, 22))}${p("accent-fill", circle(0, -131, 6))}
  ${p("fill", "M-22,-142 L0,-160 L22,-142 Z")}${p("thin", "M-26,-120 H26")}`);

// Pez que salta del agua
export const jumpingFish = (x, y) => `${ripples(x - 50, y + 6, 18)}${ripples(x + 50, y + 6, 18)}
  ${g("", p("fill-accent", "M-14,0 c8,-10 22,-10 28,0 c-6,10 -20,10 -28,0 z M-14,0 l-10,-7 v14 z"),
    along(`M${x - 50},${y + 6} C${x - 30},${y - 80} ${x + 30},${y - 80} ${x + 50},${y + 6}`, 6, { rotate: "auto", pause: 0.55 }))}`;

// Algas que se mecen
export const seaweed = (x, y = 262, h = 110) => at(x, y, g("sway", p("thick", `M0,0 C-12,${-h / 4} 12,${-h / 2} 0,${(-3 * h) / 4} C-10,${-h * 0.9} 6,${-h} 0,${-h}`)));

// Medusa
export const jelly = (x, y, cls = "") => at(x, y, g(`jelly ${cls}`,
  p("fill-card", "M-22,0 C-22,-30 22,-30 22,0 C16,-4 8,4 0,0 C-8,4 -16,-4 -22,0 Z"),
  p("thin", "M-12,2 C-16,16 -8,24 -12,38 M0,4 C-4,18 4,26 0,42 M12,2 C16,16 8,24 12,38")));

// Pececillo que cruza
export const fish = (x, y, cls = "swim") => at(x, y, g(cls, p("fill-accent", "M-12,0 c6,-8 18,-8 24,0 c-6,8 -18,8 -24,0 z M-12,0 l-9,-6 v12 z")));

// Burbujas que suben: lista de [x, y, r]
export const bubbles = (list) => list.map(([x, y, r = 5], i) => p(`thin bubble l${(i % 6) + 1}`, circle(x, y, r))).join("");

// Castillo de arena con bandera
export const sandcastle = (x, y = 252) => at(x, y, `
  ${p("fill", "M-60,0 V-40 H-44 V-50 H-34 V-40 H-20 V-70 H-8 V-80 H8 V-70 H20 V-40 H34 V-50 H44 V-40 H60 V0 Z")}
  ${p("fill-soft", "M-8,0 V-18 C-8,-28 8,-28 8,-18 V0 Z")}
  ${p("thin", "M0,-80 V-108")}${g("flag", p("accent-fill", "M0,-108 l22,6 l-22,6 z"))}`);

// Isla con arena
export const island = (x, y = 240) => at(x, y, p("fill", "M-80,6 C-60,-22 60,-22 80,6 Z"));

// Ciudad: edificios con ventanas que se encienden
export function skyline(y = 252) {
  const blocks = [[40, 70, 90], [116, 50, 130], [172, 60, 70], [238, 44, 150], [288, 70, 100], [364, 50, 120], [420, 60, 80]];
  let out = "", wins = "";
  blocks.forEach(([x, w, h], i) => {
    out += p(i % 2 ? "fill-card" : "fill-soft", rect(x, y - h, w, h));
    for (let r = 0; r < Math.floor((h - 20) / 24); r++)
      for (let c = 0; c < Math.floor((w - 8) / 18); c++)
        if ((r * 3 + c + i) % 4 !== 0) wins += p(`accent-fill glint l${((r + c + i) % 6) + 1}`, rect(x + 8 + c * 18, y - h + 12 + r * 24, 8, 10));
  });
  return out + wins;
}

// Puente de arco sobre el río
export const bridge = (y = 210) => `
  ${p("fill-card", `M60,${y} H460 V${y + 14} H440 C420,${y + 64} 300,${y + 64} 280,${y + 14} H240 C220,${y + 64} 100,${y + 64} 80,${y + 14} H60 Z`)}
  ${p("thin", `M60,${y} V${y - 26} H460 V${y} M120,${y} V${y - 26} M180,${y} V${y - 26} M340,${y} V${y - 26} M400,${y} V${y - 26}`)}`;

// Ola que rompe dibujándose
export const bigWave = `${p("fill-soft", "M0,270 C60,260 110,250 150,226 C190,200 210,150 270,140 C330,132 360,170 340,190 C326,204 300,196 304,180 C310,166 330,170 330,170 C380,200 440,236 520,244 V270 Z")}`;

// Globo terráqueo que gira
export const globe = (x, y = 252) => at(x, y, `
  ${p("fill", "M-30,0 C-30,-10 30,-10 30,0 Z")}${p("thin", "M0,-8 V-24")}
  ${p("thin", "M-44,-62 A46,46 0 0,0 30,-26")}
  ${p("fill-soft", circle(0, -70, 36))}
  ${p("faint", "M-34,-58 H34 M-34,-82 H34 M-36,-70 H36")}
  ${p("faint meridian", ellipse(0, -70, 20, 36))}${p("faint meridian l2", ellipse(0, -70, 20, 36))}${p("faint meridian l4", ellipse(0, -70, 20, 36))}`);

// Telescopio apuntando arriba a la derecha
export const telescope = (x, y = 252) => at(x, y, `
  ${p("thin", "M0,-60 L-30,0 M0,-60 L30,0 M0,-60 V0")}
  ${p("fill", "M-40,-70 L36,-118 L44,-104 L-32,-56 Z")}${p("fill-card", "M36,-118 L48,-126 L56,-110 L44,-104 Z")}`);

// Nido con pajarito
export const nest = (x, y) => at(x, y, `
  ${g("bounce", p("fill-card", "M-14,-14 C-18,-34 10,-38 16,-24 C22,-30 30,-28 28,-20 C24,-12 10,-6 -14,-14 Z"),
    p("accent-fill", "M24,-30 l10,3 l-10,3 z"), p("ink-fill", circle(14, -28, 2.5)))}
  ${p("fill", "M-36,-12 C-34,8 34,8 36,-12 Z")}${p("faint", "M-30,-6 C-10,0 10,-8 30,-4 M-24,0 C-8,4 8,-2 24,2")}`);

// Pájaros en un cable
export const wire = (y = 110) => `${p("thin", `M0,${y} Q260,${y + 40} 520,${y}`)}
  ${[[120, 4], [190, 1], [330, 3]].map(([x, k]) => at(x, y + 18 + (x > 260 ? -2 : 2), g(`bob l${k}`,
    p("fill-card", "M-12,0 C-16,-18 6,-22 10,-12 C16,-16 22,-14 20,-8 C16,-2 6,2 -12,0 Z"), p("ink-fill", circle(8, -12, 2)), p("accent-fill", "M18,-12 l7,2 l-7,2 z")))).join("")}
  ${p("thick", `M30,${y - 30} V262 M490,${y - 30} V262`)}`;

// Rana que salta entre nenúfares
export const frog = (x0, y0, x1, y1) => `
  ${p("fill-soft", ellipse(x0, y0, 30, 8))}${p("fill-soft", ellipse(x1, y1, 30, 8))}${ripples(x1, y1, 22)}
  ${g("", p("fill-accent", "M-16,0 C-18,-20 18,-20 16,0 Z"), p("fill-card", `${circle(-7, -16, 5)} ${circle(7, -16, 5)}`), p("ink-fill", `${circle(-7, -16, 2)} ${circle(7, -16, 2)}`),
    `<animateMotion dur="8s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0.5;0.5;1;1" keyTimes="0;0.16;0.5;0.66;1" keySplines="0.4 0 0.6 1;0 0 1 1;0.4 0 0.6 1;0 0 1 1" path="M${x0},${y0 - 2} C${x0 + 30},${y0 - 90} ${x1 - 30},${y1 - 90} ${x1},${y1 - 2} C${x1 - 30},${y1 - 70} ${x0 + 30},${y0 - 70} ${x0},${y0 - 2}"/>`)}`;
