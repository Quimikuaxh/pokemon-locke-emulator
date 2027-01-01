// Lectura de la estructura Pokémon de los juegos de DS (4.ª y 5.ª generación).
import { ESPECIES, HABILIDADES, NATURALEZAS, OBJETOS, LUGARES4, LUGARES5 } from './datos.js';
import { OBJETOS_BW } from './datos-bw.js';
import { ESPECIES_BOUNDLESS, HABILIDADES_BOUNDLESS, LUGARES_BOUNDLESS, OBJETOS_BOUNDLESS } from './datos-boundless.js';
import { LETRAS4 } from './datos-editor.js';
import { LETRAS3 } from './letras3.js';
import { LUGARES3 } from './datos-esm.js';
import { descifrar3, cifrar3, PROPIOS3, ULTIMA3 } from './gen3.js';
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
export function descifrar(b, o, claro = false, gen = 4) {
  if (gen === 3) return claro ? null : descifrar3(b, o);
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
export function cifrarPokemon(claro, detras = null, pidViejo = 0, gen = 4) {
  if (gen === 3) return cifrar3(claro, detras);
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
export function leerMote(c, gen) {
  let r = ''; for (let i = 0; i < MAX_MOTE; i++) { const x = c[0x48 + i * 2] | c[0x49 + i * 2] << 8; if (x === 0xFFFF || !x && gen !== 3) break; r += gen === 5 ? String.fromCharCode(x) : (gen === 3 ? LETRAS3[x] : LETRAS4[x - 0x121]) || '\uFFFD'; } return r;
}

const llano = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9♀♂]/g, '');
/** El mote de uno ya descifrado, o '' si no tiene. En 3.ª generación no hay marca: lo tiene si no se llama como su especie. */
export function moteDe(c, gen) {
  const v = new DataView(c.buffer, c.byteOffset); if (gen !== 3) return v.getUint32(0x38, true) >>> 31 ? leerMote(c, gen) : '';
  const m = leerMote(c, 3); return llano(m) === llano(ESPECIES[v.getUint16(8, true)] || '') ? '' : m;
}

/** La especie de número más alto de cada generación. */
export const ULTIMA = { 3: ULTIMA3, 4: 493, 5: 649 };
// Boundless Black 2 firma así los Pokémon con una habilidad de más de 255, que no cabe en su sitio: detrás van la parte alta y la versión de la firma
/** Una habilidad de un juego ampliado puede pasar de 255: su parte alta va aparte, con una firma detrás. */
const esB2A = c => c[0x44] === 0x42 && c[0x45] === 0x32 && c[0x46] === 0x41 && c[0x47] === 1;
/** Si ese número es de un Pokémon. ampliado: lo que añade el juego, si es un hack que pasa de los de su generación (juegos/index.js). Entre medias hay huevos y adornos. */
export const esEspecie = (n, gen, ampliado) => n >= 1 && n <= ULTIMA[gen] || !!ampliado && n >= ampliado.especies[0] && n <= ampliado.especies[1];
/** El número en la web de un objeto de un juego ampliado. */
export const objetoAmpliado = (n, { objetos: o }) => (n >= o.desde ? n + o.suma : n);
/** Al revés: el número que lleva en el juego. */
export const objetoDelJuego = (n, ampliado) => (ampliado && n >= ampliado.objetos.desde + ampliado.objetos.suma ? n - ampliado.objetos.suma : n);
/** Lee un Pokémon. conEquipo = lleva detrás nivel y PS (equipo o combate). */
export function leerPokemon(b, o, gen, conEquipo, claro = false, ampliado = null) {
  const c = descifrar(b, o, claro, gen);
  if (!c) return null;
  const v = new DataView(c.buffer);
  const especie = v.getUint16(8, true);
  if (!esEspecie(especie, gen, ampliado)) return null;
  const pid = v.getUint32(0, true), id = v.getUint32(0x0C, true);
  const exp = v.getUint32(0x10, true), idioma = c[0x17];
  if (exp > 1640000 || idioma > 8) return null;
  const mov = v.getUint16(0x28, true);
  if (mov < 1 || mov > (ampliado?.ataques ?? 700)) return null;
  const iv = v.getUint32(0x38, true);
  let lugar = v.getUint16(0x80, true), huevoLugar = v.getUint16(0x7E, true);
  if (gen === 3) { lugar = v.getUint16(0x46, true); huevoLugar = c[0x84] & 0x7F ? 0 : lugar; }   // los que salen de un huevo tienen 0 como nivel de captura
  else if (gen === 4) {
    lugar = v.getUint16(0x46, true) || lugar;
    huevoLugar = v.getUint16(0x44, true) || huevoLugar;
  }
  const p = {
    clave: hex8(pid) + '-' + hex8(id),
    especie, pid, id, tid: id & 0xFFFF, sid: id >>> 16,
    objeto: ampliado ? objetoAmpliado(v.getUint16(0x0A, true), ampliado) : v.getUint16(0x0A, true),
    exp, ivs: iv & 0x3FFFFFFF, evs: c[0x18] + c[0x19] + c[0x1A] + c[0x1B] + c[0x1C] + c[0x1D], ev: [...c.slice(0x18, 0x1E)], mote: moteDe(c, gen),
    habilidad: habilidadDe(c, ampliado),
    naturaleza: gen === 5 ? Math.min(c[0x41], 24) : pid % 25,
    esHuevo: !!((iv >>> 30) & 1),
    deHuevo: huevoLugar !== 0,
    lugar, nivelCaptura: c[0x84] & 0x7F, gen,
    variocolor: (((pid >>> 16) ^ (pid & 0xFFFF) ^ (id >>> 16) ^ (id & 0xFFFF)) & 0xFFFF) < 8,
    movs: [0, 1, 2, 3].map(i => v.getUint16(0x28 + i * 2, true)), pps: [...c.slice(0x30, 0x34)],
    nivel: null, ps: null, psMax: null, ...(gen === 3 && { cual: c[0x42] })
  };
  if (conEquipo) {
    const f = gen === 3 ? estado3(b, o) : estadoEquipo(b, o, pid, claro);
    if (!f) return null;
    Object.assign(p, f);
  }
  return p;
}

/** En 3.ª generación va sin cifrar y, después de las marcas de estado, en el mismo orden. */
function estado3(b, o) {
  if (o + 100 > b.length) return null;
  const pal = Array.from({ length: 10 }, (_, i) => b[o + 80 + i * 2] | b[o + 81 + i * 2] << 8), nivel = pal[2] & 0xFF, ps = pal[3], psMax = pal[4];
  return nivel < 1 || nivel > 100 || psMax < 1 || psMax > 999 || ps > psMax ? null : { nivel, ps, psMax, valores: pal.slice(4), envenenado: !!(pal[0] & 0x88) };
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

/** La habilidad de un Pokémon en claro, y ponérsela. */
export const habilidadDe = (c, ampliado) => c[0x15] | (ampliado && esB2A(c) ? c[0x43] << 8 : 0);
export function ponHabilidad(c, h, ampliado) { c[0x15] = h; if (ampliado && (h > 255 || esB2A(c))) c.set(h > 255 ? [h >> 8, 0x42, 0x32, 0x41, 1] : [0, 0, 0, 0, 0], 0x43); }

/** Si es un Pokémon de algún juego. Su número es también su sitio en img/pokemon.webp. */
export const existeEspecie = n => !!(ESPECIES[n] || ESPECIES_BOUNDLESS[n]);
export const nombreEspecie = n => ESPECIES[n] || ESPECIES_BOUNDLESS[n] || `Pokémon n.º ${n}`;
const NUMERO = new Map([...ESPECIES.map((t, n) => [t, n]), ...Object.entries(ESPECIES_BOUNDLESS).map(([n, t]) => [t, +n])].filter(([t]) => t));
/** Su número por su nombre, o undefined. */
export const numeroEspecie = nombre => NUMERO.get(nombre);
export const nombreHabilidad = n => HABILIDADES[n] || HABILIDADES_BOUNDLESS[n] || `Habilidad n.º ${n}`;
export const nombreNaturaleza = n => NATURALEZAS[n] || '—';
/** perfil: el juego, por si alguno llama de otra forma a un lugar. */
export const nombreLugar = (n, gen, perfil) => (n ? (gen === 3 ? LUGARES3 : gen === 5 ? LUGARES5 : LUGARES4)[JUEGOS[perfil]?.lugares?.[n] ?? n] || (gen === 5 && LUGARES_BOUNDLESS[n]) || `Lugar n.º ${n}` : null);
const MO4 = { 426: 'MO07', 427: 'MO08' };   // solo en 4.ª generación; en la lista de nombres vienen vacías
// Los de 3.ª generación que no pasaron a la 4.ª, por su número en el juego (gen3.js)
const OBJETOS3 = Object.fromEntries('121 Carta Naranja|122 Carta Puerto|123 Carta Brillo|124 Carta Imán|125 Carta Madera|126 Carta Ola|127 Carta Imagen|128 Carta Sombra|129 Carta Tropical|130 Carta Sueño|131 Carta Fabulosa|132 Carta Retro|259 Bici Carrera|260 Monedero|261 Buscaobjetos|262 Caña Vieja|263 Caña Buena|264 Supercaña|265 Ticket Barco|266 Pase Concurso|268 Cubo Wailmer|269 Piezas Devon|270 Saco Hollín|271 Llave Sótano|272 Bici Acrobática|273 Tubo Pokécubos|274 Carta|275 Ticket Eón|276 Esfera Roja|277 Esfera Azul|278 Escáner|279 Gafas Aislantes|280 Meteorito|281 Llave Cabina 1|282 Llave Cabina 2|283 Llave Cabina 4|284 Llave Cabina 6|285 Llave Almacén|288 Detector Devon|349 Correo de Oak|350 Poké Flauta|351 Llave Secreta|352 Bono Bici|353 Dientes de Oro|355 Llave Magnética|356 Llave Ascensor|359 Scope Silph|360 Bicicleta|361 Mapa|362 Buscapelea|363 Memorín|364 Tubo MT-MO|365 Saco Bayas|366 Poké Tele|367 Tri-Ticket|368 Iris-Ticket|369 Té|370 Misti-Ticket|371 Ori-Ticket|372 Bote Polvos|373 Rubí|374 Zafiro|375 Signo Magma|376 Mapa Viejo'
  .split('|').map(x => { const [n, ...t] = x.split(' '); return [PROPIOS3 + +n, t.join(' ')]; }));
/** El objeto de número más alto de todos los juegos, para recorrerlos: los que no son de un juego no tienen bolsillo en él. */
export const ULTIMO_OBJETO = 1578;
const AMPLIADOS = Object.fromEntries(Object.entries(OBJETOS_BOUNDLESS).map(([n, t]) => [objetoAmpliado(+n, JUEGOS.bb2.ampliado), t]));
export const nombreObjeto = n => OBJETOS3[n] || MO4[n] || OBJETOS[n] || OBJETOS_BW[n] || AMPLIADOS[n] || `Objeto n.º ${n}`;
/** Su sitio en img/objetos.webp, o null si no tiene dibujo. Los que llevan otro número en la web van detrás de los demás, sin dejar hueco. */
export function casillaObjeto(n) { const { suma, desde } = JUEGOS.bb2.ampliado.objetos; return n > 0 && n < 888 ? n : n >= desde + suma && AMPLIADOS[n] ? n - desde - suma + 888 : null; }
export const esBall = n => (n >= 1 && n <= 16) || (n >= 492 && n <= 500) || n === 576;
