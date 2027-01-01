// Lectura de partidas guardadas (.sav) y del mismo bloque cuando está en la memoria de la consola.
import { leerPokemon, objetoAmpliado, TAM_CAJA, TAM_EQUIPO4, TAM_EQUIPO5 } from './pk.js';
import { JUEGOS, consolaDe } from './juegos/index.js';
import { juntar3, TAM_CAJA3, TAM_EQUIPO3, TAM_PARTIDA3 } from './gen3.js';

/** Lo de la partida de cada juego. Qué es cada cosa, en juegos/index.js. */
export const PERFILES = Object.fromEntries(Object.entries(JUEGOS).map(([id, j]) => [id, { nombre: j.nombre, gen: j.gen, ...j.partida, zonas: j.rutas, salvajes: j.salvajes && new Set(j.salvajes), vencidos: j.vencidos, rivales: j.rivales, clases: j.clases, ampliado: j.ampliado, ...(j.ampliado && { nCajas: 24 + j.ampliado.cajas[1] }) }]));

const POR_CODIGO = Object.fromEntries(Object.entries(JUEGOS).flatMap(([id, j]) => j.codigos.map(c => [c, id])));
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

export const tamEquipo = gen => (gen === 3 ? TAM_EQUIPO3 : gen === 5 ? TAM_EQUIPO5 : TAM_EQUIPO4);
export const tamCaja = gen => (gen === 3 ? TAM_CAJA3 : TAM_CAJA);
const bit = (b, o) => b[o >> 3] >> (o & 7) & 1, ULTIMO = { 3: 1376, 4: 536, 5: 638 };   // el objeto de número más alto

/** { objeto: cantidad }, o null si no parece una mochila: mejor no decir nada que inventar objetos. */
function leerMochila(b, base, P) {
  const r = {}, A = P.ampliado, ultimo = A ? A.objetos.ultimo : ULTIMO[P.gen];
  for (let i = 0, o = base + P.mochila[0]; i < P.mochila[1]; i++, o += 4) {
    let objeto = u16(b, o); const n = u16(b, o + 2);
    if (!objeto) continue;
    if (objeto > ultimo || n < 1 || n > 999) return null;
    if (A) objeto = objetoAmpliado(objeto, A);
    r[objeto] = (r[objeto] || 0) + n;
  }
  return r;
}

/* Boundless Black 2 guarda lo suyo en un bloque aparte, en secciones seguidas: cuatro letras, versión, tamaño y datos. Aquí interesan las marcas de Johto, RGNF, y sus
   variables, RGNV, que van detrás. Las posiciones son desde el principio de RGNF. */
const RGNF = 0x464E4752, RGNV = 0x564E4752, MARCAS2 = 8, VARIABLES2 = 0x188 + 8;
/** Si ahí empieza la sección de verdad. En memoria las letras salen también sueltas, sin versión ni tamaño. */
export const esAmpliacion = (b, o) => o >= 0 && o + VARIABLES2 + 0x240 <= b.length && u32(b, o) === RGNF && u32(b, o + 4) === 0x1800001 && u32(b, o + 0x188) === RGNV;
/** Dónde están las marcas en la partida guardada, o -1. Hay dos copias que se turnan: vale la del mismo guardado que la partida, o si no la anterior más cercana. */
function ampliacionDe(b, base, P) {
  const suyo = u32(b, base + P.sumas + P.sumasTam), c = P.ampliado.copias.filter(o => esAmpliacion(b, o + 0x4730) && u32(b, o + 0x14) <= suyo).sort((x, y) => u32(b, y + 0x14) - u32(b, x + 0x14));
  return c.length ? c[0] + 0x4730 : -1;
}

/** Un bit por entrenador, empezando en el bit 0 aunque en la partida no caiga a principio de byte. ext: dónde está el bloque propio de un juego ampliado, o -1. */
function leerVencidos(b, base, P, ext) {
  if (P.ampliado) {
    const { vencidos: [desde, donde], propios: [primero, cuantos] } = P.ampliado, r = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), suma = P.vencidos[0];
    for (let n = 0; n < P.vencidos[1]; n++) if (n < cuantos ? bit(b, base * 8 + suma + n) : n >= desde && ext >= 0 && bit(b, (ext + VARIABLES2 + donde) * 8 + n - desde)) r[n >> 3] |= 1 << (n & 7);
    return r;
  }
  const r = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), o = base + (P.vencidos[0] >> 3), d = P.vencidos[0] & 7;
  for (let i = 0; i < r.length; i++) r[i] = u16(b, o + i) >> d;
  return r;
}

/** Lee entrenador, medallas, tiempo, posición y equipo a partir del inicio del bloque general.
    enMemoria: se lee del juego en marcha, donde un Pokémon del equipo puede estar un instante descifrado. ext: dónde está el bloque propio de un juego ampliado, o -1. */
export function leerGeneral(b, base, id, enMemoria = false, ext = -1) {
  const P = PERFILES[id];
  const t = base + P.ent;
  const g = { perfil: id, gen: P.gen, medallasMax: P.medallasMax };
  if (P.gen === 3) {
    g.tid = u16(b, t + 0x0A); g.sid = u16(b, t + 0x0C); g.horas = u16(b, t + 0x0E); g.min = b[t + 0x10]; g.seg = b[t + 0x11];
    const suyas = Array.from({ length: P.medallasMax }, (_, i) => bit(b, base + P.medallas + i)); g.medallas = suyas.reduce((n, v) => n + v, 0); g.insignias = suyas.reduce((n, v, i) => n | v << JUEGOS[id].medallas.primera + i, 0);
    const grupo = b[base + P.mapa]; g.mapa = P.grupos[grupo] + b[base + P.mapa + 1]; g.lugar = P.zonas[g.mapa] || 0; g.hayPokemon = P.salvajes.has(g.mapa);
    g.liga = !!bit(b, P.liga); g.dinero = u32(b, base + P.dinero); g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u16(b, base + P.x)}:${u16(b, base + P.y)}`;
  } else if (P.gen === 4) {
    g.tid = u16(b, t + 0x10); g.sid = u16(b, t + 0x12);
    g.medallas = bits(b[t + 0x1A]) + (id === 'hgss' ? bits(b[t + 0x1F]) : 0);
    if (JUEGOS[id].medallas) g.insignias = (b[t + 0x1A] | (id === 'hgss' ? b[t + 0x1F] << 8 : 0)) << JUEGOS[id].medallas.primera;   // cuáles son, no solo cuántas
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
    g.insignias = b[base + P.medallas] << JUEGOS[id].medallas.primera;
    if (P.ampliado) {
      const A = P.ampliado, marca = n => (ext < 0 ? 0 : bit(b, (ext + MARCAS2) * 8 + n)); g.primeraLiga = g.liga; g.liga = !!marca(A.liga);
      for (let i = 0; i < 8; i++) if (marca(A.medallas + i)) { g.medallas++; g.insignias |= 1 << JUEGOS[id].medallas.segunda + i; }
    }
    g.mapa = u16(b, base + P.mapa); g.lugar = P.zonas[g.mapa] || 0; g.hayPokemon = P.salvajes.has(g.mapa);
    g.dinero = u32(b, base + P.dinero); g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u32(b, base + P.pasos)}`;   // el juego no apunta la casilla hasta cambiar de mapa, pero sí los pasos
  }
  if (P.vencidos) g.vencidos = leerVencidos(b, base, P, ext);
  g.tiempo = g.horas * 3600 + g.min * 60 + g.seg;
  const e = base + P.equipo;
  g.numEquipo = b[e - 4];
  g.equipo = [];
  for (let i = 0; i < Math.min(g.numEquipo, 6); i++) {
    const o = e + i * tamEquipo(P.gen), m = leerPokemon(b, o, P.gen, true, false, P.ampliado) || (enMemoria && leerPokemon(b, o, P.gen, true, true, P.ampliado));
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

/** Diamante, Perla y Platino también guardan en dos pasos, pero las cajas solo si han cambiado: lo normal es tener lo más nuevo de cada bloque en una copia
    distinta. Van juntos si llevan el mismo número de guardado completo (SaveData_LoadCheck, pret). Devuelve [general, cajas] o el motivo por el que no vale. */
function copiasDp(b, P) {
  const bloques = [[0, P.general], [P.alm, P.almTam]], sanas = bloques.map(([ini, tam]) => [0, 0x40000].filter(d => bloqueOk(b, d + ini, tam, P.pie)).length);
  if (!sanas[0] && !sanas[1]) return 'suma';
  const d = bloques.map(([ini, tam]) => elegir(b, ini, tam, P.pie)), [g, a] = bloques.map(([ini, tam], i) => u32(b, d[i] + ini + tam - 0x14));
  return d.includes(-1) || sanas[0] < sanas[1] || g !== a ? 'a medio guardar' : d;
}

/** Detecta de qué juego es una partida. */
export function detectar(b) {
  if (b.length >= TAM_PARTIDA3 && b.length < 0x80000) return Object.keys(PERFILES).find(id => PERFILES[id].gen === 3 && juntar3(b, PERFILES[id]).b) || null;
  if (b.length < 0x80000) return null;
  for (const id of ['pt', 'hgss', 'dp']) {
    const f = PERFILES[id].general - 0xC;
    for (const d of [0, 0x40000]) if (u32(b, d + f) === PERFILES[id].general && (u32(b, d + f + 4) >>> 24) === 0x20) return id;
  }
  for (const id of ['bb2', 'b2w2', 'bw']) {
    const P = PERFILES[id];
    if (b.length >= consolaDe(id).partida) for (const d of [0, P.ranura]) if (sumas5(b, d, P)) return id;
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
    if (id !== 'hgss') { const c = copiasDp(b, P); return typeof c === 'string' ? { motivo: c } : { base: c[0], cajas: c[1] + P.alm + P.cajas }; }
    const base = copiaHgss(b, P);
    return base < 0 ? { motivo: base === -2 ? 'a medio guardar' : 'suma' } : { base, cajas: base + P.alm + P.cajas };
  }
  const base = [0, P.ranura].find(d => sumas5(b, d, P) && equipo5ok(b, d));
  return base === undefined ? { motivo: 'suma' } : { base, cajas: base + P.cajasDe };
}

/** Analiza un .sav completo. {valida:false, motivo} si está vacío, a medias o manipulado sin recalcular sumas. */
export function analizarPartida(b, idForzado) {
  if (!b || b.length < (PERFILES[idForzado] ? consolaDe(idForzado).partida : 0x80000) && !(b.length >= TAM_PARTIDA3 && !idForzado)) return { valida: false, motivo: 'tamaño' };
  const id = (idForzado && PERFILES[idForzado]) ? idForzado : detectar(b);
  if (!id) return { valida: false, motivo: 'vacia' };
  const P = PERFILES[id];
  let base, baseAlm, motivo;
  if (P.gen === 3) { ({ b, motivo } = juntar3(b, P)); base = 0; baseAlm = P.cajas; } else ({ base, cajas: baseAlm, motivo } = ubicar(b, id));
  if (motivo) return { valida: false, motivo, perfil: id };
  const ext = P.ampliado ? ampliacionDe(b, base, P) : -1, g = leerGeneral(b, base, id, false, ext), cajas = [], anchoCaja = P.gen === 5 ? 0x1000 : P.cajaTam, hueco = tamCaja(P.gen);
  // Al empezar, los de 5.ª formatean la tarjeta con una partida en blanco de sumas correctas: aún no hay nada guardado
  if (P.gen === 5 && !g.tid && !g.sid && !g.tiempo && !g.numEquipo) return { valida: false, motivo: 'vacia', perfil: id };
  for (let c = 0; c < (P.nCajas || 24); c++) for (let i = 0; i < 30; i++) {
    const o = (P.ampliado && c > 23 ? base + P.ampliado.cajas[0] + (c - 24) * anchoCaja : baseAlm + c * anchoCaja) + i * hueco;
    if (!u32(b, o) && !u16(b, o + 6)) continue;
    const m = leerPokemon(b, o, P.gen, false, false, P.ampliado);
    if (m) cajas.push({ ...m, caja: c + 1, hueco: i + 1 });
  }
  if (!g.coherente) return { valida: false, motivo: 'incoherente', perfil: id };
  return { valida: true, ...g, cajas, conBloque: ext >= 0 };
}
