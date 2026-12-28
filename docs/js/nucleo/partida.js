// Lectura de partidas guardadas (.sav) y del mismo bloque cuando está en la memoria de la consola.
import { leerPokemon, TAM_CAJA, TAM_EQUIPO4, TAM_EQUIPO5 } from './pk.js';
import { MAPAS_PT, MAPAS_HGSS, SALVAJES_HGSS } from './datos.js';
import { MAPAS_BW, SALVAJES_BW } from './datos-bw.js';

// mochila: todos los bolsillos seguidos, en huecos de 4 bytes (objeto y cantidad): dónde empieza y cuántos hay.
// salvajes: mapas donde salen Pokémon andando. vencidos: un bit por entrenador al que se ha ganado, por su número: en qué bit empieza y cuántos hay.
// Datos de PKHeX y pret. Los de Negro/Blanco están comprobados jugando a Negro y en el código de la ROM (las marcas de entrenador empiezan en la 1420).
// liga: marca de haber entrado en el Salón de la Fama (en Negro/Blanco, haber ganado a Ghechis). En 4.ª generación va con los datos del entrenador.
export const PERFILES = {
  dp:   { nombre: 'Diamante / Perla', gen: 4, general: 0xC100, pie: 0x14, alm: 0xC100, almTam: 0x121E0, cajas: 4, cajaTam: 0xFF0, nCajas: 18,
          ent: 0x64, equipo: 0x98, mapa: 0x1238, x: 0x1240, y: 0x1244, medallasMax: 8, zonas: MAPAS_PT, mochila: [0x624, 476] },
  pt:   { nombre: 'Platino', gen: 4, general: 0xCF2C, pie: 0x14, alm: 0xCF2C, almTam: 0x121E4, cajas: 4, cajaTam: 0xFF0, nCajas: 18,
          ent: 0x68, equipo: 0xA0, mapa: 0x1280, x: 0x1288, y: 0x128C, medallasMax: 8, zonas: MAPAS_PT, mochila: [0x630, 476] },
  hgss: { nombre: 'HeartGold / SoulSilver', gen: 4, general: 0xF628, pie: 0x10, alm: 0xF700, almTam: 0x12310, cajas: 0, cajaTam: 0x1000, nCajas: 18,
          ent: 0x64, equipo: 0x98, mapa: 0x1234, x: 0x123C, y: 0x1240, medallasMax: 16, zonas: MAPAS_HGSS,
          mochila: [0x644, 486], vencidos: [0x10C4 * 8 + 0x550, 738], rivales: 'hgss', salvajes: new Set(SALVAJES_HGSS) },
  bw:   { nombre: 'Negro / Blanco', gen: 5, ranura: 0x24000, sumas: 0x23F00, sumasTam: 0x8C, ent: 0x19400, equipo: 0x18E08,
          cajasDe: 0x400, medallas: 0x21204, medallasMax: 8,
          mapa: 0x19504, pasos: 0x1957C, dinero: 0x21200, zonas: MAPAS_BW, salvajes: new Set(SALVAJES_BW),
          mochila: [0x18400, 614], vencidos: [0x2037C * 8 + 1420, 616], rivales: 'bw', liga: 0x2037C * 8 + 2400 },
  b2w2: { nombre: 'Negro 2 / Blanco 2', gen: 5, ranura: 0x26000, sumas: 0x25F00, sumasTam: 0x94, ent: 0x19400, equipo: 0x18E08,
          cajasDe: 0x400, medallas: 0x21104, medallasMax: 8, liga: 0x2025E * 8 + 2400 }
};

const POR_CODIGO = { CPU: 'pt', ADA: 'dp', APA: 'dp', IPK: 'hgss', IPG: 'hgss', IRB: 'bw', IRA: 'bw', IRE: 'b2w2', IRD: 'b2w2' };
export const perfilPorCodigo = cod => POR_CODIGO[(cod || '').slice(0, 3)] || null;

export function crc16(b, ini, fin) {
  let c = 0xFFFF;
  for (let i = ini; i < fin; i++) {
    c ^= b[i] << 8;
    for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF;
  }
  return c;
}
const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
const bits = n => { let c = 0; for (; n; n &= n - 1) c++; return c; };

export const tamEquipo = gen => (gen === 5 ? TAM_EQUIPO5 : TAM_EQUIPO4);

/** { objeto: cantidad }, o null si no parece una mochila: mejor no decir nada que inventar objetos. */
function leerMochila(b, base, P) {
  const r = {};
  for (let i = 0, o = base + P.mochila[0]; i < P.mochila[1]; i++, o += 4) {
    const objeto = u16(b, o), n = u16(b, o + 2);
    if (!objeto) continue;
    if (objeto > (P.gen === 5 ? 638 : 536) || n < 1 || n > 999) return null;
    r[objeto] = (r[objeto] || 0) + n;
  }
  return r;
}

/** Un bit por entrenador, empezando en el bit 0 aunque en la partida no caiga a principio de byte. */
function leerVencidos(b, base, P) {
  const r = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), o = base + (P.vencidos[0] >> 3), d = P.vencidos[0] & 7;
  for (let i = 0; i < r.length; i++) r[i] = u16(b, o + i) >> d;
  return r;
}

/** Lee entrenador, medallas, tiempo, posición y equipo a partir del inicio del bloque general. */
/** enMemoria: se lee del juego en marcha, donde un Pokémon del equipo puede estar un instante descifrado. */
export function leerGeneral(b, base, id, enMemoria = false) {
  const P = PERFILES[id];
  const t = base + P.ent;
  const g = { perfil: id, gen: P.gen, medallasMax: P.medallasMax };
  if (P.gen === 4) {
    g.tid = u16(b, t + 0x10); g.sid = u16(b, t + 0x12);
    g.medallas = bits(b[t + 0x1A]) + (id === 'hgss' ? bits(b[t + 0x1F]) : 0);
    if (id === 'hgss') g.insignias = b[t + 0x1A] | b[t + 0x1F] << 8;   // cuáles son, no solo cuántas
    g.horas = u16(b, t + 0x22); g.min = b[t + 0x24]; g.seg = b[t + 0x25];
    g.mapa = u16(b, base + P.mapa);
    g.lugar = P.zonas[g.mapa] || 0;
    g.hayPokemon = !!P.salvajes?.has(g.mapa);
    g.dinero = u32(b, t + 0x14);
    g.liga = !!(b[t + 0x1D] & 1);
    g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u16(b, base + P.x)}:${u16(b, base + P.y)}`;
  } else {
    g.tid = u16(b, t + 0x14); g.sid = u16(b, t + 0x16);
    g.medallas = bits(b[base + P.medallas]);
    g.liga = !!(b[base + (P.liga >> 3)] >> (P.liga & 7) & 1);
    g.horas = u16(b, t + 0x24); g.min = b[t + 0x26]; g.seg = b[t + 0x27];
    if (P.mapa) {
      g.insignias = b[base + P.medallas] << 16;   // detrás de las 16 de HeartGold/SoulSilver
      g.mapa = u16(b, base + P.mapa); g.lugar = P.zonas[g.mapa] || 0; g.hayPokemon = P.salvajes.has(g.mapa);
      g.dinero = u32(b, base + P.dinero); g.mochila = leerMochila(b, base, P);
      g.pos = `${g.mapa}:${u32(b, base + P.pasos)}`;   // el juego no apunta la casilla hasta cambiar de mapa, pero sí los pasos
    } else {
      g.mapa = null; g.lugar = 0; // en Negro 2/Blanco 2 no hay tabla mapa → ruta
      g.pos = `${u32(b, base + 0x19580)}:${u32(b, base + 0x19584)}:${u32(b, base + 0x1958C)}`;
    }
  }
  if (P.vencidos) g.vencidos = leerVencidos(b, base, P);
  g.tiempo = g.horas * 3600 + g.min * 60 + g.seg;
  const e = base + P.equipo;
  g.numEquipo = b[e - 4];
  g.equipo = [];
  for (let i = 0; i < Math.min(g.numEquipo, 6); i++) {
    const o = e + i * tamEquipo(P.gen), m = leerPokemon(b, o, P.gen, true) || (enMemoria && leerPokemon(b, o, P.gen, true, true));
    if (m) g.equipo.push(m);
  }
  g.coherente = g.min < 60 && g.seg < 60 && g.horas < 1000 && g.numEquipo <= 6 && g.equipo.length === g.numEquipo;
  return g;
}

function activo(b, fin) {
  // Compara los dos contadores del pie de cada copia (la otra está a 0x40000)
  const cmp = (x, y) => (x === 0xFFFFFFFF && y !== 0xFFFFFFFE) ? 1 : (y === 0xFFFFFFFF && x !== 0xFFFFFFFE) ? 0 : x > y ? 0 : x < y ? 1 : 2;
  const o = fin - 0x14;
  const r = cmp(u32(b, o), u32(b, o + 0x40000));
  return r !== 2 ? r : (cmp(u32(b, o + 4), u32(b, o + 0x40004)) === 1 ? 1 : 0);
}

const bloqueOk = (b, o, tam, pie) => u32(b, o + tam - 0xC) === tam && crc16(b, o, o + tam - pie) === u16(b, o + tam - 2);

/** HeartGold/SoulSilver guarda en dos pasos: datos generales y cajas. Mientras no acaba, el juego da la partida por corrupta,
    aunque cada bloque suelto esté bien. Esta es su misma regla (Save_GetSaveFilesStatus, pret). Devuelve la copia buena, -1 si no hay
    partida o -2 si está a medio guardar. */
function copiaHgss(b, P) {
  const c = [0, 0x40000].map(d => ({ d, gen: bloqueOk(b, d, P.general, P.pie), alm: bloqueOk(b, d + P.alm, P.almTam, P.pie),
    nGen: u32(b, d + P.general - 0x10), nAlm: u32(b, d + P.alm + P.almTam - 0x10) }));
  const gen = c.filter(x => x.gen), alm = c.filter(x => x.alm);
  if (!gen.length && !alm.length) return -1;
  const sigue = (x, y) => (x === 0 && y === 0xFFFFFFFF) || (x > y && !(x === 0xFFFFFFFF && y === 0));   // el contador da la vuelta
  const u = gen.length === 2 && sigue(gen[1].nGen, gen[0].nGen) ? gen[1] : gen[0];
  return u && u.alm && u.nGen === u.nAlm && gen.length >= alm.length ? u.d : -2;
}

function elegir(b, ini, tam, pie) {
  const ok = d => bloqueOk(b, d + ini, tam, pie);
  const pref = activo(b, ini + tam) * 0x40000;
  if (ok(pref)) return pref;
  const otra = pref ? 0 : 0x40000;
  return ok(otra) ? otra : -1;
}

/** Detecta de qué juego es una partida. */
export function detectar(b) {
  if (b.length < 0x80000) return null;
  for (const id of ['pt', 'hgss', 'dp']) {
    const f = PERFILES[id].general - 0xC;
    for (const d of [0, 0x40000]) if (u32(b, d + f) === PERFILES[id].general && (u32(b, d + f + 4) >>> 24) === 0x20) return id;
  }
  for (const id of ['b2w2', 'bw']) {
    const P = PERFILES[id];
    for (const d of [0, P.ranura]) if (sumas5(b, d, P)) return id;
  }
  return null;
}
// El bloque de sumas de 5.ª gen. lleva su propio CRC en 0x23F9A / 0x25FA2
export const sumas5 = (b, d, P) => {
  const s = d + P.sumas, c = u16(b, s + P.sumasTam + 0xE);
  return c !== 0 && c !== 0xFFFF && crc16(b, s, s + P.sumasTam) === c;
};
const equipo5ok = (b, d) => crc16(b, d + 0x18E00, d + 0x18E00 + 0x534) === u16(b, d + 0x19336);

/** Dónde está la copia buena de la partida: { base, cajas } o { motivo } si no hay ninguna. */
export function ubicar(b, id) {
  const P = PERFILES[id];
  if (P.gen === 4) {
    const base = id === 'hgss' ? copiaHgss(b, P) : elegir(b, 0, P.general, P.pie);
    if (base === -2) return { motivo: 'a medio guardar' };
    const alm = id === 'hgss' ? base : elegir(b, P.alm, P.almTam, P.pie);
    return base < 0 || alm < 0 ? { motivo: 'suma' } : { base, cajas: alm + P.alm + P.cajas };
  }
  const base = [0, P.ranura].find(d => sumas5(b, d, P) && equipo5ok(b, d));
  return base === undefined ? { motivo: 'suma' } : { base, cajas: base + P.cajasDe };
}

/** Analiza un .sav completo. {valida:false, motivo} si está vacío, a medias o manipulado sin recalcular sumas. */
export function analizarPartida(b, idForzado) {
  if (!b || b.length < 0x80000) return { valida: false, motivo: 'tamaño' };
  const id = (idForzado && PERFILES[idForzado]) ? idForzado : detectar(b);
  if (!id) return { valida: false, motivo: 'vacia' };
  const P = PERFILES[id];
  const { base, cajas: baseAlm, motivo } = ubicar(b, id);
  if (motivo) return { valida: false, motivo, perfil: id };
  const g = leerGeneral(b, base, id), cajas = [], tamCaja = P.gen === 5 ? 0x1000 : P.cajaTam;
  // Al empezar, los de 5.ª formatean la tarjeta con una partida en blanco de sumas correctas: aún no hay nada guardado
  if (P.gen === 5 && !g.tid && !g.sid && !g.tiempo && !g.numEquipo) return { valida: false, motivo: 'vacia', perfil: id };
  for (let c = 0; c < (P.nCajas || 24); c++) for (let i = 0; i < 30; i++) {
    const o = baseAlm + c * tamCaja + i * TAM_CAJA;
    if (!u32(b, o) && !u16(b, o + 6)) continue;
    const m = leerPokemon(b, o, P.gen, false);
    if (m) cajas.push({ ...m, caja: c + 1, hueco: i + 1 });
  }
  if (!g.coherente) return { valida: false, motivo: 'incoherente', perfil: id };
  return { valida: true, ...g, cajas };
}
