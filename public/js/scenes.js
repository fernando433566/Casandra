// Casandra — escenas de la ilustración principal.
// Todas comparten lienzo (520×300), la mancha orgánica que respira y un trazo que se dibuja
// (.scribble). Al cargar la página se elige una que no haya salido todavía; cuando han
// salido todas, la cuenta vuelve a empezar.

const BLOB_D = [
  "M260.0,64.3 C288.6,65.0 316.6,83.7 331.5,108.7 C346.3,133.7 351.2,170.8 337.5,194.8 C323.8,218.7 288.4,234.5 260.0,233.7 C231.6,233.0 204.2,215.5 189.3,190.8 C174.4,166.2 168.8,129.4 182.4,105.2 C195.9,80.9 231.4,63.6 260.0,64.3Z",
  "M260.0,59.1 C291.1,59.2 324.0,76.1 340.9,103.3 C357.9,130.5 364.0,174.6 348.5,201.1 C333.0,227.5 292.3,242.1 260.0,241.2 C227.7,240.2 195.8,222.6 180.2,196.1 C164.5,169.6 163.2,129.2 178.5,103.0 C193.8,76.7 228.9,59.1 260.0,59.1Z",
  "M260.0,47.8 C292.0,46.6 332.1,69.3 349.0,98.6 C365.8,127.9 364.9,175.1 347.8,200.7 C330.8,226.3 292.5,232.7 260.0,232.0 C227.5,231.3 193.4,221.5 178.4,197.1 C163.5,172.7 166.3,133.5 181.9,104.9 C197.5,76.3 228.0,49.0 260.0,47.8Z",
];
// Mancha orgánica centrada en (cx, cy), que cambia de forma despacio
function blob(cx, cy, s = 1, extra = "") {
  const values = [...BLOB_D, BLOB_D[0]].join(";");
  return `<g transform="translate(${cx - 260 * s} ${cy - 150 * s}) scale(${s})"><g class="blob-wrap ${extra}"><path class="blob" d="${BLOB_D[0]}">
    <animate attributeName="d" dur="14s" repeatCount="indefinite" calcMode="spline"
      keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" values="${values}"/></path></g></g>`;
}
const DESK = `<path class="thin" d="M30,252 C150,248 330,256 490,250"/>`;
const MUG = (x = 0) => `<g transform="translate(${x} 0)">
  <path class="fill" d="M410,210 h44 v26 a14 14 0 0 1 -14 14 h-16 a14 14 0 0 1 -14 -14 z"/>
  <path class="thin" d="M454,218 c14,0 14,18 0,18"/>
  <path class="thin steam s1" d="M424,200 c-6,-8 6,-12 0,-22"/><path class="thin steam s2" d="M440,200 c-6,-8 6,-12 0,-22"/></g>`;
const circle = (cx, cy, r) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`;

export const SCENES = [
  {
    id: "escritorio", name: "Escritorio",
    captions: ["Organizando ideas", "Ordenando el escritorio", "Todo en calma"],
    svg: `${blob(260, 150)}<g class="ink">
      <path class="scribble" pathLength="1" d="M140,196 C170,195 196,188 220,184 C285,178 282,88 246,88 C210,88 205,150 240,182 C262,203 300,196 320,190 C372,176 372,118 350,118 C328,118 330,172 360,188 C376,196 392,197 402,196"/>
      ${DESK}
      <path class="fill" d="M70,250 l-6,-34 h40 l-6,34 z"/>
      <path class="thin sway" d="M84,216 C80,190 66,182 56,176 C64,196 74,204 84,216"/>
      <path class="thin sway d2" d="M84,216 C88,188 102,178 114,174 C106,194 96,204 84,216"/>
      <path class="thin sway d3" d="M84,216 C84,196 84,176 86,160"/>
      ${MUG()}</g>`,
  },
  {
    id: "lectura", name: "Lectura",
    captions: ["Leyendo un rato", "Pasando página", "Con calma"],
    svg: `${blob(255, 140)}<g class="ink">
      <path class="cone" d="M162,156 L262,238 L176,244 Z"/>
      <path class="thin" d="M88,250 h44 M110,250 V176 L146,140"/>
      <path class="fill" d="M128,132 L170,118 L180,150 L140,163 Z"/>
      <path class="fill-card" d="M180,246 C212,232 244,232 262,242 C280,232 312,232 344,246 L344,210 C312,196 280,196 262,206 C244,196 212,196 180,210 Z"/>
      <path class="thin" d="M262,206 V242"/>
      <path class="faint" d="M196,220 C214,214 232,214 248,218 M196,230 C214,224 232,224 248,228 M276,218 C292,214 310,214 328,220 M276,228 C292,224 310,224 328,230"/>
      <path class="scribble" pathLength="1" d="M262,204 C254,176 280,160 300,150 C330,134 330,98 304,98 C278,98 282,140 312,140 C346,140 362,106 392,98"/>
      ${DESK}${MUG(10)}</g>`,
  },
  {
    id: "gato", name: "Gato",
    captions: ["Siesta en curso", "La casa ronronea", "Sin prisas"],
    svg: `${blob(272, 150, 0.95)}<g class="ink">
      <path class="fill-soft" d="M168,248 C158,222 200,212 270,212 C340,212 382,222 372,248 Z"/>
      <path class="fill" d="M196,226 C192,190 236,170 274,174 C312,178 336,198 332,226 C300,233 230,233 196,226 Z"/>
      <path class="thin tail" d="M330,222 C362,222 368,194 348,188 C338,186 333,197 341,202"/>
      <path class="fill breathe" d="M196,227 C176,227 165,207 175,192 C183,180 204,180 214,190 C223,200 217,222 196,227 Z"/>
      <path class="thin" d="M178,190 L173,171 L190,181 M204,183 L211,166 L216,186"/>
      <path class="thin" d="M183,205 q5,4 10,0"/>
      <path class="scribble" pathLength="1" d="M224,160 h16 l-16,16 h16 M252,128 h22 l-22,22 h22 M288,90 h28 l-28,28 h28"/>
      <path class="fill-soft" d="${circle(420, 236, 16)}"/>
      <path class="faint" d="M408,230 C416,222 430,226 432,238 M410,244 C420,236 430,240 434,246"/>
      ${DESK}</g>`,
  },
  {
    id: "ventana", name: "Ventana",
    captions: ["Mirando por la ventana", "Nubes de paso", "Aire fresco"],
    svg: `<g class="ink">
      <path class="fill-card" d="M170,40 h180 v184 h-180 z"/></g>
      ${blob(260, 132, 0.58)}<g class="ink">
      <g class="drift"><path class="scribble" pathLength="1" d="M200,118 C186,118 184,100 198,96 C200,80 224,78 230,92 C238,82 258,88 256,102 C270,102 270,120 256,120 Z"/></g>
      <path class="thin bob" d="M284,82 q8,-8 16,0 q8,-8 16,0"/>
      <path class="thin" d="M260,40 V224 M170,132 H350"/>
      <path class="thin" d="M170,40 h180 v184 h-180 z"/>
      <path class="thin" d="M118,28 H402"/>
      <path class="fill-soft curtain" d="M148,30 C168,90 140,160 162,234 L140,234 C126,160 150,90 128,30 Z"/>
      <path class="fill-soft curtain d2" d="M372,30 C352,90 380,160 358,234 L380,234 C394,160 370,90 392,30 Z"/>
      <path class="thin" d="M140,236 H380"/>
      <path class="fill" d="M300,234 l-4,-16 h24 l-4,16 z"/>
      <path class="thin sway" d="M308,218 V198 c0,-9 10,-9 10,0 V218 M308,206 c-6,0 -8,-4 -8,-8 M318,204 c6,0 8,-4 8,-8"/></g>`,
  },
  {
    id: "musica", name: "Música",
    captions: ["Algo suena de fondo", "Con buena música", "A su ritmo"],
    svg: `${blob(300, 150, 0.9)}<g class="ink">
      <path class="fill-card" d="M78,250 V160 h72 v90 z"/>
      <g class="pulse"><path class="fill-soft" d="${circle(114, 192, 17)}"/></g>
      <path class="fill-soft" d="${circle(114, 230, 8)}"/>
      <path class="scribble" pathLength="1" d="M156,196 C190,196 200,160 226,160 C252,160 244,200 222,198 C200,196 214,150 260,150 C306,150 300,190 284,190 C266,190 276,140 330,140 C372,140 382,170 420,160"/>
      <g class="bob"><path class="thin" d="M330,96 V66 L352,60 V90"/><path class="ink-fill" d="${circle(325, 96, 6)}"/><path class="ink-fill" d="${circle(347, 90, 6)}"/></g>
      <g class="bob d2"><path class="thin" d="M402,128 V100 q10,6 14,16"/><path class="ink-fill" d="${circle(397, 128, 6)}"/></g>
      ${DESK}</g>`,
  },
  {
    id: "jardin", name: "Jardín",
    captions: ["Regando ideas", "Algo está creciendo", "Poco a poco"],
    svg: `${blob(305, 140, 0.9)}<g class="ink">
      <g class="tilt">
        <path class="fill-soft" d="M96,176 h70 v46 a10,10 0 0,1 -10,10 h-50 a10,10 0 0,1 -10,-10 z"/>
        <path class="thick" d="M166,192 L212,162"/><path class="fill" d="M208,156 l13,-4 l4,13 z"/>
        <path class="thin" d="M106,176 C106,148 156,148 156,176"/>
      </g>
      <path class="thin drop" d="M228,170 v8"/><path class="thin drop d2" d="M236,176 v8"/><path class="thin drop d3" d="M222,182 v8"/>
      <path class="fill" d="M296,250 l-8,-34 h56 l-8,34 z"/>
      <path class="scribble" pathLength="1" d="M316,214 C316,190 300,178 308,160 C316,142 340,150 330,166 C322,178 302,166 308,146 C314,126 328,118 326,100"/>
      <g class="late"><path class="accent-fill" d="${circle(326, 88, 7)} ${circle(338, 98, 7)} ${circle(314, 98, 7)} ${circle(332, 110, 6)} ${circle(320, 110, 6)}"/><path class="card-fill" d="${circle(326, 100, 5)}"/></g>
      ${DESK}</g>`,
  },
  {
    id: "avion", name: "Avión de papel",
    captions: ["Ideas al vuelo", "Rumbo tranquilo", "Dando vueltas a algo"],
    svg: `${blob(260, 150)}<g class="ink">
      <g class="drift"><path class="fill-card" d="M120,82 c-10,0 -10,-14 0,-14 c2,-10 18,-10 20,0 c10,0 10,14 0,14 z"/></g>
      <g class="drift d2"><path class="fill-card" d="M360,206 c-8,0 -8,-11 0,-11 c2,-8 14,-8 16,0 c8,0 8,11 0,11 z"/></g>
      <path class="fill-soft" d="M10,262 C110,228 200,232 262,250 C330,228 420,226 510,262 Z"/>
      <path id="flight" class="scribble" pathLength="1" d="M60,200 C120,200 150,150 200,150 C250,150 250,210 220,210 C190,210 200,140 270,130 C340,120 330,190 304,186 C280,182 300,110 380,100 C410,96 430,108 446,118"/>
      <g class="plane">
        <path class="fill-card" d="M-16,-9 L16,0 L-16,9 L-9,0 Z"/><path class="thin" d="M-9,0 L16,0"/>
        <animateMotion dur="9s" repeatCount="indefinite" rotate="auto" calcMode="spline" keyPoints="0;1;1" keyTimes="0;0.38;1" keySplines="0.55 0.05 0.35 1;0 0 1 1"
          path="M60,200 C120,200 150,150 200,150 C250,150 250,210 220,210 C190,210 200,140 270,130 C340,120 330,190 304,186 C280,182 300,110 380,100 C410,96 430,108 446,118"/>
        <animate attributeName="opacity" dur="9s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;0.7;0.76;1"/>
      </g></g>`,
  },
  {
    id: "tetera", name: "Tetera",
    captions: ["Preparando té", "Un momento de pausa", "Agua al fuego"],
    svg: `${blob(240, 150, 0.95)}<g class="ink">
      <path class="scribble" pathLength="1" d="M108,164 C96,140 124,128 116,108 C108,88 84,100 96,116 C108,132 140,110 132,86 C126,66 150,56 170,60"/>
      <path class="thick" d="M152,214 C128,206 120,186 112,170"/>
      <path class="fill" d="M170,250 C150,250 140,220 150,196 C160,172 200,164 230,166 C262,168 290,180 296,206 C302,232 290,250 270,250 Z"/>
      <path class="thin" d="M292,190 C326,186 332,232 290,234"/>
      <path class="fill-card" d="M196,170 C200,154 236,154 240,168"/>
      <path class="accent-fill" d="${circle(218, 152, 6)}"/>
      <path class="fill" d="M350,226 h46 v10 a14,14 0 0,1 -14,14 h-18 a14,14 0 0,1 -14,-14 z"/>
      <path class="thin" d="M338,252 h70"/>
      <path class="thin steam s1" d="M366,216 c-6,-8 6,-12 0,-22"/><path class="thin steam s2" d="M382,216 c-6,-8 6,-12 0,-22"/>
      ${DESK}</g>`,
  },
  {
    id: "montanas", name: "Montañas", hideOrb: true,
    captions: ["Paso a paso", "Hacia arriba", "Con vistas"],
    svg: `${blob(318, 112, 0.5, "rise")}<g class="ink">
      <path class="thin bob" d="M108,90 q7,-7 14,0 q7,-7 14,0"/><path class="thin bob d2" d="M150,66 q5,-5 10,0 q5,-5 10,0"/>
      <path class="fill-card" d="M0,262 C60,200 110,160 160,168 C210,176 230,214 280,196 C330,178 360,150 400,148 C450,146 490,190 520,214 V262 Z"/>
      <path class="fill-soft" d="M0,268 C90,226 170,220 250,240 C330,260 420,230 520,240 V268 Z"/>
      <path class="scribble" pathLength="1" d="M150,262 C190,248 236,250 262,238 C292,224 266,206 292,198 C320,190 340,206 360,188 C378,170 356,162 374,155 C386,150 392,149 398,148"/>
      <g class="late"><path class="thin" d="M398,148 V116"/><path class="accent-fill" d="M398,116 l22,7 l-22,7 z"/></g></g>`,
  },
];

// Elige la escena: una que no haya salido todavía (?escena=id la fuerza, útil para probar)
export function pickScene(storage = localStorage) {
  const forced = new URLSearchParams(location.search).get("escena");
  const byId = (id) => SCENES.find((s) => s.id === id);
  if (forced && byId(forced)) return byId(forced);
  const KEY = "casandra.scenes";
  let st;
  try { st = JSON.parse(storage.getItem(KEY) || "{}"); } catch { st = {}; }
  let seen = (st.seen || []).filter(byId);
  if (seen.length >= SCENES.length) seen = []; // han salido todas: la cuenta vuelve al inicio
  const pool = SCENES.filter((s) => !seen.includes(s.id) && s.id !== st.last);
  const list = pool.length ? pool : SCENES.filter((s) => !seen.includes(s.id));
  const scene = list[Math.floor(Math.random() * list.length)];
  seen.push(scene.id);
  storage.setItem(KEY, JSON.stringify({ seen, last: scene.id }));
  return scene;
}
