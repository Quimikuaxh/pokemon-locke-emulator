// Lectura de la estructura Pokémon de los juegos de DS (4.ª y 5.ª generación).
import { ESPECIES, HABILIDADES, NATURALEZAS, OBJETOS, LUGARES4, LUGARES5 } from './datos.js';
import { OBJETOS_BW } from './datos-bw.js';
import { LETRAS4 } from './datos-editor.js';
import { JUEGOS } from './juegos/index.js';

// ORDEN[s] = qué bloque (A=0…D=3) hay en cada posición
const ORDEN = ['ABCD','ABDC','ACBD','ACDB','ADBC','ADCB','BACD','BADC','BCAD','BCDA','BDAC','BDCA',
  'CABD','CADB','CBAD','CBDA','CDAB','CDBA','DABC','DACB','DBAC','DBCA','DCAB','DCBA']
  .map(o => [...o].map(c => c.charCodeAt(0) - 65));

export const TAM_CAJA = 136;
export const TAM_EQUIPO4 = 236;
export const TAM_EQUIPO5 = 220;

const sig = s => (Math.imul(s, 0x41C64E6D) + 0x6073) >>> 0;
export const barajado = pid => ((pid >>> 13) & 31) % 24;

export const hex8 = n => (n >>> 0).toString(16).padStart(8, '0');

/** Descifra los 128 bytes centrales. Devuelve 136 bytes en claro o null si no cuadra la suma.
    claro: ya está descifrado y solo falta ordenarlo, como lo deja el juego en memoria mientras lo usa. */
export function descifrar(b, o, claro = false) {
  if (o + TAM_CAJA > b.length) return null;
  const v = new DataView(b.buffer, b.byteOffset + o, TAM_CAJA);
  const pid = v.getUint32(0, true), suma = v.getUint16(6, true);
  const sal = new Uint8Array(TAM_CAJA), w = new DataView(sal.buffer);
  for (let i = 0; i < 8; i++) sal[i] = b[o + i];
  const orden = ORDEN[barajado(pid)];
  let s = suma, total = 0;
  for (let p = 0; p < 4; p++) {
    const base = 8 + orden[p] * 32;
    for (let i = 0; i < 16; i++) {
      s = sig(s);
      const x = v.getUint16(8 + p * 32 + i * 2, true) ^ (claro ? 0 : s >>> 16);
      total = (total + x) & 0xFFFF;
      w.setUint16(base + i * 2, x, true);
    }
  }
  return total === suma ? sal : null;
}

/** Lo que lleva de más uno del equipo (nivel, PS…) va cifrado con su número de personalidad. La misma operación cifra y descifra. */
export function mezclarDetras(b, pid) {
  const r = b.slice(); let s = pid;
  for (let i = 0; i < r.length; i += 2) { s = sig(s); r[i] ^= s >>> 16; r[i + 1] ^= s >>> 24; }
  return r;
}

/** Lo contrario de descifrar: de 136 bytes en claro y ordenados a como van en la partida, con su suma. detras: lo que lleva además uno del equipo
    (nivel, PS…), que va cifrado con el número de personalidad, y pidViejo, con cuál lo está ahora. */
export function cifrarPokemon(claro, detras = null, pidViejo = 0) {
  const v = new DataView(claro.buffer, claro.byteOffset, TAM_CAJA), pid = v.getUint32(0, true), orden = ORDEN[barajado(pid)];
  const sal = new Uint8Array(TAM_CAJA + (detras ? detras.length : 0)), w = new DataView(sal.buffer);
  let suma = 0; for (let i = 8; i < TAM_CAJA; i += 2) suma = (suma + v.getUint16(i, true)) & 0xFFFF;
  sal.set(claro.subarray(0, 8)); w.setUint16(6, suma, true);
  let s = suma;
  for (let p = 0; p < 4; p++) for (let i = 0; i < 16; i++) { s = sig(s); w.setUint16(8 + p * 32 + i * 2, v.getUint16(8 + orden[p] * 32 + i * 2, true) ^ s >>> 16, true); }
  if (detras) sal.set(mezclarDetras(mezclarDetras(detras, pidViejo), pid), TAM_CAJA);
  return sal;
}

export const MAX_MOTE = 10;
/** c: los bytes de uno ya descifrados. */
export function leerMote(c, g5) {
  let r = ''; for (let i = 0; i < MAX_MOTE; i++) { const x = c[0x48 + i * 2] | c[0x49 + i * 2] << 8; if (x === 0xFFFF || !x) break; r += g5 ? String.fromCharCode(x) : LETRAS4[x - 0x121] || '\uFFFD'; } return r;
}

/** Lee un Pokémon. conEquipo = lleva detrás nivel y PS (equipo o combate). */
export function leerPokemon(b, o, gen, conEquipo, claro = false) {
  const c = descifrar(b, o, claro);
  if (!c) return null;
  const v = new DataView(c.buffer);
  const especie = v.getUint16(8, true);
  if (especie < 1 || especie > (gen === 5 ? 649 : 493)) return null;
  const pid = v.getUint32(0, true), id = v.getUint32(0x0C, true);
  const exp = v.getUint32(0x10, true), idioma = c[0x17];
  if (exp > 1640000 || idioma > 8) return null;
  const mov = v.getUint16(0x28, true);
  if (mov < 1 || mov > 700) return null;
  const iv = v.getUint32(0x38, true);
  let lugar = v.getUint16(0x80, true), huevoLugar = v.getUint16(0x7E, true);
  if (gen === 4) {
    lugar = v.getUint16(0x46, true) || lugar;
    huevoLugar = v.getUint16(0x44, true) || huevoLugar;
  }
  const p = {
    clave: hex8(pid) + '-' + hex8(id),
    especie, pid, id, tid: id & 0xFFFF, sid: id >>> 16,
    objeto: v.getUint16(0x0A, true),
    exp, ivs: iv & 0x3FFFFFFF, evs: c[0x18] + c[0x19] + c[0x1A] + c[0x1B] + c[0x1C] + c[0x1D], ev: [...c.slice(0x18, 0x1E)], mote: iv >>> 31 ? leerMote(c, gen === 5) : '',
    habilidad: c[0x15],
    naturaleza: gen === 5 ? Math.min(c[0x41], 24) : pid % 25,
    esHuevo: !!((iv >>> 30) & 1),
    deHuevo: huevoLugar !== 0,
    lugar, nivelCaptura: c[0x84] & 0x7F, gen,
    variocolor: (((pid >>> 16) ^ (pid & 0xFFFF) ^ (id >>> 16) ^ (id & 0xFFFF)) & 0xFFFF) < 8,
    movs: [0, 1, 2, 3].map(i => v.getUint16(0x28 + i * 2, true)), pps: [...c.slice(0x30, 0x34)],
    nivel: null, ps: null, psMax: null
  };
  if (conEquipo) {
    const f = estadoEquipo(b, o, pid, claro);
    if (!f) return null;
    Object.assign(p, f);
  }
  return p;
}

function estadoEquipo(b, o, pid, claro) {
  if (o + 0x92 > b.length) return null;
  let s = pid;
  const pal = [];
  for (let i = 0; i < 10 && o + 0x8A + i * 2 <= b.length; i++) {
    s = sig(s);
    pal.push((b[o + 0x88 + i * 2] | b[o + 0x89 + i * 2] << 8) ^ (claro ? 0 : s >>> 16));
  }
  const nivel = pal[2] & 0xFF, ps = pal[3], psMax = pal[4];
  if (nivel < 1 || nivel > 100 || psMax < 1 || psMax > 999 || ps > psMax) return null;
  return { nivel, ps, psMax, valores: pal.length === 10 ? pal.slice(4) : null, envenenado: !!(pal[0] & 0x88) };
}

export const nombreEspecie = n => ESPECIES[n] || `Pokémon n.º ${n}`;
export const nombreHabilidad = n => HABILIDADES[n] || `Habilidad n.º ${n}`;
export const nombreNaturaleza = n => NATURALEZAS[n] || '—';
/** perfil: el juego, por si alguno llama de otra forma a un lugar. */
export const nombreLugar = (n, gen, perfil) => (n ? (gen === 5 ? LUGARES5 : LUGARES4)[JUEGOS[perfil]?.lugares?.[n] ?? n] || `Lugar n.º ${n}` : null);
const MO4 = { 426: 'MO07', 427: 'MO08' };   // solo en 4.ª generación; en la lista de nombres vienen vacías
export const nombreObjeto = n => MO4[n] || OBJETOS[n] || OBJETOS_BW[n] || `Objeto n.º ${n}`;
export const esBall = n => (n >= 1 && n <= 16) || (n >= 492 && n <= 500) || n === 576;
