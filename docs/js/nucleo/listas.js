// Listas de objetos ya hechas, para no marcarlos uno a uno en los premios. En una lista de objetos, { n, c } es uno concreto y { l, c } una de estas.
import { bolsilloDe, maximoDe } from './premios.js';
import { nombreObjeto } from './pk.js';

const r = (a, z = a) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
const PIEDRAS = r(80, 85).concat(r(107, 109));
/** La mejor poción a la venta según las medallas: [desde cuántas, objeto]. De las tiendas de HeartGold/SoulSilver (pret). */
const POCIONES = [[8, 23], [7, 24], [5, 25], [1, 26], [0, 17]];
/** nombre: en el panel. una y todas: en las frases. */
export const LISTAS = {
  bayas: { nombre: 'Bayas', una: 'una baya', todas: 'todas las bayas', icono: 158, de: r(149, 212) },
  piedras: { nombre: 'Piedras evolutivas', una: 'una piedra evolutiva', todas: 'todas las piedras evolutivas', icono: 82, de: PIEDRAS },
  evolutivos: { nombre: 'Objetos evolutivos', una: 'un objeto evolutivo', todas: 'todos los objetos evolutivos', icono: 109, de: [...PIEDRAS, 110, 221, 226, 227, 233, 235, 252, ...r(321, 327), 537] },
  competitivos: { nombre: 'Objetos competitivos', una: 'un objeto competitivo', todas: 'todos los objetos competitivos', icono: 275,
    de: [213, 214, 217, 219, 220, 221, 222, 230, 232, 233, 234, 236, ...r(237, 251), 253, 256, 257, 258, 259, ...r(265, 273), ...r(274, 278), 281, ...r(282, 286), 287, 288, 295, 296, ...r(297, 313), 326, 327, ...r(538, 564)] },
  medicinas: { nombre: 'Medicinas', una: 'una medicina', todas: 'todas las medicinas', icono: 25, de: r(17, 41).concat(134) },
  vitaminas: { nombre: 'Vitaminas', una: 'una vitamina', todas: 'todas las vitaminas', icono: 46, de: [...r(45, 49), 51, 52, 53] },
  balls: { nombre: 'Poké Balls (sin Master Ball)', una: 'una Poké Ball', todas: 'todas las Poké Balls menos la Master Ball', icono: 2, de: [2, 3, 4, ...r(6, 15), ...r(492, 498)] },
  fosiles: { nombre: 'Fósiles', una: 'un fósil', todas: 'todos los fósiles', icono: 101, de: [...r(99, 105), 572, 573] },
  mt: { nombre: 'MT', una: 'una MT', todas: 'todas las MT', icono: 328, de: [...r(328, 419), 618, 619, 620, ...r(1424, 1522)] },
  todos: { nombre: 'Cualquier objeto', una: 'el objeto que quieras', todas: 'un objeto cualquiera', icono: 1, de: null },
  pocion: { nombre: 'La mejor poción que se puede comprar', una: 'la mejor poción que puedas comprar', todas: 'la mejor poción que puedas comprar', icono: 25, segunMedallas: true, de: [17] }
};
// Sin uso en la partida o que el juego no deja conseguir
const RAROS = new Set([5, 16, 428, 500, 576, ...r(112, 133), ...r(135, 136), ...r(505, 531)]);
const vale = perfil => n => bolsilloDe(perfil, n) !== null && !/n\.º|\(\?\)/.test(nombreObjeto(n));

export const deLista = (l, perfil, medallas = 0) => {
  const x = LISTAS[l]; if (!x) return [];
  return (x.segunMedallas ? [POCIONES.find(([m]) => medallas >= m)[1]] : x.de || r(1, 638).filter(n => !RAROS.has(n))).filter(vale(perfil));
};
/** Cada objeto suelto, sin repetir y sin pasar de lo que cabe. */
export function expandir(objetos, perfil, medallas = 0) {
  const m = new Map();
  for (const o of objetos) for (const n of o.l ? deLista(o.l, perfil, medallas) : [o.n]) if (!m.has(n) || !o.l) m.set(n, Math.min(o.c, maximoDe(perfil, n)));
  return [...m].map(([n, c]) => ({ n, c }));
}
const veces = c => (c > 1 ? ` ×${c}` : '');
/** cada: 'todas' (se dan enteras) o 'una' (se saca uno). */
export const enTexto = (objetos, cada = 'todas') => objetos.map(o => (o.l ? LISTAS[o.l]?.[cada] || '' : nombreObjeto(o.n)) + veces(o.c));
