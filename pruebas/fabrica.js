// Fabrica Pokémon y partidas sintéticas para las pruebas (no contiene datos de ningún juego).
import { PERFILES, crc16, tamEquipo } from '../docs/js/nucleo/partida.js';
const ORDEN = ['ABCD','ABDC','ACBD','ACDB','ADBC','ADCB','BACD','BADC','BCAD','BCDA','BDAC','BDCA','CABD','CADB','CBAD','CBDA','CDAB','CDBA','DABC','DACB','DBAC','DBCA','DCAB','DCBA'];
const sig = s => (Math.imul(s, 0x41C64E6D) + 0x6073) >>> 0;
export function pokemon({ pid, tid = 12345, sid = 54321, especie, lugar = 0, habilidad = 1, nivel = 5, objeto = 0, ps = 20, psMax = 20, gen = 4, naturaleza = 0, huevo = false, ivs = 0x12345678 & 0x3FFFFFFF, evs = [], nivelCaptura = nivel, exp = nivel ** 3, pp = 35, estado = 0 }) {
  const c = new Uint8Array(gen === 5 ? 220 : 236), v = new DataView(c.buffer);
  v.setUint32(0, pid, true); v.setUint16(8, especie, true); v.setUint16(0x0A, objeto, true); v.setUint16(12, tid, true); v.setUint16(14, sid, true);
  v.setUint32(0x10, exp, true); c.set(evs, 0x18); c[0x15] = habilidad; c[0x17] = 7; v.setUint16(0x28, 33, true); c[0x30] = pp;
  v.setUint32(0x38, ivs | (huevo ? 1 << 30 : 0), true);
  if (gen === 5) c[0x41] = naturaleza; else v.setUint16(0x46, lugar, true);
  v.setUint16(0x80, lugar, true); c[0x84] = nivelCaptura;
  let suma = 0; for (let i = 8; i < 136; i += 2) suma = (suma + v.getUint16(i, true)) & 0xFFFF;
  v.setUint16(6, suma, true);
  const e = c.slice(), w = new DataView(e.buffer), o = ORDEN[((pid >>> 13) & 31) % 24];
  let s = suma;
  for (let p = 0; p < 4; p++) for (let i = 0; i < 16; i++) { s = sig(s); w.setUint16(8 + p * 32 + i * 2, v.getUint16(8 + (o.charCodeAt(p) - 65) * 32 + i * 2, true) ^ (s >>> 16), true); }
  v.setUint32(0x88, estado, true); v.setUint8(0x8C, nivel); v.setUint16(0x8E, ps, true); v.setUint16(0x90, psMax, true);
  s = pid; for (let i = 0x88; i < c.length; i += 2) { s = sig(s); w.setUint16(i, v.getUint16(i, true) ^ (s >>> 16), true); }
  return e;
}
export function general(b, base, id, { equipo = [], medallas = 0, kanto = 0, tid = 12345, sid = 54321, tiempo = 3600, mapa = 0, x = 1, y = 1, dinero = 3000, mochila = {}, vencidos = [], liga = false }) {
  const P = PERFILES[id], v = new DataView(b.buffer, b.byteOffset), t = base + P.ent, g5 = P.gen === 5;
  v.setUint16(t + (g5 ? 0x14 : 0x10), tid, true); v.setUint16(t + (g5 ? 0x16 : 0x12), sid, true);
  if (g5) { b[base + P.medallas] = medallas; if (P.mapa) { v.setUint16(base + P.mapa, mapa, true); v.setUint32(base + P.pasos, x, true); v.setUint32(base + P.dinero, dinero, true); } else v.setUint32(base + 0x19584, x, true); } else { b[t + 0x1A] = medallas; if (id === 'hgss') b[t + 0x1F] = kanto; v.setUint16(base + P.mapa, mapa, true); v.setUint16(base + P.x, x, true); v.setUint16(base + P.y, y, true); }
  if (!g5) v.setUint32(t + 0x14, dinero, true);
  if (liga) { if (g5) b[base + (P.liga >> 3)] |= 1 << (P.liga & 7); else b[t + 0x1D] |= 1; }
  if (P.mochila) Object.entries(mochila).forEach(([o, n], i) => { v.setUint16(base + P.mochila[0] + i * 4, +o, true); v.setUint16(base + P.mochila[0] + i * 4 + 2, n, true); });
  if (P.vencidos) for (const n of vencidos) { const o = P.vencidos[0] + n; b[base + (o >> 3)] |= 1 << (o & 7); }
  const h = t + (g5 ? 0x24 : 0x22);
  v.setUint16(h, tiempo / 3600 | 0, true); b[h + 2] = (tiempo / 60 | 0) % 60; b[h + 3] = tiempo % 60;
  const e = base + P.equipo; b[e - 4] = equipo.length;
  equipo.forEach((m, i) => b.set(m, e + i * tamEquipo(P.gen)));
}
export function partida(id, datos, { copia = 0, contador = 1, previa } = {}) {
  const P = PERFILES[id], b = previa ? previa.slice() : new Uint8Array(0x80000).fill(0xFF), v = new DataView(b.buffer);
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
    b.fill(0, 0, P.ranura); general(b, 0, id, datos);
    (datos.cajas || []).forEach((m, i) => b.set(m.subarray(0, 136), P.cajasDe + (i / 30 | 0) * 0x1000 + (i % 30) * 136));
    v.setUint16(0x19336, crc16(b, 0x18E00, 0x18E00 + 0x534), true);
    v.setUint16(P.sumas + P.sumasTam + 0xE, crc16(b, P.sumas, P.sumas + P.sumasTam), true);
  }
  return b;
}
/** El bloque que reserva Negro/Blanco para cada entrenador rival. libre: ya acabó el combate. */
export function rivalBW(numero, clase = 10, libre = false) {
  const w = new Uint32Array(17); w.set([libre ? 0x4652 : 0x5544, 0x44, 0, 0, 0, 0x5F6C7462, 0x75746573, 0x00632E70, 0, 0, 0, numero, clase, 0, 0, 0, 0x0225E20C]);
  return new Uint8Array(w.buffer);
}
/** El bloque del combate en curso de HeartGold/SoulSilver, tal como se vio en Sacred Gold en un combate contra dos entrenadores. */
export function rivalHGSS(uno, dos = 0, tipo = dos ? 0x13 : 1) {
  const w = new Uint32Array(100), b = new Uint8Array(w.buffer);
  w.set([tipo, 0x022A97C0, 0x022AA1DC, 0x022AABF8, 0x022AB614, 0, 0, uno, 0, dos]);
  b.set([0, 34, 0, 2], (10 + 13) * 4); if (dos) b.set([0, 35, 0, 2], (10 + 39) * 4);
  return b;
}
/** El mismo Pokémon tal como lo deja el juego en memoria mientras lo usa: sin cifrar, pero con los bloques desordenados. */
export function enUso(m) {
  const r = m.slice(), v = new DataView(r.buffer);
  let s = v.getUint16(6, true); for (let i = 8; i < 136; i += 2) { s = sig(s); v.setUint16(i, v.getUint16(i, true) ^ (s >>> 16), true); }
  s = v.getUint32(0, true); for (let i = 136; i < r.length; i += 2) { s = sig(s); v.setUint16(i, v.getUint16(i, true) ^ (s >>> 16), true); }
  return r;
}
