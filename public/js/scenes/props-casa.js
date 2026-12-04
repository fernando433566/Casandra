// Casandra — objetos de interior. Cada función dibuja el objeto con su base en (x, y).
// Los movimientos son clases de public/scenes.css; .l1–.l6 desfasan copias del mismo.
import { at, p, g, circle, ellipse, rect, star, leaf, heart, turn } from "./kit.js";

// Taza con vapor
export const mug = (x, y = 250) => at(x, y, `
  ${p("fill", "M-22,-40 h44 v26 a14 14 0 0 1 -14 14 h-16 a14 14 0 0 1 -14 -14 z")}
  ${p("thin", "M22,-32 c14,0 14,18 0,18")}
  ${p("thin steam s1", "M-8,-50 c-6,-8 6,-12 0,-22")}${p("thin steam s2", "M8,-50 c-6,-8 6,-12 0,-22")}`);

// Maceta con hojas que se mecen
export const plant = (x, y = 250, s = 1) => at(x, y, `
  ${p("fill", "M-14,0 l-6,-34 h40 l-6,34 z")}
  ${p("thin sway", "M0,-34 C-4,-60 -18,-68 -28,-74 C-20,-54 -10,-46 0,-34")}
  ${p("thin sway d2", "M0,-34 C4,-62 18,-72 30,-76 C22,-56 12,-46 0,-34")}
  ${p("thin sway d3", "M0,-34 C0,-54 0,-74 2,-90")}`, s);

// Planta alta de hojas grandes
export const tallPlant = (x, y = 250) => at(x, y, `
  ${g("sway", p("fill-soft", leaf(-22, -96, 22, -60)), p("fill-soft", leaf(22, -110, 22, -120)), p("fill-soft", leaf(-6, -128, 20, -95)))}
  ${p("thin", "M0,-40 C-4,-70 -14,-84 -22,-96 M0,-40 C4,-74 14,-96 22,-110 M0,-40 C0,-80 -4,-110 -6,-128")}
  ${p("fill", "M-22,0 l-6,-40 h56 l-6,40 z")}`);

// Lámpara de escritorio con su cono de luz
export const lamp = (x, y = 250) => at(x, y, `
  ${p("cone", "M30,-70 L46,-86 L104,0 L12,0 Z")}
  ${p("fill", "M-30,0 C-30,-12 22,-12 22,0 Z")}
  ${p("thin", "M-4,-8 L-16,-62 L14,-96")}
  ${p("fill", "M6,-108 L46,-86 L30,-70 Z")}
  ${p("accent-fill", circle(-16, -62, 5))}`);

// Lámpara de pie
export const floorLamp = (x, y = 252) => at(x, y, `
  ${p("cone", "M-20,-150 L20,-150 L60,0 L-60,0 Z")}
  ${p("thin", "M0,0 V-150 M-22,0 H22")}
  ${p("fill-card", "M-26,-150 L-16,-190 H16 L26,-150 Z")}`);

// Pila de libros con cinta
export const books = (x, y = 250) => at(x, y, `
  ${p("fill-soft", rect(-40, -14, 80, 14))}${p("fill-card", rect(-34, -26, 70, 12))}${p("fill", rect(-38, -40, 74, 14))}
  ${p("faint", "M-30,-7 h50 M-26,-20 h40")}
  ${g("swing l2", p("accent-fill", "M14,-26 h6 v18 l-3,-4 l-3,4 z"))}`);

// Estantería con libros de pie
export const shelf = (x, y) => at(x, y, `
  ${p("thick", "M-80,0 H80")}
  ${p("fill", rect(-70, -40, 12, 40))}${p("fill-card", rect(-56, -46, 12, 46))}${p("fill-soft", rect(-42, -36, 14, 36))}
  ${p("fill", "M-24,0 L-14,-40 L-4,-38 L-14,0 Z")}
  ${p("fill-soft", "M40,0 l-4,-18 h28 l-4,18 z")}${g("sway", p("thin", "M50,-18 C46,-32 38,-34 32,-38 M50,-18 C54,-32 62,-36 68,-38"))}`);

// Portátil escribiendo
export const laptop = (x, y = 250) => at(x, y, `
  ${p("fill-card", "M-48,-8 L-42,-80 H42 L48,-8 Z")}
  ${p("fill", "M-66,0 L-56,-10 H56 L66,0 Z")}
  ${p("faint type-line", "M-30,-64 H12", `pathLength="1"`)}
  ${p("faint type-line w1", "M-30,-50 H24", `pathLength="1"`)}
  ${p("faint type-line w2", "M-30,-36 H4", `pathLength="1"`)}
  ${p("accent-fill caret", rect(10, -42, 4, 12))}`);

// Reloj de pared (centro en x, y)
export const wallClock = (x, y) => at(x, y, `
  ${p("fill-card", circle(0, 0, 30))}
  ${p("faint", "M0,-24 v5 M24,0 h-5 M0,24 v-5 M-24,0 h5")}
  <g>${p("thick", "M0,0 V-14")}${turn(0, 0, 240)}</g>
  <g>${p("thin", "M0,0 V-22")}${turn(0, 0, 20)}</g>
  ${p("accent-fill", circle(0, 0, 4))}`);

// Vela con llama
export const candle = (x, y = 250, h = 44) => at(x, y, `
  ${p("halo", circle(0, -h - 18, 22))}
  ${p("fill-card", rect(-9, -h, 18, h))}
  ${p("thin", `M0,${-h} v-6`)}
  ${g("flicker", p("accent-fill", `M0,${-h - 6} C-8,${-h - 12} -6,${-h - 22} 0,${-h - 32} C6,${-h - 22} 8,${-h - 12} 0,${-h - 6} Z`))}`);

// Pecera con pez y burbujas
export const fishbowl = (x, y = 250) => at(x, y, `
  ${p("fill-soft", "M-30,-6 C-52,-22 -50,-66 -24,-80 H24 C50,-66 52,-22 30,-6 Z")}
  ${p("faint", "M-40,-60 C-20,-56 20,-64 40,-60")}
  ${p("thin sway", "M-16,-8 c-4,-10 4,-16 0,-26")}
  ${g("swim", p("accent-fill", "M-10,-34 c6,-8 16,-8 20,0 c-4,8 -14,8 -20,0 z M-10,-34 l-9,-6 v12 z"))}
  ${p("thin fizz", circle(8, -46, 3))}${p("thin fizz l2", circle(14, -50, 2))}
  ${p("fill", rect(-34, -8, 68, 8))}`);

// Radio con altavoz que late
export const radio = (x, y = 250) => at(x, y, `
  ${p("thin", "M-30,-60 L-48,-100")}
  ${p("fill-card", "M-52,0 V-54 Q-52,-62 -44,-62 H44 Q52,-62 52,-54 V0 Z")}
  ${g("pulse", p("fill-soft", circle(-22, -30, 16)))}
  ${p("faint", "M10,-44 h28 M10,-32 h28 M10,-20 h28")}
  ${p("accent-fill", circle(30, -52, 4))}`);

// Nota musical que flota
export const note = (x, y, cls = "") => g(`bob ${cls}`,
  p("thin", `M${x},${y} V${y - 28} q10,6 14,16`), p("ink-fill", circle(x - 5, y, 6)));

// Reloj de arena que se da la vuelta
export const hourglass = (x, y = 250) => at(x, y, g("flip",
  p("fill-card", "M-18,-88 C-18,-58 -4,-54 -4,-46 C-4,-38 -18,-34 -18,-4 H18 C18,-34 4,-38 4,-46 C4,-54 18,-58 18,-88 Z"),
  p("accent-fill", "M-13,-64 C-6,-54 6,-54 13,-64 Z"),
  p("accent-fill", "M-16,-5 C-14,-20 14,-20 16,-5 Z"),
  p("sand", "M0,-48 V-16"),
  p("thick", "M-26,-92 H26 M-26,0 H26")));

// Metrónomo
export const metronome = (x, y = 250) => at(x, y, `
  ${p("fill", "M-28,0 L-12,-96 H12 L28,0 Z")}
  ${p("fill-card", "M-17,-12 L-8,-82 H8 L17,-12 Z")}
  ${g("tick", p("thick", "M0,-14 V-84"), p("accent-fill", rect(-6, -66, 12, 10)))}`);

// Ovillo con agujas
export const yarn = (x, y = 250) => at(x, y, `
  ${p("thin", "M18,-8 C50,-4 70,4 110,0")}
  ${g("rock", p("fill-soft", circle(0, -22, 22)), p("faint", "M-16,-36 C-4,-24 -4,-12 -14,-6 M-6,-43 C10,-30 12,-12 4,-1 M8,-42 C20,-32 22,-18 18,-8"),
    p("thick", "M-30,-52 L14,-16 M-18,-60 L-2,-14"))}`);

// Sobre con un corazón que sale
export const letter = (x, y = 250) => at(x, y, `
  ${g("up-short", p("accent-fill", heart(0, -48, 1)))}
  ${p("fill-card", rect(-40, -50, 80, 50))}
  ${p("thin", "M-40,-50 L0,-20 L40,-50 M-40,0 L-12,-24 M40,0 L12,-24")}`);

// Guitarra de pie
export const guitar = (x, y = 250) => at(x, y, `
  ${p("fill-soft", "M-5,-66 V-140 H5 V-66 Z")}
  ${p("fill", "M-9,-140 L-8,-164 H8 L9,-140 Z")}
  ${p("fill", "M0,-4 C-28,-4 -36,-24 -24,-38 C-32,-52 -22,-68 -8,-68 C-4,-74 4,-74 8,-68 C22,-68 32,-52 24,-38 C36,-24 28,-4 0,-4 Z")}
  ${p("fill-card", circle(0, -40, 8))}
  ${g("strum", p("string", "M-2,-12 V-152 M2,-12 V-152"))}
  ${p("thin", "M-10,-16 H10")}`);

// Caballete con un cuadro que se pinta solo
export const easel = (x, y = 252) => at(x, y, `
  ${p("thin", "M-40,0 L-6,-150 M40,0 L6,-150 M0,-56 V0")}
  ${p("fill-card", rect(-54, -140, 108, 84))}
  ${p("paint", "M-44,-72 C-30,-92 -14,-92 -2,-78 C10,-96 30,-98 44,-74", `pathLength="1"`)}
  ${p("paint w1", circle(24, -116, 9), `pathLength="1"`)}
  ${p("thick", "M-60,-54 H60")}`);

// Perro durmiendo en su cojín
export const dog = (x, y = 250) => at(x, y, `
  ${p("fill-soft", "M-96,0 C-96,-14 96,-14 96,0 Z")}
  ${g("wag", p("thin", "M44,-14 C58,-18 66,-28 68,-40"))}
  ${p("fill", "M-46,-4 C-52,-30 -26,-48 4,-48 C34,-48 52,-30 48,-4 Z")}
  ${g("breathe", p("fill", "M-50,-2 C-72,-2 -78,-24 -66,-34 C-56,-42 -36,-38 -32,-24 C-30,-12 -38,-2 -50,-2 Z"),
    p("fill-soft", "M-58,-34 C-66,-28 -66,-14 -58,-10 C-54,-16 -52,-26 -50,-34 Z"),
    p("thin", "M-70,-20 q4,3 8,0"), p("ink-fill", circle(-76, -14, 3)))}`);

// Planta colgante que se balancea (x, y = gancho del techo)
export const hangingPlant = (x, y) => at(x, y, g("swing-soft",
  p("thin", "M0,0 L-18,70 M0,0 L18,70"),
  p("fill", "M-24,70 h48 l-6,24 h-36 z"),
  p("thin", "M-16,80 C-30,96 -24,114 -32,128 M16,80 C30,98 24,112 32,124 M0,94 C-4,108 4,118 0,132"),
  p("fill-soft", leaf(-30, 112, 7, 70)), p("fill-soft", leaf(28, 108, 7, 110)), p("fill-soft", leaf(-2, 124, 7, 90))));

// Móvil de estrellas (x, y = punto del techo)
export const mobile = (x, y) => at(x, y, `${p("thin", "M0,0 V22")}${g("swing-soft",
  p("thin", "M-60,22 H60"),
  g("swing l1", p("thin", "M-60,22 V52"), p("fill-card", star(-60, 64, 13))),
  g("swing l3", p("thin", "M0,22 V70"), p("accent-fill", star(0, 82, 11))),
  g("swing l5", p("thin", "M60,22 V46"), p("fill-soft", "M48,60 c-10,0 -10,-14 0,-14 c2,-10 18,-10 20,0 c10,0 10,14 0,14 z")))}`);

// Guirnalda de luces de x0 a x1, colgando `sag`
export function lights(x0, x1, y, sag = 30, n = 7) {
  const mx = (x0 + x1) / 2;
  let bulbs = "";
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), bx = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, by = y + 2 * t * (1 - t) * sag * 2;
    bulbs += g(`tw l${(i % 6) + 1}`, p(i % 2 ? "accent-fill" : "fill-card", ellipse(bx, by + 8, 5, 7)));
  }
  return `${p("thin", `M${x0},${y} Q${mx},${y + sag * 2} ${x1},${y}`)}${bulbs}`;
}

// Banderines de fiesta
export function bunting(x0, x1, y, sag = 20, n = 7) {
  const mx = (x0 + x1) / 2, fills = ["fill-card", "fill-soft", "fill"];
  let flags = "";
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), bx = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, by = y + 2 * t * (1 - t) * sag * 2;
    flags += g(`swing l${(i % 6) + 1}`, p(fills[i % 3], `M${bx - 11},${by} h22 l-11,22 z`));
  }
  return `${p("thin", `M${x0},${y} Q${mx},${y + sag * 2} ${x1},${y}`)}${flags}`;
}

// Tarta con vela
export const cake = (x, y = 250) => at(x, y, `
  ${p("thin", "M-62,2 H62")}
  ${p("fill-card", rect(-44, -30, 88, 30))}${p("fill-soft", rect(-34, -54, 68, 24))}
  ${p("thin", "M-44,-24 c8,8 14,-6 22,2 c8,8 14,-6 22,2 c8,8 14,-6 22,2 c8,8 14,-6 22,-2")}
  ${p("fill", rect(-4, -72, 8, 18))}
  ${p("halo", circle(0, -84, 16))}
  ${g("flicker", p("accent-fill", "M0,-74 C-6,-78 -5,-86 0,-94 C5,-86 6,-78 0,-74 Z"))}`);

// Olla al fuego con la tapa bailando
export const pot = (x, y = 250) => at(x, y, `
  ${p("thick", "M-64,4 H64")}
  ${p("fill", "M-44,-4 V-46 H44 V-4 Q44,0 40,0 H-40 Q-44,0 -44,-4 Z")}
  ${p("thin", "M-44,-36 h-12 M44,-36 h12")}
  ${g("jiggle", p("fill-card", "M-48,-46 C-40,-60 40,-60 48,-46 Z"), p("ink-fill", circle(0, -60, 5)))}
  ${p("thin steam s1", "M-16,-70 c-6,-8 6,-12 0,-22")}${p("thin steam s2", "M0,-74 c-6,-8 6,-12 0,-22")}${p("thin steam s1 l3", "M16,-70 c-6,-8 6,-12 0,-22")}`);

// Piano de pared con teclas que se hunden
export function piano(x, y = 252) {
  let keys = "";
  for (let i = 0; i < 10; i++) keys += g(i === 2 ? "press" : i === 5 ? "press l2" : i === 8 ? "press l4" : "", p("fill-card", rect(-80 + i * 16, -62, 16, 30)));
  let black = "";
  for (const i of [1, 2, 4, 5, 6, 8, 9]) black += p("ink-fill", rect(-84 + i * 16, -62, 8, 18));
  return at(x, y, `
    ${p("fill", "M-92,0 V-120 H92 V0 Z")}
    ${p("fill-card", "M-30,-120 L-24,-148 H24 L30,-120 Z")}
    ${p("faint", "M-18,-140 h36 M-18,-132 h36")}
    ${keys}${black}
    ${p("thin", "M-92,-32 H92 M-80,0 V-20 M80,0 V-20")}`);
}

// Máquina de escribir
export const typewriter = (x, y = 250) => at(x, y, `
  ${p("fill-card", rect(-30, -112, 60, 62))}
  ${p("faint type-line", "M-20,-98 H18", `pathLength="1"`)}${p("faint type-line w1", "M-20,-86 H10", `pathLength="1"`)}${p("faint type-line w2", "M-20,-74 H16", `pathLength="1"`)}
  ${p("fill-soft", rect(-50, -54, 100, 12))}
  ${p("fill", "M-62,0 L-52,-42 H52 L62,0 Z")}
  ${p("ink-fill", `${circle(-36, -24, 4)} ${circle(-18, -24, 4)} ${circle(0, -24, 4)} ${circle(18, -24, 4)} ${circle(36, -24, 4)} ${circle(-27, -12, 4)} ${circle(-9, -12, 4)} ${circle(9, -12, 4)} ${circle(27, -12, 4)}`)}`);

// Campanillas de viento (x, y = punto de anclaje)
export function chimes(x, y) {
  let tubes = "";
  [[-22, 50], [-11, 66], [0, 58], [11, 72], [22, 46]].forEach(([tx, len], i) => {
    tubes += g(`swing l${i + 1}`, p("thin", `M${tx},24 V32`), p("fill-card", rect(tx - 4, 32, 8, len)));
  });
  return at(x, y, `${p("thin", "M0,0 V14")}${p("fill", "M-30,24 C-30,10 30,10 30,24 Z")}${tubes}
    ${g("swing l3", p("thin", "M0,24 V96"), p("accent-fill", leaf(0, 108, 10, 90)))}`);
}

// Pato de goma en la bañera
export const bath = (x, y = 250) => at(x, y, `
  ${p("fill-card", "M-140,-60 H140 V-30 C140,4 -140,4 -140,-30 Z")}
  ${p("thin", "M-120,-6 l-6,10 M120,-6 l6,10")}
  ${g("bob", g("rock",
    p("fill-accent", "M-26,-56 C-34,-72 -22,-84 -6,-80 C-12,-94 4,-106 16,-96 C24,-90 22,-80 14,-76 C30,-78 34,-62 22,-56 Z"),
    p("fill-card", "M22,-92 l12,4 l-12,4 z"), p("ink-fill", circle(12, -94, 2.5)), p("thin", "M-10,-68 q10,4 18,-4")))}
  ${p("fill-soft", "M-136,-50 C-110,-58 -90,-44 -60,-52 C-30,-60 0,-44 30,-52 C60,-60 90,-44 136,-50 V-44 C110,-30 -110,-30 -136,-44 Z")}
  ${p("thin bubble", circle(-80, -70, 7))}${p("thin bubble l2", circle(-60, -66, 5))}${p("thin bubble l4", circle(70, -70, 6))}${p("thin bubble l5", circle(90, -66, 4))}`);

// Sillón
export const armchair = (x, y = 252) => at(x, y, `
  ${p("fill", "M-60,-44 C-62,-96 62,-96 60,-44 Z")}
  ${p("fill-soft", "M-70,-6 V-50 C-70,-62 -50,-62 -50,-50 V-30 H50 V-50 C50,-62 70,-62 70,-50 V-6 Z")}
  ${p("fill-card", "M-50,-30 H50 V-12 H-50 Z")}
  ${p("thin", "M-60,-6 V4 M60,-6 V4")}`);

// Sofá con cojín
export const sofa = (x, y = 252) => at(x, y, `
  ${p("fill", "M-100,-40 C-100,-80 100,-80 100,-40 Z")}
  ${p("fill-soft", "M-116,-6 V-50 C-116,-62 -96,-62 -96,-50 V-30 H96 V-50 C96,-62 116,-62 116,-50 V-6 Z")}
  ${p("fill-card", "M-96,-30 H96 V-12 H-96 Z")}
  ${g("breathe", p("fill-card", "M-80,-30 C-90,-50 -70,-62 -54,-56 C-44,-52 -44,-36 -50,-30 Z"))}
  ${p("thin", "M-104,-6 V4 M104,-6 V4")}`);

// Cafetera italiana
export const moka = (x, y = 250) => at(x, y, `
  ${p("fill", "M-20,0 L-24,-36 H24 L20,0 Z")}
  ${p("fill-card", "M-24,-36 L-18,-44 H18 L24,-36 Z")}
  ${p("fill", "M-18,-44 L-22,-80 H22 L18,-44 Z")}
  ${p("thin", "M22,-74 C38,-72 38,-52 22,-50")}
  ${p("fill-card", "M-22,-80 C-16,-92 16,-92 22,-80 Z")}
  ${p("thin", "M-22,-76 l-10,-4")}
  ${p("thin steam s1", "M-34,-84 c-6,-8 6,-12 0,-22")}${p("thin steam s2", "M-26,-92 c-6,-8 6,-12 0,-22")}`);

// Tostadora con tostadas que saltan
export const toaster = (x, y = 250) => at(x, y, `
  ${g("toast", p("fill-card", "M-34,-54 V-80 C-34,-88 -10,-88 -10,-80 V-54 Z"), p("fill-card", "M6,-54 V-80 C6,-88 30,-88 30,-80 V-54 Z"))}
  ${p("fill", "M-50,0 V-48 C-50,-62 50,-62 50,-48 V0 Z")}
  ${p("thick", "M-34,-54 H-10 M6,-54 H30")}
  ${p("thin", "M50,-34 h10")}${p("faint", "M-30,-30 h60")}`);

// Lavadora con el tambor girando
export const washer = (x, y = 252) => at(x, y, `
  ${p("fill-card", rect(-54, -120, 108, 120))}
  ${p("thin", "M-54,-96 H54")}${p("accent-fill", circle(36, -108, 4))}${p("faint", "M-40,-108 h30")}
  ${p("fill-soft", circle(0, -50, 34))}
  <g>${p("thin", "M-20,-50 C-20,-66 0,-70 6,-58 C12,-46 26,-48 26,-56 M-14,-34 C-4,-30 6,-36 10,-30")}${turn(0, -50, 4)}</g>
  ${p("thin", circle(0, -50, 34))}
  ${p("thin bubble", circle(-20, -96, 5))}${p("thin bubble l3", circle(14, -98, 4))}`);

// Ventilador
export const fan = (x, y = 250) => at(x, y, `
  ${p("thin", "M0,-60 V-4")}${p("fill", "M-26,0 C-26,-10 26,-10 26,0 Z")}
  ${p("fill-card", circle(0, -96, 38))}
  <g>${[0, 120, 240].map((a) => p("fill-soft", "M0,-96 C-10,-110 -6,-128 6,-128 C16,-124 12,-106 0,-96 Z", `transform="rotate(${a} 0 -96)"`)).join("")}${turn(0, -96, 1.2)}</g>
  ${p("accent-fill", circle(0, -96, 5))}`);

// Tablón de corcho con notas que aletean (x, y = esquina superior izquierda)
export const board = (x, y) => at(x, y, `
  ${p("fill-soft", rect(0, 0, 150, 100))}
  ${g("swing-soft l1", p("fill-card", rect(12, 12, 36, 34)), p("faint", "M18,26 h22 M18,36 h16"))}
  ${g("swing-soft l3", p("fill", rect(60, 10, 36, 36)))}
  ${g("swing-soft l5", p("fill-card", rect(104, 18, 34, 32)), p("faint", "M110,32 h20"))}
  ${g("swing-soft l2", p("fill-card", rect(26, 56, 40, 34)))}
  ${g("swing-soft l4", p("fill", rect(84, 58, 40, 32)))}
  ${p("accent-fill", `${circle(30, 14, 3.5)} ${circle(78, 12, 3.5)} ${circle(121, 20, 3.5)} ${circle(46, 58, 3.5)} ${circle(104, 60, 3.5)}`)}`);

// Bombilla colgante que se enciende (x, y = techo)
export const bulb = (x, y, len = 80) => at(x, y, g("swing-soft",
  p("thin", `M0,0 V${len}`),
  p("halo", circle(0, len + 34, 34)),
  p("fill", rect(-8, len, 16, 12)),
  p("fill-card", `M-8,${len + 12} C-26,${len + 22} -22,${len + 50} 0,${len + 52} C22,${len + 50} 26,${len + 22} 8,${len + 12} Z`),
  p("thin", `M-4,${len + 40} l4,-10 l4,10`)));

// Calendario de taco: la hoja de hoy se levanta (x, y = base)
export const calendar = (x, y = 250) => at(x, y, `
  ${p("fill-card", rect(-40, -90, 80, 90))}
  ${p("faint", "M-16,-46 h32 M-12,-30 h24")}
  ${g("page", p("fill-card", rect(-40, -76, 80, 76)), p("faint", "M-16,-46 h32"), p("accent-fill", "M-8,-30 h16 v-8 h-16z"))}
  ${p("fill", rect(-40, -90, 80, 16))}
  ${p("thin", "M-20,-94 v8 M20,-94 v8")}`);

// Auriculares sobre la mesa
export const headphones = (x, y = 250) => at(x, y, `
  ${p("thick", "M-34,-20 C-34,-70 34,-70 34,-20")}
  ${p("fill", "M-44,-2 V-30 C-44,-36 -26,-36 -26,-30 V-2 C-26,4 -44,4 -44,-2 Z")}
  ${p("fill", "M26,-2 V-30 C26,-36 44,-36 44,-30 V-2 C44,4 26,4 26,-2 Z")}`);

// Taburete
export const stool = (x, y = 252) => at(x, y, `${p("fill", "M-26,-50 H26 V-42 H-26 Z")}${p("thin", "M-20,-42 L-26,0 M20,-42 L26,0 M-22,-20 H22")}`);

// Ventana con cortinas (x, y = esquina superior izquierda; 160×150)
export const windowFrame = (x, y) => at(x, y, `
  ${p("fill-card", rect(0, 0, 160, 150))}
  ${p("thin", "M80,0 V150 M0,75 H160")}
  ${p("thin", rect(0, 0, 160, 150))}
  ${p("thin", "M-20,-10 H180")}
  ${p("fill-soft curtain", "M-14,-8 C2,40 -12,100 4,156 L-14,156 C-28,100 -12,40 -30,-8 Z")}
  ${p("fill-soft curtain d2", "M174,-8 C158,40 172,100 156,156 L174,156 C188,100 172,40 190,-8 Z")}`);
