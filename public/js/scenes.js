// Casandra — escenas de la ilustración principal.
// Todas comparten lienzo (520×300), la mancha orgánica que respira y un trazo que se dibuja
// (.scribble). Al cargar la página se elige una que no haya salido todavía; cuando han
// salido todas, la cuenta vuelve a empezar.
//
// Las escenas viven en scenes/: kit.js (piezas básicas), props-*.js (objetos con su
// movimiento) y un catálogo por tema. Para añadir una, basta con otro scene({...}) en el
// catálogo que toque.
import clasicas from "./scenes/clasicas.js";
import casa from "./scenes/casa.js";
import fuera from "./scenes/fuera.js";
import cielo from "./scenes/cielo.js";

export const SCENES = [...clasicas, ...casa, ...fuera, ...cielo];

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
