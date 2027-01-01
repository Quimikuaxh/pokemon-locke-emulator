// Lee de la ROM lo que hace falta para que un Pokémon de premio sea válido en ese juego: habilidades, ataques por nivel, PP, crecimiento y nombre.
// Sale de la ROM y no de una tabla fija porque un hack o un randomizado lo cambian. Sin dependencias: corre en el navegador del administrador.
import { JUEGOS } from './juegos/index.js';
import { ULTIMA, esEspecie } from './pk.js';
import { aInterna } from './gen3.js';
import { tablas3 } from './rom3.js';

const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;

/** Dónde está cada tabla de cada juego que se sabe leer. */
export const TABLAS = Object.fromEntries(Object.entries(JUEGOS).filter(([, j]) => j.rom).map(([id, j]) => [id, { gen: j.gen, ultima: j.ampliado?.especies[1] ?? ULTIMA[j.gen], ampliado: j.ampliado, ...j.rom }]));
/** Cambia al leer más cosas: los datos guardados con otra se vuelven a leer. */
export const VERSION = 2;
export const sabeLeerRom = perfil => !!TABLAS[perfil];
const DE_MAS = 40;   // detrás de las especies van los huevos y, en Negro 2/Blanco 2, las formas: 687 nombres

/** Los archivos de la ROM por su ruta. */
export function archivos(b) {
  const fnt = u32(b, 0x40), fat = u32(b, 0x48), r = new Map();
  const carpeta = (id, ruta) => {
    const e = fnt + (id & 0xFFF) * 8; let p = fnt + u32(b, e), f = u16(b, e + 4);
    while (b[p]) {
      const n = b[p] & 0x7F, sub = b[p] & 0x80, nombre = String.fromCharCode(...b.subarray(p + 1, p + 1 + n)); p += 1 + n;
      if (sub) { carpeta(u16(b, p), ruta + nombre + '/'); p += 2; }
      else { r.set(ruta + nombre, b.subarray(u32(b, fat + f * 8), u32(b, fat + f * 8 + 4))); f++; }
    }
  };
  carpeta(0xF000, '');
  return r;
}

/** Un NARC es un archivo con archivos dentro, numerados. */
export function narc(b) {
  if (!b || u32(b, 0) !== 0x4352414E) throw new Error('La ROM no tiene las tablas donde se esperaban.');
  const n = u16(b, 24), datos = 16 + u32(b, 20), ini = datos + u32(b, datos + 4) + 8;
  return Array.from({ length: n }, (_, i) => b.subarray(ini + u32(b, 28 + i * 8), ini + u32(b, 32 + i * 8)));
}

/** Los textos de un banco, como listas de códigos: en 4.ª generación el juego tiene su propio alfabeto, y así se escriben tal cual en la partida. */
export function banco(b, gen) {
  const r = [];
  if (gen === 4) {
    const n = u16(b, 0), s = u16(b, 2);
    for (let i = 1; i <= n; i++) {
      let k = Math.imul(s * 0x2FD & 0xFFFF, i) & 0xFFFF; k = (k | k << 16) >>> 0;
      const o = (u32(b, 4 + (i - 1) * 8) ^ k) >>> 0, l = (u32(b, 8 + (i - 1) * 8) ^ k) >>> 0; if (o + l * 2 > b.length) return [];
      let q = Math.imul(0x91BD3, i) & 0xFFFF; const t = [];
      for (let j = 0; j < l; j++) { t.push(u16(b, o + j * 2) ^ q); q = q + 0x493D & 0xFFFF; }
      r.push(t);
    }
  } else {
    const n = u16(b, 2), o = u32(b, 12);
    for (let i = 0; i < n; i++) {
      const p = o + u32(b, o + 4 + i * 8), l = u16(b, o + 8 + i * 8); if (!l || p + l * 2 > b.length) { r.push([]); continue; }
      let k = u16(b, p + (l - 1) * 2) ^ 0xFFFF; const t = [];
      for (let j = l - 1; j >= 0; j--) { t.unshift(u16(b, p + j * 2) ^ k); k = (k >> 3 | k << 13) & 0xFFFF; }
      r.push(t);
    }
  }
  return r.map(t => { const f = t.indexOf(0xFFFF); return f < 0 ? t : t.slice(0, f); });
}
const PIKACHU = {
  4: [0x13A, 0x14D, 0x14F, 0x145, 0x147, 0x14C, 0x159],
  5: [...'Pikachu'].map(c => c.charCodeAt(0))
};
const mayus = (c, gen) => (gen === 4 ? (c >= 0x145 && c < 0x15F ? c - 26 : c) : c >= 97 && c < 123 ? c - 32 : c);
/** El primer banco donde el 25 es Pikachu, que se llama igual en todos los idiomas, y que tiene todas las especies. */
function nombres(textos, { gen, ultima }) {
  const es = PIKACHU[gen].map(c => mayus(c, gen)).join();
  for (const t of textos) {
    const n = gen === 4 ? u16(t, 0) : u16(t, 2);
    if (n <= ultima || n > ultima + DE_MAS) continue;
    const l = banco(t, gen); if (l[25]?.map(c => mayus(c, gen)).join() === es) return l;
  }
  throw new Error('No se han encontrado los nombres de los Pokémon en la ROM.');
}

/** { v, gen, pp: [por ataque], especies: [por número] }. Cada especie: c crecimiento, s sexo, a amistad, h habilidades, b características base (PS, ataque, defensa, velocidad, at. esp., def. esp.), n [nivel, ataque, …], q nombre en los códigos del juego. */
export function leerDatosRom(b, perfil) {
  const T = TABLAS[perfil]; if (!T) throw new Error('De ese juego todavía no se pueden leer las habilidades ni los ataques.');
  if (T.gen === 3) return leerDatosGba(b, T);
  const F = archivos(b), lee = k => narc(F.get(k)), datos = lee(T.especies), nivel = lee(T.nivel), nom = nombres(lee(T.textos), T), g5 = T.gen === 5 ? 2 : 0, especies = [null];
  const alta = d => T.ampliado && d[0x39] === 0x42 && d[0x3A] === 0x32 && d[0x3B] === 1;   // Boundless Black 2 lleva aparte la parte alta de las habilidades que pasan de 255
  for (let n = 1; n <= T.ultima; n++) {
    if (!esEspecie(n, T.gen, T.ampliado)) { especies.push(null); continue; }
    const d = datos[n], l = nivel[n], porNivel = [];
    if (!g5) for (let i = 0; i + 1 < l.length; i += 2) { const x = u16(l, i); if (x === 0xFFFF) break; porNivel.push(x >> 9, x & 511); }
    else for (let i = 0; i + 3 < l.length; i += 4) { if (u16(l, i) === 0xFFFF) break; porNivel.push(u16(l, i + 2), u16(l, i)); }
    especies.push({ c: d[0x13 + g5], s: d[0x10 + g5], a: d[0x12 + g5], h: g5 ? [0, 1, 2].map(k => d[0x18 + k] | (alta(d) ? d[0x35 + k] << 8 : 0)) : [d[0x16], d[0x17]], b: [...d.subarray(0, 6)], n: porNivel, q: nom[n] });
  }
  return { v: VERSION, gen: T.gen, pp: lee(T.movs).map(m => m[T.pp] || 0), especies };
}

/** { n.º de entrenador: nivel de su Pokémon más alto } de los que se piden. Si uno no cuadra, no sale. */
export function leerNiveles(b, perfil, numeros) {
  const T = TABLAS[perfil], r = {}; if (!T || !numeros.length) return r;
  if (T.gen === 3) return nivelesGba(b, numeros);
  const F = archivos(b), quien = narc(F.get(T.entrenadores)), equipos = narc(F.get(T.equipos));
  for (const n of numeros) {
    const e = quien[n], q = equipos[n]; if (!e || !q || e.length < 4) continue;
    // Cada Pokémon ocupa 8 bytes, con su nivel en el tercero, y más si lleva ataques u objeto propios
    const cuantos = e[3], tam = 8 + (e[0] & 1 ? 8 : 0) + (e[0] & 2 ? 2 : 0); if (!cuantos || cuantos > 6 || q.length < cuantos * tam) continue;
    const niveles = Array.from({ length: cuantos }, (_, i) => u16(q, i * tam + 2));
    if (niveles.every(x => x >= 1 && x <= 100)) r[n] = Math.max(...niveles);
  }
  return r;
}

const ROM = 0x8000000, porNivelDe = (b, o) => { const r = []; for (let x = u16(b, o); x !== 0xFFFF && r.length < 200; x = u16(b, o += 2)) r.push(x >> 9, x & 511); return r; };
/** En GBA los registros son casi iguales a los de 4.ª generación; cambia dónde están. */
function leerDatosGba(b, { pp }) {
  const T = tablas3(b), especies = [null];
  for (let n = 1; n <= ULTIMA[3]; n++) {
    const i = aInterna(n), d = b.subarray(T.especies + i * 28, T.especies + i * 28 + 28), q = [...b.subarray(T.nombres + i * 11, T.nombres + i * 11 + 10)], f = q.indexOf(0xFF);
    especies.push({ c: d[0x13], s: d[0x10], a: d[0x12], h: [d[0x16], d[0x17]].map(h => (h === 77 ? 76 : h)), b: [...d.subarray(0, 6)], n: porNivelDe(b, u32(b, T.nivel + i * 4) - ROM), q: f < 0 ? q : q.slice(0, f) });   // la 77 de 3.ª es la 76 de 4.ª
  }
  return { v: VERSION, gen: 3, pp: Array.from({ length: 355 }, (_, i) => b[T.movs + i * 12 + pp]), especies };
}
function nivelesGba(b, numeros) {
  const T = tablas3(b), r = {};
  for (const n of numeros) {
    const e = T.entrenadores + n * 40, cuantos = b[e + 32], tam = b[e] & 1 ? 16 : 8, o = u32(b, e + 36) - ROM; if (!cuantos || cuantos > 6 || o < 0 || o + cuantos * tam > b.length) continue;   // con ataques propios ocupan el doble
    const niveles = Array.from({ length: cuantos }, (_, i) => u16(b, o + i * tam + 2)); if (niveles.every(x => x >= 1 && x <= 100)) r[n] = Math.max(...niveles);
  }
  return r;
}
