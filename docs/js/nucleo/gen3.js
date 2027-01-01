// Los juegos de GBA (3.ª generación) guardan todo de otra forma. Aquí se pasa a la que usa el resto del código, y al revés al escribir:
//   · un Pokémon, a los mismos 136 bytes en claro de los de DS
//   · la partida, repartida en 14 secciones que cambian de sitio, a un solo bloque seguido, sin cifrar
//   · especies, objetos y lugares, a los números de la web, que son los de 4.ª generación. Así valen los mismos nombres, iconos, cartas y premios
// Estructuras de pret/pokeemerald y pret/pokefirered. Lo que cambia de un juego a otro va en su ficha, en `partida` (juegos/index.js): aquí, P.
import { NACIONAL3, HABILIDADES3 } from './datos-esm.js';
import { JUEGOS } from './juegos/index.js';

export const TAM_CAJA3 = 80, TAM_EQUIPO3 = 100, TAM_PARTIDA3 = 0x20000;
const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
const p16 = (b, o, v) => { b[o] = v; b[o + 1] = v >> 8; };
const p32 = (b, o, v) => { p16(b, o, v & 0xFFFF); p16(b, o + 2, v >>> 16); };

/* ── Números ── */
/** Las 251 primeras coinciden; del 252 al 276 no hay nada y el resto va en otro orden. */
export const deInterna = n => (n < 252 ? n : NACIONAL3[n - 277] || 0);
const INTERNA = new Map(NACIONAL3.map((n, i) => [n, i + 277]));
export const aInterna = n => (n < 252 ? n : INTERNA.get(n) || 0);
export const ULTIMA3 = 386;

// Tramos de objetos que en 4.ª generación van seguidos y en el mismo orden: [del número de 3.ª, al, el suyo en la web]
const TRAMOS = [[1, 12, 1], [13, 38, 17], [39, 43, 65], [44, 45, 43], [46, 51, 70], [63, 71, 45], [73, 79, 55], [80, 81, 63], [83, 86, 76], [93, 98, 80], [103, 104, 86], [106, 111, 88],
  [133, 167, 149], [168, 175, 201], [179, 225, 213], [254, 258, 260], [286, 287, 99], [289, 338, 328], [339, 346, 420], [354, 354, 103], [357, 358, 101]];
/** Los que no existen en 4.ª generación (cartas y casi todos los objetos clave) llevan 1000 más. */
export const PROPIOS3 = 1000;
const AL_DE_WEB = new Map(), DE_JUEGO = new Map();
for (const [a, z, w] of TRAMOS) for (let i = a; i <= z; i++) { DE_JUEGO.set(i, w + i - a); AL_DE_WEB.set(w + i - a, i); }
export const objetoDeJuego = n => (n ? DE_JUEGO.get(n) ?? PROPIOS3 + n : 0);
export const objetoAlJuego = n => (n ? AL_DE_WEB.get(n) ?? (n > PROPIOS3 ? n - PROPIOS3 : 0) : 0);

const deLasDos = (h, cual) => h[cual] || h[0];
/** La habilidad de uno leído con pk.js. En 3.ª generación el Pokémon solo dice cuál de las dos de su especie tiene, y un randomizado puede cambiarlas:
    al leerlo se pone la original, y con los datos de su ROM (leerDatosRom) sale la suya. */
export function habilidadCon(datos, m) { const h = m.cual === undefined ? null : datos?.especies[m.especie]?.h; return h ? deLasDos(h, m.cual) : m.habilidad; }
export const ponerHabilidades = (datos, lista) => { for (const m of lista) m.habilidad = habilidadCon(datos, m); };

/* ── Pokémon ── */
// Qué bloque (A crecimiento, B ataques, C esfuerzo, D lo demás) va en cada sitio
const ORDEN = ['ABCD', 'ABDC', 'ACBD', 'ACDB', 'ADBC', 'ADCB', 'BACD', 'BADC', 'BCAD', 'BCDA', 'BDAC', 'BDCA', 'CABD', 'CADB', 'CBAD', 'CBDA', 'CDAB', 'CDBA', 'DABC', 'DACB', 'DBAC', 'DBCA', 'DCAB', 'DCBA'].map(o => [...o].map(c => c.charCodeAt(0) - 65));
const A = 32, B = 44, C = 56, D = 68, DETRAS = 136;

/** De los 80 bytes del juego a los 136 en claro de los de DS, o null si no cuadra. Detrás van los 80 originales en claro, para no perder lo que aquí no se usa. */
export function descifrar3(b, o) {
  if (o + TAM_CAJA3 > b.length) return null;
  const pid = u32(b, o), id = u32(b, o + 4), clave = (pid ^ id) >>> 0, x = b.slice(o, o + TAM_CAJA3); let suma = 0;
  ORDEN[pid % 24].forEach((bloque, p) => { for (let i = 0; i < 12; i += 4) p32(x, A + bloque * 12 + i, (u32(b, o + A + p * 12 + i) ^ clave) >>> 0); });
  for (let i = A; i < TAM_CAJA3; i += 2) suma = suma + u16(x, i) & 0xFFFF;
  const especie = deInterna(u16(x, A)), iv = u32(x, D + 4); if (suma !== u16(x, 28) || !especie) return null;
  const c = new Uint8Array(DETRAS + TAM_CAJA3), mas = x[A + 8], datos = u16(x, D + 2); c.set(x, DETRAS);
  p32(c, 0, pid); p16(c, 6, suma); p16(c, 8, especie); p16(c, 0x0A, objetoDeJuego(u16(x, A + 2))); p32(c, 0x0C, id); p32(c, 0x10, u32(x, A + 4));
  c[0x14] = x[A + 9]; c[0x42] = iv >>> 31; c[0x15] = deLasDos(HABILIDADES3[especie] || [0, 0], c[0x42]); c[0x17] = x[18];
  c.set(x.subarray(C, C + 6), 0x18); c.set(x.subarray(B, B + 12), 0x28); for (let i = 0; i < 4; i++) c[0x34 + i] = mas >> i * 2 & 3;
  for (let i = 0; i < 11; i++) p16(c, 0x48 + i * 2, i < 10 && x[8 + i] !== 0xFF ? x[8 + i] : 0xFFFF);
  // En 3.ª generación no hay marca de tener mote: lo tiene si no se llama como su especie. Lo decide quien sabe los nombres (pk.js)
  p32(c, 0x38, iv & 0x7FFFFFFF); p16(c, 0x46, x[D + 1] + 1); c[0x83] = datos >> 11 & 15; c[0x84] = datos & 127 | datos >> 15 << 7;
  return c;
}

/** Lo contrario. c: los 136 en claro, con o sin los originales detrás. detras: lo que lleva además uno del equipo, que aquí va sin cifrar. */
export function cifrar3(c, detras = null) {
  const r = new Uint8Array(TAM_CAJA3 + (detras ? detras.length : 0)); if (detras) r.set(detras, TAM_CAJA3);
  const especie = u16(c, 8); if (!especie) return r;   // un hueco libre va a cero
  const nuevo = c.length === DETRAS, x = nuevo ? new Uint8Array(TAM_CAJA3) : c.slice(DETRAS), pid = u32(c, 0), id = u32(c, 0x0C), iv = u32(c, 0x38);
  p32(x, 0, pid); p32(x, 4, id); for (let i = 0; i < 10; i++) x[8 + i] = u16(c, 0x48 + i * 2) & 0xFF;
  if (nuevo) { x[18] = c[0x17]; for (let i = 0; i < 7; i++) x[20 + i] = u16(c, 0x68 + i * 2) & 0xFF; }
  x[19] = 2 | iv >>> 28 & 4;
  p16(x, A, aInterna(especie)); p16(x, A + 2, objetoAlJuego(u16(c, 0x0A))); p32(x, A + 4, u32(c, 0x10));
  x[A + 8] = [0, 1, 2, 3].reduce((n, i) => n | (c[0x34 + i] & 3) << i * 2, 0); x[A + 9] = c[0x14];
  x.set(c.subarray(0x28, 0x34), B); x.set(c.subarray(0x18, 0x1E), C); p32(x, D + 4, (iv & 0x7FFFFFFF | c[0x42] << 31) >>> 0);
  x[D + 1] = u16(c, 0x46) - 1; p16(x, D + 2, c[0x84] & 127 | (nuevo ? c[0x5F] || 3 : u16(x, D + 2) >> 7 & 15) << 7 | (c[0x83] & 15) << 11 | c[0x84] >> 7 << 15);   // en qué juego se capturó: 3, Esmeralda
  let suma = 0; for (let i = A; i < TAM_CAJA3; i += 2) suma = suma + u16(x, i) & 0xFFFF; p16(x, 28, suma);
  r.set(x); ORDEN[pid % 24].forEach((bloque, p) => { for (let i = 0; i < 12; i += 4) p32(r, A + p * 12 + i, (u32(x, A + bloque * 12 + i) ^ pid ^ id) >>> 0); });
  return r;
}

/* ── Partida ── */
// Los tres bloques de la partida dentro del seguido, y cómo se reparten en secciones: la 0 es el jugador, de la 1 a la 4 el juego y de la 5 a la 13 las cajas
export const JUGADOR = 0, JUEGO = 0x1000, CAJAS = 0x5000;
const FIN = 0xD3D0, TROZO = 0xF80, SECTOR = 0x1000, FIRMA = 0x08012025;
// Lo que ocupa cada sección: solo cambian la del jugador y la última del juego
const tamanos = P => [P.tamJugador, TROZO, TROZO, TROZO, P.tamJuego - 3 * TROZO, ...Array(8).fill(TROZO), 0x7D0];
const sitio = s => (s === 0 ? JUGADOR : s < 5 ? JUEGO + (s - 1) * TROZO : CAJAS + (s - 5) * TROZO);

/** Dinero y cantidades van cifrados con una clave de la propia partida, y los objetos con su número. alJuego: al revés. */
function mochila(b, P, alJuego) {
  const clave = u32(b, P.clave), pasar = alJuego ? objetoAlJuego : objetoDeJuego;
  p32(b, P.dinero, (u32(b, P.dinero) ^ clave) >>> 0);
  for (let i = 0, o = P.mochila[0]; i < P.mochila[1]; i++, o += 4) { p16(b, o, pasar(u16(b, o))); p16(b, o + 2, u16(b, o + 2) ^ clave & 0xFFFF); }
  for (let i = 0, o = P.pc[0]; i < P.pc[1]; i++, o += 4) p16(b, o, pasar(u16(b, o)));
}
function suma3(b, o, n) { let t = 0; for (let i = 0; i < n; i += 4) t = t + u32(b, o + i) >>> 0; return (t >>> 16) + (t & 0xFFFF) & 0xFFFF; }

/** La partida en un solo bloque: { b, secciones } o { motivo }. Hay dos copias y el juego las va alternando: vale la más nueva de las que están enteras. */
export function juntar3(sav, P) {
  if (sav.length < TAM_PARTIDA3) return { motivo: 'tamaño' };
  const TAM = tamanos(P); let mejor = null, alguna = false;
  for (const copia of [0, 14]) {
    const secciones = Array(14).fill(-1); let vez = null, bien = true;
    for (let s = copia; s < copia + 14; s++) {
      const o = s * SECTOR, id = u16(sav, o + 0xFF4), n = u32(sav, o + 0xFFC); if (u32(sav, o + 0xFF8) !== FIRMA) { bien = false; continue; }
      alguna = true; vez ??= n; if (id > 13 || n !== vez || suma3(sav, o, TAM[id]) !== u16(sav, o + 0xFF6)) bien = false; else secciones[id] = o;
    }
    // El contador da la vuelta: por eso se mira la diferencia
    if (bien && !secciones.includes(-1) && (!mejor || (vez - mejor.vez | 0) > 0)) mejor = { secciones, vez };
  }
  if (!mejor) return { motivo: alguna ? 'a medio guardar' : 'vacia' };
  const b = new Uint8Array(FIN); mejor.secciones.forEach((o, s) => b.set(sav.subarray(o, o + TAM[s]), sitio(s)));
  // Las sumas de un juego pueden valer en otro, porque lo que les sobra va a cero. Rojo Fuego/Verde Hoja deja aquí un 1; Esmeralda, su clave
  if ((u32(b, JUGADOR + 0xAC) === 1) !== (P.clave !== JUGADOR + 0xAC)) return { motivo: 'suma' };
  mochila(b, P, false);
  return { b, secciones: mejor.secciones };
}
/** Deja en la partida el bloque cambiado, en las mismas secciones de donde salió, y rehace sus sumas. */
export function repartir3(sav, bloque, secciones, P) {
  const TAM = tamanos(P), r = sav.slice(), b = bloque.slice(); mochila(b, P, true);
  secciones.forEach((o, s) => { r.set(b.subarray(sitio(s), sitio(s) + TAM[s]), o); p16(r, o + 0xFF6, suma3(r, o, TAM[s])); });
  return r;
}

/* ── Memoria ── */
/** Los 256 KB de la memoria grande (0x02000000) y, seguidos, los 32 KB de la rápida (0x03000000). */
export const TAM_RAM3 = 0x48000, RAPIDA = 0x40000;
const GRANDE = 0x2000000, dentro = (p, n) => p >= GRANDE && p + n <= GRANDE + RAPIDA && !(p & 3);
// La partida cambia de sitio durante el juego: hay tres punteros seguidos a sus bloques (juego, jugador y cajas), siempre a la misma distancia unos de otros
const CAJAS_TAM = 0x83D0, sonPunteros = (a, b, c, M) => a - b === M.separa[0] && c - a === M.separa[1] && dentro(b, M.separa[0]) && dentro(c, CAJAS_TAM);
const MEMORIAS = Object.values(JUEGOS).filter(j => j.gen === 3).map(j => j.partida.memoria), estan = (h, base, M) => { const o = base + RAPIDA + M.punteros; return sonPunteros(u32(h, o), u32(h, o + 4), u32(h, o + 8), M); };
/** Dónde está la memoria de la consola dentro de la del emulador, o -1. */
export function buscarRam3(monton) {
  const w = new Uint32Array(monton.buffer, monton.byteOffset, monton.byteLength >> 2);
  for (let i = RAPIDA >> 2; i < w.length - 3; i++) if (w[i] >>> 24 === 2) for (const M of MEMORIAS) { const base = i * 4 - M.punteros - RAPIDA; if (base >= 0 && sonPunteros(w[i], w[i + 1], w[i + 2], M)) return base; }
  return -1;
}
export const sigueRam3 = (h, base) => MEMORIAS.some(M => estan(h, base, M));

/** Lo que hay ahora en la memoria: { b: la partida en un bloque, como juntar3; combate: { tipo, quienes } o null }, { resumen: true } o null si no hay partida en marcha.
    El equipo se lleva aparte y solo pasa a la partida al guardar. */
export function mirarRam3(ram, P) {
  const M = P.memoria; if (!estan(ram, 0, M)) return null;
  if (M.resumen && ram[M.resumen] > 1) return { resumen: true };   // al continuar, el juego repasa lo último que se hizo, y mientras dura la partida en memoria no es la buena
  if (M.enJuego && !u32(ram, RAPIDA + M.enJuego)) return null;   // en el título y el menú la partida ya está cargada, con su equipo
  const o = RAPIDA + M.punteros, b = new Uint8Array(FIN), trae = (i, n, a) => { const p = u32(ram, o + i * 4) - GRANDE; b.set(ram.subarray(p, p + n), a); };
  trae(0, P.tamJuego, JUEGO); trae(1, P.tamJugador, JUGADOR); trae(2, CAJAS_TAM, CAJAS); mochila(b, P, false);
  const cuantos = ram[M.cuantos], guardados = b[P.equipo - 4]; if (cuantos > 6 || guardados && !cuantos) return null;   // en la pantalla del título la partida está cargada, pero el equipo no
  b[P.equipo - 4] = cuantos; b.set(ram.subarray(M.equipo, M.equipo + 600), P.equipo);
  const enCombate = ram[RAPIDA + M.enCombate] >> 1 & 1, tipo = u32(ram, M.tipo);
  return { b, combate: enCombate ? { tipo, quienes: tipo & 8 ? [...new Set([u16(ram, M.rivales), tipo & 0x8000 ? u16(ram, M.rivales + 2) : 0])].filter(Boolean) : [] } : null };
}
