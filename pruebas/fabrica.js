// Fabrica Pokémon y partidas sintéticas para las pruebas (no contiene datos de ningún juego).
import { PERFILES, crc16, tamEquipo } from '../docs/js/nucleo/partida.js';
import { cifrar3, objetoAlJuego, repartir3, CAJAS, TAM_PARTIDA3, TAM_RAM3 } from '../docs/js/nucleo/gen3.js';
import { sellar } from '../docs/js/nucleo/boundless.js';
import { consolaDe } from '../docs/js/nucleo/juegos/index.js';
const ORDEN = ['ABCD','ABDC','ACBD','ACDB','ADBC','ADCB','BACD','BADC','BCAD','BCDA','BDAC','BDCA','CABD','CADB','CBAD','CBDA','CDAB','CDBA','DABC','DACB','DBAC','DBCA','DCAB','DCBA'];
const sig = s => (Math.imul(s, 0x41C64E6D) + 0x6073) >>> 0;
/** cual: en 3.ª generación, cuál de las dos habilidades de su especie tiene. */
export function pokemon({ pid, tid = 12345, sid = 54321, especie, lugar = 0, habilidad = 1, nivel = 5, objeto = 0, ps = 20, psMax = 20, gen = 4, naturaleza = 0, huevo = false, ivs = 0x12345678 & 0x3FFFFFFF, evs = [], nivelCaptura = nivel, exp = nivel ** 3, pp = 35, estado = 0, cual = habilidad & 1 }) {
  const c = new Uint8Array(gen === 5 ? 220 : 236), v = new DataView(c.buffer);
  v.setUint32(0, pid, true); v.setUint16(8, especie, true); v.setUint16(0x0A, objeto, true); v.setUint16(12, tid, true); v.setUint16(14, sid, true);
  v.setUint32(0x10, exp, true); c.set(evs, 0x18); c[0x15] = habilidad; c[0x17] = 7; if (habilidad > 255) c.set([habilidad >> 8, 0x42, 0x32, 0x41, 1], 0x43);   // como lo firma Boundless Black 2
  v.setUint16(0x28, 33, true); c[0x30] = pp;
  v.setUint32(0x38, ivs | (huevo ? 1 << 30 : 0), true);
  if (gen === 5) c[0x41] = naturaleza; else v.setUint16(0x46, lugar, true);
  v.setUint16(0x80, lugar, true); c[0x84] = nivelCaptura;
  if (gen === 3) {
    const d = new Uint8Array(20), w = new DataView(d.buffer); w.setUint32(0, estado, true); d[4] = nivel; w.setUint16(6, ps, true); w.setUint16(8, psMax, true);
    c[0x42] = cual; for (let i = 0x48; i < 0x5E; i++) c[i] = 0xFF; return cifrar3(c.slice(0, 136), d);
  }
  let suma = 0; for (let i = 8; i < 136; i += 2) suma = (suma + v.getUint16(i, true)) & 0xFFFF;
  v.setUint16(6, suma, true);
  const e = c.slice(), w = new DataView(e.buffer), o = ORDEN[((pid >>> 13) & 31) % 24];
  let s = suma;
  for (let p = 0; p < 4; p++) for (let i = 0; i < 16; i++) { s = sig(s); w.setUint16(8 + p * 32 + i * 2, v.getUint16(8 + (o.charCodeAt(p) - 65) * 32 + i * 2, true) ^ (s >>> 16), true); }
  v.setUint32(0x88, estado, true); v.setUint8(0x8C, nivel); v.setUint16(0x8E, ps, true); v.setUint16(0x90, psMax, true);
  s = pid; for (let i = 0x88; i < c.length; i += 2) { s = sig(s); w.setUint16(i, v.getUint16(i, true) ^ (s >>> 16), true); }
  return e;
}
export function general(b, base, id, { equipo = [], medallas = 0, kanto = 0, tid = 12345, sid = 54321, tiempo = 3600, mapa = 0, x = 1, y = 1, dinero = 3000, mochila = {}, vencidos = [], liga = false, johto = 0, segundaLiga = false, mts = [], ext = null }) {
  if (PERFILES[id].gen === 3) return general3(b, id, { equipo, medallas, tid, sid, tiempo, mapa, x, y, dinero, mochila, vencidos, liga });
  const P = PERFILES[id], v = new DataView(b.buffer, b.byteOffset), t = base + P.ent, g5 = P.gen === 5;
  v.setUint16(t + (g5 ? 0x14 : 0x10), tid, true); v.setUint16(t + (g5 ? 0x16 : 0x12), sid, true);
  if (g5) { b[base + P.medallas] = medallas; v.setUint16(base + P.mapa, mapa, true); v.setUint32(base + P.pasos, x, true); v.setUint32(base + P.dinero, dinero, true); } else { b[t + 0x1A] = medallas; if (id === 'hgss') b[t + 0x1F] = kanto; v.setUint16(base + P.mapa, mapa, true); v.setUint16(base + P.x, x, true); v.setUint16(base + P.y, y, true); }
  if (!g5) v.setUint32(t + 0x14, dinero, true);
  if (liga) { if (g5) b[base + (P.liga >> 3)] |= 1 << (P.liga & 7); else b[t + 0x1D] |= 1; }
  if (P.mochila) Object.entries(mochila).forEach(([o, n], i) => { v.setUint16(base + P.mochila[0] + i * 4, +o, true); v.setUint16(base + P.mochila[0] + i * 4 + 2, n, true); });
  if (P.vencidos) for (const n of vencidos.filter(n => !P.ampliado || n < 1000)) { const o = P.vencidos[0] + n; b[base + (o >> 3)] |= 1 << (o & 7); }
  if (P.ampliado) {   // lo propio de Boundless Black 2: en sus secciones de la partida (ext) o, en memoria, donde lo tiene el juego en marcha
    const marca = (o, n) => { b[o + (n >> 3)] |= 1 << (n & 7); }, M = P.ampliado.memoria, e = ext || Object.fromEntries(Object.entries(M).map(([k, [hay, o]]) => { v.setUint32(hay, 1, true); return [k, o]; }));
    for (let i = 0; i < 8; i++) if (johto >> i & 1) marca(e.marcas, 2914 + i); if (segundaLiga) marca(e.marcas, 299); for (const n of vencidos) if (n >= 1000) marca(e.variables + 0x200, n - 1000); for (const n of mts) marca(e.mt, n - 1024);
  }
  const h = t + (g5 ? 0x24 : 0x22);
  v.setUint16(h, tiempo / 3600 | 0, true); b[h + 2] = (tiempo / 60 | 0) % 60; b[h + 3] = tiempo % 60;
  const e = base + P.equipo; b[e - 4] = equipo.length;
  equipo.forEach((m, i) => b.set(m, e + i * tamEquipo(P.gen)));
}
export function partida(id, datos, { copia = 0, contador = 1, previa } = {}) {
  if (PERFILES[id].gen === 3) {
    const P = PERFILES[id], b = new Uint8Array(0xD3D0), sav = previa ? previa.slice() : new Uint8Array(TAM_PARTIDA3).fill(0xFF), v = new DataView(sav.buffer); general(b, 0, id, datos);
    (datos.cajas || []).forEach((m, i) => b.set(m.subarray(0, 80), P.cajas + i * 80));
    // El juego va girando las secciones: aquí, una por cada guardado
    const donde = Array.from({ length: 14 }, (_, s) => (copia * 14 + (s + contador) % 14) * 0x1000);
    donde.forEach((o, s) => { sav.fill(0, o, o + 0x1000); v.setUint16(o + 0xFF4, s, true); v.setUint32(o + 0xFF8, 0x08012025, true); v.setUint32(o + 0xFFC, contador, true); });
    return repartir3(sav, b, donde, P);
  }
  const P = PERFILES[id], b = previa ? previa.slice() : new Uint8Array(consolaDe(id).partida).fill(0xFF), v = new DataView(b.buffer);
  if (P.gen === 4) {
    const d = copia * 0x40000;
    b.fill(0, d, d + P.general); b.fill(0, d + P.alm, d + P.alm + P.almTam);
    general(b, d, id, datos);
    (datos.cajas || []).forEach((m, i) => b.set(m.subarray(0, 136), d + P.alm + P.cajas + (i / 30 | 0) * P.cajaTam + (i % 30) * 136));
    for (const [ini, tam] of [[d, P.general], [d + P.alm, P.almTam]]) {
      const f = ini + tam; v.setUint32(f - 0x14, contador, true); v.setUint32(f - 0x10, contador, true);
      v.setUint32(f - 0xC, tam, true); v.setUint32(f - 8, 0x20060623, true); v.setUint16(f - 2, crc16(b, ini, f - P.pie), true);
    }
  } else {
    const A = P.ampliado, bloque = A && A.copias[copia]; b.fill(0, 0, A ? A.copias[0] : P.ranura); if (A) v.setUint32(P.sumas + P.sumasTam, contador, true);
    const ext = A && bloquePropio(b, bloque, contador, datos);
    general(b, 0, id, { ...datos, ...(A && { ext }) });
    (datos.cajas || []).forEach((m, i) => { const c = (datos.desdeCaja || 1) - 1 + (i / 30 | 0); b.set(m.subarray(0, 136), (c > 23 ? A.cajas[0] + (c - 24) * 0x1000 : P.cajasDe + c * 0x1000) + (i % 30) * 136); });
    v.setUint16(0x19336, crc16(b, 0x18E00, 0x18E00 + 0x534), true);
    v.setUint16(P.sumas + P.sumasTam + 0xE, crc16(b, P.sumas, P.sumas + P.sumasTam), true);
    if (A) sellar(b, bloque, P);
  }
  return b;
}
/** El bloque que Boundless Black 2 añade a la partida (docs/js/nucleo/boundless.js). formas: cuántas entradas lleva su lista de formas vistas, que empuja lo de detrás. nuevo: aún sin nada suyo. Devuelve dónde quedan sus cosas. */
function bloquePropio(b, o, contador, { formas = 0, nuevo = false, mts = [] }) {
  const v = new DataView(b.buffer), texto = (t, p) => b.set(new TextEncoder().encode(t), p), r = {}; let p = o + 0x80 + 0x44E0 + formas * 20;
  b.fill(0, o, o + 0x80 + 0x5658); texto('B2DEXEXT', o); v.setUint32(o + 0x14, contador, true); v.setUint16(o + 0x80 + 0x44DC, formas, true);
  for (const [t, tam, k] of nuevo ? [] : [['EVNT', 384], ...(mts.length ? [['TMHM', 64, 'mt']] : []), ['RGNF', 384, 'marcas'], ['RGNV', 576, 'variables']]) { texto(t, p); v.setUint16(p + 4, 1, true); v.setUint16(p + 6, tam, true); if (k) r[k] = p + 8; p += 8 + tam; }
  v.setUint32(o + 0x0C, p - o - 0x80, true); texto('B2DEX-COMMIT-v1!', o + 0x1FFF0); return r;
}
const CLAVE3 = 0x5A3C96E1;
/** El bloque seguido de un juego de GBA (gen3.js), sin cifrar. */
function general3(b, id, d) {
  const P = PERFILES[id], v = new DataView(b.buffer, b.byteOffset), marca = n => { b[n >> 3] |= 1 << (n & 7); };
  b.fill(0xFF, 0, 8); v.setUint16(0x0A, d.tid, true); v.setUint16(0x0C, d.sid, true); v.setUint32(0xAC, 1, true); v.setUint32(P.clave, CLAVE3, true);
  v.setUint16(0x0E, d.tiempo / 3600 | 0, true); b[0x10] = (d.tiempo / 60 | 0) % 60; b[0x11] = d.tiempo % 60;
  const g = P.grupos.findLastIndex(n => n <= d.mapa); b[P.mapa] = g; b[P.mapa + 1] = d.mapa - P.grupos[g]; v.setUint16(P.x, d.x, true); v.setUint16(P.y, d.y, true); v.setUint32(P.dinero, d.dinero, true);
  Object.entries(d.mochila).forEach(([o, n], i) => { v.setUint16(P.mochila[0] + i * 4, +o, true); v.setUint16(P.mochila[0] + i * 4 + 2, n, true); });
  for (let i = 0; i < 8; i++) if (d.medallas >> i & 1) marca(P.medallas + i);
  if (d.liga) marca(P.liga); for (const n of d.vencidos) marca(P.vencidos[0] + n);
  b[P.equipo - 4] = d.equipo.length; d.equipo.forEach((m, i) => b.set(m, P.equipo + i * 100));
}
/** La memoria de la GBA con ese mismo juego. combate: { tipo, quienes, rival: [Pokémon] }. titulo: la partida está cargada, pero no se juega. resumen: el repaso de Rojo Fuego al continuar. */
export function ram3(id, datos, { combate = null, titulo = false, resumen = false, sitio = 0 } = {}) {
  const P = PERFILES[id], ram = new Uint8Array(TAM_RAM3), v = new DataView(ram.buffer), b = new Uint8Array(0xD3D0), w = new DataView(b.buffer), { equipo = [], cajas = [] } = datos; general(b, 0, id, datos);
  cajas.forEach((m, i) => b.set(m.subarray(0, 80), P.cajas + i * 80));
  w.setUint32(P.dinero, (w.getUint32(P.dinero, true) ^ CLAVE3) >>> 0, true); for (let i = 0; i < P.mochila[1]; i++) { const o = P.mochila[0] + i * 4; w.setUint16(o, objetoAlJuego(w.getUint16(o, true)), true); w.setUint16(o + 2, w.getUint16(o + 2, true) ^ CLAVE3 & 0xFFFF, true); }
  const M = P.memoria; if (M.enJuego && !titulo) v.setUint32(0x40000 + M.enJuego, 0x8056629, true);
  const jugador = 0x24A54 + sitio, juego = jugador + M.separa[0], almacen = juego + M.separa[1]; [juego, jugador, almacen].forEach((d, i) => v.setUint32(0x40000 + M.punteros + i * 4, 0x2000000 + d, true));
  ram.set(b.subarray(0, P.tamJugador), jugador); ram.set(b.subarray(0x1000, 0x1000 + P.tamJuego), juego); ram.set(b.subarray(CAJAS), almacen);
  if (resumen) ram[M.resumen] = 2;
  if (!titulo || M.enJuego) { ram[M.cuantos] = equipo.length; equipo.forEach((m, i) => ram.set(m, M.equipo + i * 100)); }
  if (combate) {
    const { enCombate, tipo, rivales, rival } = M; if (!combate.acabado) ram[0x40000 + enCombate] = 2; v.setUint32(tipo, combate.tipo, true);
    (combate.quienes || []).forEach((n, i) => v.setUint16(rivales + i * 2, n, true)); combate.rival.forEach((m, i) => ram.set(m, rival + i * 100));
  }
  return ram;
}
/** El bloque que reserva Negro/Blanco para cada entrenador rival. libre: ya acabó el combate. */
export function rivalBW(numero, clase = 10, libre = false) {
  const w = new Uint32Array(17); w.set([libre ? 0x4652 : 0x5544, 0x44, 0, 0, 0, 0x5F6C7462, 0x75746573, 0x00632E70, 0, 0, 0, numero, clase, 0, 0, 0, 0x0225E20C]);
  return new Uint8Array(w.buffer);
}
/** El bloque del combate en curso de HeartGold/SoulSilver, tal como se vio en Sacred Gold en un combate contra dos entrenadores. salto: lo que ocupa cada equipo. */
export function rivalHGSS(uno, dos = 0, tipo = dos ? 0x13 : 1, salto = 0xA1C) {
  const w = new Uint32Array(100), b = new Uint8Array(w.buffer);
  w.set([tipo, ...[0, 1, 2, 3].map(i => 0x022A97C0 + i * salto), 0, 0, uno, 0, dos]);
  b.set([0, 34, 0, 2], (10 + 13) * 4); if (dos) b.set([0, 35, 0, 2], (10 + 39) * 4);
  return b;
}
/** El mismo bloque en Platino. */
export const rivalPt = (uno, dos = 0) => rivalHGSS(uno, dos, undefined, 0x5B0);
/** El mismo Pokémon tal como lo deja el juego en memoria mientras lo usa: sin cifrar, pero con los bloques desordenados. */
export function enUso(m) {
  const r = m.slice(), v = new DataView(r.buffer);
  let s = v.getUint16(6, true); for (let i = 8; i < 136; i += 2) { s = sig(s); v.setUint16(i, v.getUint16(i, true) ^ (s >>> 16), true); }
  s = v.getUint32(0, true); for (let i = 136; i < r.length; i += 2) { s = sig(s); v.setUint16(i, v.getUint16(i, true) ^ (s >>> 16), true); }
  return r;
}
