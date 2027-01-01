// Escribe en una partida guardada: los premios (objetos, dinero, un Pokémon en una caja, convertir uno en variocolor…) y lo que cambia un administrador en el editor.
// Los premios los escribe el servidor, con el juego cerrado; el editor, el navegador del administrador, y el servidor lo comprueba. Trabaja sobre una copia y recalcula las sumas de control; quien llama vuelve a analizar el resultado.
import { PERFILES, crc16, ubicar, tamCaja as tamHueco, tamEquipo, sumas5 } from './partida.js';
import { cifrarPokemon as cifrarDe, descifrar as descifrarDe, moteDe, mezclarDetras as mezclarDe, hex8, MAX_MOTE, habilidadDe, ponHabilidad, objetoAmpliado, objetoDelJuego, TAM_CAJA as TAM_CLARO, ULTIMA } from './pk.js';
import { juntar3, repartir3 } from './gen3.js';
import { LETRAS3 } from './letras3.js';
import { JUEGOS } from './juegos/index.js';
import { ATAQUES, LETRAS4 } from './datos-editor.js';
import { ATAQUES_BOUNDLESS } from './datos-boundless.js';
import { bloqueDe, conSeccion, secciones, sellar } from './boundless.js';

const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
const p16 = (b, o, v) => { b[o] = v; b[o + 1] = v >> 8; };
const p32 = (b, o, v) => { p16(b, o, v & 0xFFFF); p16(b, o + 2, v >>> 16); };

/** La mochila de cada juego donde se sabe escribir (juegos/index.js). */
const MOCHILA = Object.fromEntries(Object.entries(JUEGOS).filter(([, j]) => j.mochila).map(([id, { mochila: m }]) => [id, { ...m, editor: { ...m.premios, ...m.editor } }]));
/** En qué bolsillo mete el juego un objeto, o undefined. */
const bolsillo = (M, objeto) => Object.keys(M.bolsillos).find(k => M.bolsillos[k].some(([a, z]) => objeto >= a && objeto <= z)), esMo = (M, n) => n >= M.mo[0] && n <= M.mo[1] || n === M.mo[2];
/** Cómo se llama cada bolsillo. */
export const nombresBolsillos = perfil => MOCHILA[perfil]?.nombres || {};
export const MAX_DINERO = 999999;
/** El fallo que se le puede enseñar al jugador: no hay sitio, no existe… */
export class NoSePuede extends Error {}

/** En qué bolsillo va un objeto, o null si no se puede dar (objetos clave, cartas, MO). */
export function bolsilloDe(perfil, objeto) {
  const M = MOCHILA[perfil]; if (!M || esMo(M, objeto)) return null;
  const p = bolsillo(M, objeto); return p !== undefined && M.premios[p] ? +p : null;
}
export const maximoDe = (perfil, objeto) => { const M = MOCHILA[perfil]; return !M ? 999 : bolsilloDe(perfil, objeto) === M.mt ? M.maxMt : M.max; };

/** En qué bolsillo va cualquier objeto, también los clave y las MO, o null si no existe en ese juego. */
export function bolsilloEditable(perfil, objeto) {
  const M = MOCHILA[perfil]; if (!M || M.sinMo.includes(objeto)) return null;   // en 5.ª generación, las MO07 y MO08 no existen
  const p = bolsillo(M, objeto); return p === undefined || !M.editor[p] ? null : +p;
}
export const maximoEditable = (perfil, objeto) => (bolsilloEditable(perfil, objeto) === MOCHILA[perfil].clave || esMo(MOCHILA[perfil], objeto) ? 1 : maximoDe(perfil, objeto));
export const seEdita = perfil => !!MOCHILA[perfil];

/** Los códigos de un mote en ese juego, o null si lleva algo que no se puede escribir. */
function codigosDe(texto, gen) {
  if (gen === 3) { const r = [...texto].map(l => (l === '\uFFFD' ? -1 : LETRAS3.indexOf(l === "'" ? '’' : l))); return r.includes(-1) ? null : r; }
  const g5 = gen === 5;
  const r = [...texto].map(l => { if (l.length > 1) return -1; if (g5) return l.charCodeAt(0) < 32 ? -1 : l.charCodeAt(0); const i = l === '\uFFFD' ? -1 : LETRAS4.indexOf(l === '’' ? "'" : l); return i < 0 ? -1 : 0x121 + i; });
  return r.includes(-1) ? null : r;
}
/** Los IV van en 30 bits, 5 por característica. */
export const seis = n => Array.from({ length: 6 }, (_, i) => n >>> i * 5 & 31), enBits = l => l.reduce((r, v, i) => r | v << i * 5, 0) >>> 0;

/** Experiencia con la que se llega a un nivel, según el tipo de crecimiento del juego. */
export function experiencia(crece, n) {
  if (n <= 1) return 0;
  const c = n ** 3, f = Math.floor;
  switch (crece) {
    case 1: return f(n <= 50 ? c * (100 - n) / 50 : n <= 68 ? c * (150 - n) / 100 : n <= 98 ? c * f((1911 - 10 * n) / 3) / 500 : c * (160 - n) / 100);
    case 2: return f(n <= 15 ? c * (f((n + 1) / 3) + 24) / 50 : n <= 36 ? c * (n + 14) / 50 : c * (f(n / 2) + 32) / 50);
    case 3: return f(6 * c / 5) - 15 * n * n + 100 * n - 140;
    case 4: return f(4 * c / 5);
    case 5: return f(5 * c / 4);
    default: return c;
  }
}

export function nivelDe(crece, exp) { let n = 1; while (n < 100 && experiencia(crece, n + 1) <= exp) n++; return n; }

/** PS, ataque, defensa, velocidad, at. esp. y def. esp. ivs: los 30 bits, en ese mismo orden. evs: igual, uno por característica. */
export function caracteristicas(base, ivs, nivel, nat, evs = []) {
  const sube = nat / 5 | 0, baja = nat % 5;
  return base.map((b, i) => {
    const x = Math.floor((2 * b + (ivs >>> i * 5 & 31) + Math.floor((evs[i] || 0) / 4)) * nivel / 100);
    if (!i) return b === 1 ? 1 : x + nivel + 10;   // Shedinja
    return Math.floor((x + 5) * (sube === baja ? 10 : i - 1 === sube ? 11 : i - 1 === baja ? 9 : 10) / 10);
  });
}

/** Los cuatro primeros ataques que aprende por nivel en esa ROM. Un Pokémon de premio lleva siempre estos, y su primera habilidad (decidido por Jose). */
export function primerosAtaques(datos, especie) {
  const n = datos.especies[especie].n;
  return [...new Set(n.filter((_, i) => i % 2))].slice(0, 4);
}
/** Cuál de las dos habilidades de su especie (0 o 1) no es la que tiene, o null si solo hay una. */
export function otraHabilidad(datos, especie, tiene) {
  const [a, z] = datos.especies[especie]?.h || []; return !a || !z || a === z ? null : a === tiene ? 1 : 0;
}
export const primeraHabilidad = (datos, especie) => datos.especies[especie].h.find(Boolean) || 0;

/** Lo que tiene que cumplir un Pokémon de premio para esa ROM. Devuelve el motivo por el que no vale, o null. */
export function fallaPokemon(datos, m) {
  const e = datos.especies[m.especie];
  if (!e) return 'Ese Pokémon no existe en este juego.';
  if (!(Number.isInteger(m.nivel) && m.nivel >= 1 && m.nivel <= 100)) return 'El nivel va de 1 a 100.';
  if (m.sexo && m.sexo !== sexoDe(e.s, m.sexo === 'h' ? 0 : 255)) return 'Ese Pokémon no puede ser de ese sexo.';
  return null;
}
/** Sexo según el número de personalidad: 'm', 'h' o null si no tiene. */
const sexoDe = (razon, pid) => (razon === 255 ? null : razon === 254 ? 'h' : razon === 0 ? 'm' : (pid & 0xFF) < razon ? 'h' : 'm');
const esVario = (pid, id) => ((pid >>> 16 ^ pid & 0xFFFF ^ id >>> 16 ^ id & 0xFFFF) & 0xFFFF) < 8;

/** Busca un número de personalidad que cumpla lo pedido y sea o no variocolor para ese entrenador. */
function buscarPid(id, vario, vale, azar) {
  for (let i = 0; i < 2e6; i++) {
    const bajo = azar() & 0xFFFF, alto = vario ? (bajo ^ id >>> 16 ^ id & 0xFFFF ^ azar() & 7) & 0xFFFF : azar() & 0xFFFF, pid = (alto << 16 | bajo) >>> 0;
    if (pid && esVario(pid, id) === vario && vale(pid)) return pid;
  }
  throw new Error('No se ha encontrado un número de personalidad');
}
const alAzar = () => crypto.getRandomValues(new Uint32Array(1))[0];

/** Abre una partida para escribir en ella. No cambia la original. anterior: si esta viene de fuera, la que había, para saber qué cajas han cambiado. */
export function abrirPartida(original, perfil, azar = alAzar, anterior = null) {
  const P = PERFILES[perfil], A = P.ampliado, H = MOCHILA[perfil]?.premios;
  if (!H) throw new NoSePuede('En este juego todavía no se pueden dar premios.');
  // En GBA se trabaja sobre el bloque seguido que monta gen3.js, y al cerrar se reparte otra vez en sus secciones
  const g3 = P.gen === 3, g5 = P.gen === 5, junta = g3 && juntar3(original, P), donde = g3 ? { base: 0, cajas: P.cajas, motivo: junta.motivo } : ubicar(original, perfil); if (donde.motivo) throw new NoSePuede('La partida guardada no se puede leer.');
  const b = g3 ? junta.b : original.slice();
  // Un juego ampliado guarda la partida dos veces igual: si la primera está mal vale la otra, que se copia encima
  if (A && donde.base) { b.copyWithin(0, donde.base, donde.base + P.sumas + P.sumasTam + 0x10); donde.cajas -= donde.base; donde.base = 0; }
  const propio = A ? bloqueDe(b, 0, P, true) : -1; if (A && propio < 0) throw new NoSePuede('La partida guardada no se puede leer.');
  const { base, cajas } = donde, t = base + P.ent, TAM_CAJA = tamHueco(P.gen), ID = g3 ? 0x0A : g5 ? 0x14 : 0x10;
  const descifrar = (b, o) => descifrarDe(b, o, false, P.gen), cifrarPokemon = (c, detras, viejo) => cifrarDe(c, detras, viejo, P.gen), mezclarDetras = (d, pid) => (g3 ? d.slice() : mezclarDe(d, pid));
  const oDinero = P.dinero ? base + P.dinero : t + 0x14, mochila = base + P.mochila[0], tamCaja = g5 ? 0x1000 : P.cajaTam;
  const id = u32(b, t + ID), dondeCaja = c => (c > 23 && A ? base + A.cajas[0] + (c - 24) * tamCaja : cajas + c * tamCaja), hueco = i => dondeCaja(i / 30 | 0) + (i % 30) * TAM_CAJA, nHuecos = (P.nCajas || 24) * 30;
  const equipo = i => base + P.equipo + i * tamEquipo(P.gen), cuantos = () => Math.min(6, b[base + P.equipo - 4]);
  // Las MT nuevas de un juego ampliado no van en la mochila: una marca cada una, en su bloque propio
  const marcaMt = n => (A && bolsilloEditable(perfil, n) === MOCHILA[perfil].mt && objetoDelJuego(n, A) >= A.mt ? objetoDelJuego(n, A) - A.mt : -1);
  const tieneMt = k => { const o = secciones(b, propio).TMHM; return o ? b[o + (k >> 3)] >> (k & 7) & 1 : 0; };
  const ponMt = (k, si) => { if (!si && !tieneMt(k)) return; const o = conSeccion(b, propio, 'TMHM', 64) + (k >> 3); b[o] = b[o] & ~(1 << (k & 7)) | si << (k & 7); };
  const antes = !g3 && anterior?.length === original.length && ubicar(anterior, perfil).base === base ? anterior : original;

  function sumas() {
    if (!g5) {
      for (const [o, tam] of [[base, P.general], [cajas - P.cajas, P.almTam]])   // en Platino las cajas pueden estar en la otra copia
        p16(b, o + tam - 2, crc16(b, o, o + tam - P.pie));
      return;
    }
    // Cada bloque lleva su suma detrás y repetida en la tabla de sumas, que tiene la suya
    const pon = (i, o, n) => { const c = crc16(b, base + o, base + o + n); p16(b, base + o + n + 2, c); p16(b, base + P.sumas + i * 2, c); };
    for (let c = 0; c < 24; c++) pon(1 + c, P.cajasDe + c * 0x1000, 0xFF0);
    if (A) for (let c = 0; c < A.cajas[1]; c++) pon(A.cajas[2] + c, A.cajas[0] + c * 0x1000, 0xFF0);
    for (const [i, o, n] of MOCHILA[perfil].sumas) pon(i, o, n);
    p16(b, base + P.sumas + P.sumasTam + 0xE, crc16(b, base + P.sumas, base + P.sumas + P.sumasTam));
  }

  /** Lleva a la otra copia de la partida las cajas cambiadas. Al guardar, HeartGold/SoulSilver escribe en la otra copia solo las cajas que
      ha tocado él, pero suma todas: con la nuestra vieja allí, la partida quedaba corrupta en el primer guardado después del premio.
      Platino escribe las cajas enteras (SaveDataState_InitBlock, pret): no hace falta. */
  function repetirCajas() {
    if (A || !g5 && perfil !== 'hgss') return;
    const salto = g5 ? (base ? -P.ranura : P.ranura) : base ? -0x40000 : 0x40000, finAlm = cajas + salto + P.almTam;
    const sana = g5 ? sumas5(original, base + salto, P) : crc16(original, finAlm - P.almTam, finAlm - P.pie) === u16(original, finAlm - 2);
    let hubo = false;
    for (let c = 0; c < nHuecos / 30; c++) {
      const o = cajas + c * tamCaja, fin = o + 30 * TAM_CAJA; let k = o; while (k < fin && b[k] === antes[k]) k++;
      if (k === fin) continue;
      hubo = true; b.copyWithin(o + salto, o, o + tamCaja);
      if (g5 && sana) p16(b, base + salto + P.sumas + (1 + c) * 2, u16(b, base + P.sumas + (1 + c) * 2));
    }
    if (!hubo || !sana) return;   // sin una segunda copia buena no hay suma que rehacer
    if (g5) { const s = base + salto + P.sumas; p16(b, s + P.sumasTam + 0xE, crc16(b, s, s + P.sumasTam)); }
    else p16(b, finAlm - 2, crc16(b, finAlm - P.almTam, finAlm - P.pie));
  }

  /** Idioma, juego, nombre y sexo del entrenador, para uno nuevo. En GBA la partida no dice el idioma: el de sus Pokémon, y si no el español. */
  function firmar(c) {
    if (g3) { c[0x5F] = P.juego; c[0x17] = Array.from({ length: cuantos() }, (_, i) => descifrar(b, equipo(i))?.[0x17]).find(Boolean) || 7; for (let i = 0; i < 8; i++) p16(c, 0x68 + i * 2, b[t + i]); return b[t + 8] & 1; }
    c[0x17] = b[t + (g5 ? 0x1E : 0x19)]; c[0x5F] = b[t + (g5 ? 0x1F : 0x1C)]; c.set(b.subarray(t + (g5 ? 4 : 0), t + (g5 ? 20 : 16)), 0x68); return b[t + (g5 ? 0x21 : 0x18)] & 1;
  }
  /** Los 136 bytes de uno nuevo de este entrenador. m: ver `pokemon`. */
  function crear(datos, m, lugar, dia) {
    const falla = fallaPokemon(datos, m); if (falla) throw new NoSePuede(falla);
    const e = datos.especies[m.especie], nat = m.naturaleza ?? azar() % 25;
    // En 4.ª generación naturaleza y habilidad salen del número de personalidad; en 5.ª la naturaleza va aparte y la habilidad es otro bit
    const pid = buscarPid(id, !!m.variocolor, p => (!m.sexo || sexoDe(e.s, p) === m.sexo) && (g5 || p % 25 === nat) && (g5 ? p >>> 16 & 1 : p & 1) === (e.h[0] ? 0 : 1), azar);
    const c = new Uint8Array(TAM_CLARO), ataques = primerosAtaques(datos, m.especie), sexo = sexoDe(e.s, pid);
    p32(c, 0, pid); p16(c, 8, m.especie); p16(c, 0x0A, objetoDelJuego(m.objeto || 0, A)); p32(c, 0x0C, id); p32(c, 0x10, experiencia(e.c, m.nivel));
    c[0x14] = e.a; ponHabilidad(c, primeraHabilidad(datos, m.especie), A); const sexoSuyo = firmar(c);
    ataques.forEach((a, i) => { p16(c, 0x28 + i * 2, a); c[0x30 + i] = datos.pp[a]; });
    p32(c, 0x38, Array.from({ length: 6 }, (_, i) => m.ivs?.[i] ?? azar() & 31).reduce((r, v, i) => r | v << i * 5, 0) >>> 0);
    c[0x40] = sexo === 'h' ? 2 : sexo === null ? 4 : 0;
    if (g5) c[0x41] = nat;
    // El nombre va como lo escribe la ROM, acabado en 0xFFFF
    for (let i = 0; i < 11; i++) p16(c, 0x48 + i * 2, i < e.q.length && i < 10 ? e.q[i] : 0xFFFF);
    c.set([dia.getUTCFullYear() - 2000, dia.getUTCMonth() + 1, dia.getUTCDate()], 0x7B);
    if (g5) p16(c, 0x80, lugar); else { p16(c, 0x46, lugar); p16(c, 0x80, lugar > 111 ? 3002 : lugar); }   // Diamante y Perla no conocen los lugares nuevos: «Lugar lejano»
    c[0x83] = 4; c[0x84] = m.nivel | sexoSuyo << 7;
    return c;
  }
  /** Dónde está uno del jugador: { o, tam, c en claro }. Lo que lleva detrás solo lo tienen los del equipo. */
  function buscar(clave) {
    const sitios = [...Array.from({ length: cuantos() }, (_, i) => [equipo(i), tamEquipo(P.gen)]), ...Array.from({ length: nHuecos }, (_, i) => [hueco(i), TAM_CAJA])];
    for (const [o, tam] of sitios) {
      if (!u32(b, o) || hex8(u32(b, o)) !== clave.slice(0, 8)) continue;
      const c = descifrar(b, o); if (c && hex8(u32(c, 0x0C)) === clave.slice(9)) return { o, tam, c };
    }
    throw new NoSePuede('Ese Pokémon ya no está en la partida guardada.');
  }
  /** Cambia el color, la naturaleza o la habilidad sin tocar lo demás. Casi todo sale del número de personalidad, así que hay que buscarle otro. */
  function rehacer(datos, clave, { vario, nat, cual }) {
    const { o, tam, c } = buscar(clave), viejo = u32(c, 0), suyo = u32(c, 0x0C), especie = u16(c, 8), s = datos.especies[especie]?.s, bit = p => (g5 ? p >>> 16 & 1 : p & 1);
    if (u32(c, 0x38) >>> 30 & 1) throw new NoSePuede('Los huevos no se pueden cambiar.');
    const letra = p => (p >>> 18 & 0xC0 | p >>> 12 & 0x30 | p >>> 6 & 0xC | p & 3) % 28;   // en 3.ª generación, qué letra es un Unown
    const gusano = p => (p >>> 16) % 10 < 5;   // de esto depende en qué evoluciona Wurmple
    const suNat = nat ?? (g5 ? c[0x41] : viejo % 25), suBit = cual === undefined || cual === 2 ? bit(viejo) : cual, color = vario ?? esVario(viejo, suyo);
    const vale = p => (g5 || p % 25 === suNat) && bit(p) === suBit && sexoDe(s, p) === sexoDe(s, viejo) && (especie !== 265 || gusano(p) === gusano(viejo)) && (!g3 || especie !== 201 || letra(p) === letra(viejo));
    if (color !== esVario(viejo, suyo) || !vale(viejo)) p32(c, 0, buscarPid(suyo, color, vale, azar));
    if (g5) c[0x41] = suNat;
    if (cual !== undefined) { ponHabilidad(c, datos.especies[especie].h[cual], A); if (g5) c[0x42] = c[0x42] & ~1 | (cual === 2 ? 1 : 0); if (g3) c[0x42] = cual; }   // la 2 es la oculta
    let detras = b.slice(o + TAM_CAJA, o + tam);
    if (nat !== undefined && detras.length) {
      const d = mezclarDetras(detras, viejo); caracteristicas(datos.especies[especie].b, u32(c, 0x38), d[4], suNat, c.subarray(0x18, 0x1E)).slice(1).forEach((x, i) => p16(d, 10 + i * 2, x));
      detras = mezclarDetras(d, viejo);
    }
    b.set(cifrarPokemon(c, detras, viejo), o);
    return { clave: claveDe(c), especie, naturaleza: suNat, habilidad: suHabilidad(c, datos) };
  }
  const claveDe = c => hex8(u32(c, 0)) + '-' + hex8(u32(c, 0x0C));

  /** En 3.ª generación el Pokémon solo dice cuál de las dos de su especie es. */
  const suHabilidad = (c, datos) => { const h = g3 && datos?.especies[u16(c, 8)]?.h; return h ? h[c[0x42]] || h[0] : habilidadDe(c, A); };
  const suObjeto = c => (A ? objetoAmpliado(u16(c, 0x0A), A) : u16(c, 0x0A));
  const deEditor = MOCHILA[perfil].editor;
  /** Lo que se puede ver y cambiar de uno, o null si está dañado. El nivel de los de las cajas no va en la partida: sin los datos de la ROM no se sabe. */
  function ficha(o, tam, donde, datos) {
    const c = descifrar(b, o), especie = c && u16(c, 8); if (!especie || especie > (A?.especies[1] ?? ULTIMA[P.gen])) return null;
    const pid = u32(c, 0), e = datos?.especies[especie], d = tam > TAM_CAJA ? mezclarDetras(b.slice(o + TAM_CAJA, o + tam), pid) : null, bits = u32(c, 0x38);
    return { clave: claveDe(c), ...donde, especie, id: u32(c, 0x0C), exp: u32(c, 0x10), nivel: d ? d[4] : e ? nivelDe(e.c, u32(c, 0x10)) : null, mote: moteDe(c, P.gen), naturaleza: g5 ? Math.min(c[0x41], 24) : pid % 25, habilidad: suHabilidad(c, datos),
      objeto: suObjeto(c), ataques: [0, 1, 2, 3].map(i => u16(c, 0x28 + i * 2)), ivs: seis(bits), evs: [...c.subarray(0x18, 0x1E)], sexo: e ? sexoDe(e.s, pid) : null, variocolor: esVario(pid, u32(c, 0x0C)), huevo: !!(bits >>> 30 & 1),
      lugar: (!g5 && u16(c, 0x46)) || u16(c, 0x80), nivelCaptura: c[0x84] & 0x7F, ...(d && { ps: u16(d, 6), psMax: u16(d, 8), estado: u32(d, 0) }) };
  }
  const entre = (v, min, max, que) => { if (!Number.isInteger(v) || v < min || v > max) throw new NoSePuede(`${que}: tiene que ser un número entre ${min} y ${max}.`); };

  return {
    /** llenar: si ya tiene y no caben todos, los que quepan. */
    objeto(n, cantidad, llenar = false) {
      const bol = bolsilloDe(perfil, n); if (bol === null) throw new NoSePuede('Ese objeto no se puede dar.');
      const [ini, cuantos] = H[bol], max = maximoDe(perfil, n), k = marcaMt(n), suyo = objetoDelJuego(n, A); let libre = -1;
      if (k >= 0) { if (tieneMt(k)) { if (llenar) return; throw new NoSePuede('No caben más en la mochila.'); } if (cantidad > max) throw new NoSePuede('No caben tantos en la mochila.'); ponMt(k, 1); return; }
      for (let i = ini; i < ini + cuantos; i++) {
        const o = mochila + i * 4, x = u16(b, o);
        if (x === suyo) { const hay = u16(b, o + 2); if (llenar) cantidad = Math.min(cantidad, max - hay); if (hay + cantidad > max) throw new NoSePuede('No caben más en la mochila.'); p16(b, o + 2, hay + cantidad); return; }
        if (!x && libre < 0) libre = o;
      }
      if (libre < 0) throw new NoSePuede('No queda sitio en ese bolsillo de la mochila.');
      if (cantidad > max) throw new NoSePuede('No caben tantos en la mochila.');
      p16(b, libre, suyo); p16(b, libre + 2, cantidad);
    },

    dinero(n) {
      const hay = u32(b, oDinero); if (hay >= MAX_DINERO) throw new NoSePuede('Ya llevas todo el dinero que cabe.');
      p32(b, oDinero, Math.min(MAX_DINERO, hay + n));
    },

    /** m: { especie, nivel, naturaleza?, sexo?, variocolor?, objeto?, ivs? }. Lo que no se dice sale al azar, como en uno capturado. Ataques y habilidad no se eligen: ver primerosAtaques. sitio: el hueco de las cajas, contando desde 0; sin él, el primero libre. */
    pokemon(datos, m, lugar = 0, dia = new Date(), sitio = null) {
      const ocupado = i => u32(b, hueco(i)) || u16(b, hueco(i) + 6);
      if (sitio === null) { sitio = 0; while (sitio < nHuecos && ocupado(sitio)) sitio++; } else { entre(sitio, 0, nHuecos - 1, 'Hueco'); if (ocupado(sitio)) throw new NoSePuede('Ese hueco ya está ocupado.'); }
      if (sitio === nHuecos) throw new NoSePuede('No queda sitio en las cajas del PC.');
      const c = crear(datos, m, lugar, dia);
      b.set(cifrarPokemon(c), hueco(sitio));
      return { clave: claveDe(c), caja: (sitio / 30 | 0) + 1 };
    },

    /** Cuántos lleva de un objeto en la mochila. */
    tiene(n) {
      const bol = bolsilloDe(perfil, n); if (bol === null) return 0;
      const k = marcaMt(n), suyo = objetoDelJuego(n, A); if (k >= 0) return tieneMt(k);
      for (let i = H[bol][0]; i < H[bol][0] + H[bol][1]; i++) if (u16(b, mochila + i * 4) === suyo) return u16(b, mochila + i * 4 + 2);
      return 0;
    },

    /** Convierte en variocolor uno del jugador. Cambia su número de personalidad, y con él su clave: devuelve la nueva. */
    variocolor(datos, clave) {
      const { c } = buscar(clave); if (esVario(u32(c, 0), u32(c, 0x0C))) throw new NoSePuede('Ese Pokémon ya es variocolor.');
      return rehacer(datos, clave, { vario: true });
    },
    naturaleza: (datos, clave, nat) => rehacer(datos, clave, { nat }),
    /** Le pone la otra habilidad de su especie en esa ROM. */
    habilidad(datos, clave) {
      const { c } = buscar(clave), cual = otraHabilidad(datos, u16(c, 8), suHabilidad(c, datos)); if (cual === null) throw new NoSePuede('Ese Pokémon no tiene otra habilidad.');
      return rehacer(datos, clave, { cual });
    },
    /** Todos los PS y sin problemas de estado. En las cajas no se guarda ninguno de los dos. */
    curar(clave) {
      const { o, tam, c } = buscar(clave); if (tam === TAM_CAJA) return;
      const pid = u32(c, 0), d = mezclarDetras(b.slice(o + TAM_CAJA, o + tam), pid); p32(d, 0, 0); p16(d, 6, u16(d, 8)); b.set(mezclarDetras(d, pid), o + TAM_CAJA);
    },

    /** Quita uno del jugador y pone en su mismo hueco otro nuevo de su nivel, con el objeto que llevaba. */
    cambiar(datos, clave, m, lugar = 0, dia = new Date()) {
      const { o, tam, c: v } = buscar(clave), e = datos.especies[u16(v, 8)];
      if (u32(v, 0x38) >>> 30 & 1) throw new NoSePuede('Los huevos no se pueden cambiar.');
      const nivel = nivelDe(e.c, u32(v, 0x10)), c = crear(datos, { ...m, nivel, objeto: suObjeto(v) }, lugar, dia), pid = u32(c, 0), nat = g5 ? c[0x41] : pid % 25;
      if (tam > TAM_CAJA) {
        // En el equipo van además nivel, PS y características, que el juego no recalcula al cargar
        const d = mezclarDetras(b.slice(o + TAM_CAJA, o + tam), u32(v, 0)), [ps, ...resto] = caracteristicas(datos.especies[m.especie].b, u32(c, 0x38), nivel, nat);
        p32(d, 0, 0); d[4] = nivel; p16(d, 6, ps); p16(d, 8, ps); resto.forEach((x, i) => p16(d, 10 + i * 2, x));
        b.set(mezclarDetras(d, pid), o + TAM_CAJA);
      }
      b.set(cifrarPokemon(c), o);
      return { clave: claveDe(c), nivel, naturaleza: nat, habilidad: suHabilidad(c, datos) };
    },

    /* ── Para el editor de los administradores ── */
    /** Los del equipo y los de las cajas. Lo dañado va en `rotos`, por su sitio. */
    lista(datos = null) {
      const l = [], rotos = [], mira = (o, tam, donde) => { const m = ficha(o, tam, donde, datos); if (m) l.push(m); else rotos.push(donde); };
      for (let i = 0; i < cuantos(); i++) mira(equipo(i), tamEquipo(P.gen), { caja: 0, hueco: i + 1 });
      for (let i = 0; i < nHuecos; i++) if (u32(b, hueco(i)) || u16(b, hueco(i) + 6)) mira(hueco(i), TAM_CAJA, { caja: (i / 30 | 0) + 1, hueco: i % 30 + 1 });
      l.rotos = rotos; return l;
    },
    /** Cambia lo que venga en x: nivel, ataques, naturaleza, cual (qué habilidad de su especie: 0, 1 o 2, la oculta), objeto, ivs, evs, variocolor, mote ('' se lo quita) y curar. Devuelve su clave, que puede ser otra. */
    editar(datos, clave, x) {
      const e = datos.especies[u16(buscar(clave).c, 8)]; if (!e) throw new NoSePuede('Ese Pokémon no existe en este juego.');
      if (u32(buscar(clave).c, 0x38) >>> 30 & 1) throw new NoSePuede('Los huevos no se pueden cambiar.');
      // Se comprueba todo antes de tocar nada
      if (x.nivel !== undefined) entre(x.nivel, 1, 100, 'Nivel');
      if (x.naturaleza !== undefined) entre(x.naturaleza, 0, 24, 'Naturaleza');
      if (x.cual !== undefined && !e.h[x.cual]) throw new NoSePuede('Esa habilidad no es de su especie.');
      if (x.objeto) { const p = bolsilloEditable(perfil, x.objeto); if (p === null || p === MOCHILA[perfil].clave || (P.gen === 4 && p === 5)) throw new NoSePuede('Ese objeto no lo puede llevar un Pokémon.'); }
      if (x.ivs) { if (x.ivs.length !== 6) throw new NoSePuede('Faltan IV.'); x.ivs.forEach(v => entre(v, 0, 31, 'IV')); }
      if (x.evs) { if (x.evs.length !== 6) throw new NoSePuede('Faltan EV.'); x.evs.forEach(v => entre(v, 0, 255, 'EV')); if (x.evs.reduce((s, v) => s + v) > 510) throw new NoSePuede('Los EV no pueden sumar más de 510.'); }
      const ataques = x.ataques?.filter(Boolean);
      if (ataques) {
        if (!ataques.length || ataques.length > 4) throw new NoSePuede('Tiene que saber entre 1 y 4 ataques.'); if (new Set(ataques).size !== ataques.length) throw new NoSePuede('Hay un ataque repetido.');
        const malo = ataques.find(a => !(ATAQUES[a] || A && ATAQUES_BOUNDLESS[a]) || !datos.pp[a]); if (malo !== undefined) throw new NoSePuede(`${ATAQUES[malo] || 'Ese ataque'} no existe en este juego.`);
      }
      const letras = x.mote ? codigosDe(x.mote, P.gen) : null;
      if (x.mote && (!letras || letras.length > MAX_MOTE)) throw new NoSePuede(letras ? `El mote no puede pasar de ${MAX_MOTE} letras.` : 'El mote lleva alguna letra que el juego no puede escribir.');

      if (x.variocolor !== undefined || x.naturaleza !== undefined || x.cual !== undefined) clave = rehacer(datos, clave, { vario: x.variocolor, nat: x.naturaleza, cual: x.cual }).clave;
      const { o, tam, c } = buscar(clave), pid = u32(c, 0);
      if (x.nivel !== undefined && x.nivel !== nivelDe(e.c, u32(c, 0x10))) p32(c, 0x10, experiencia(e.c, x.nivel));
      if (x.objeto !== undefined) p16(c, 0x0A, objetoDelJuego(x.objeto, A));
      if (x.ivs) p32(c, 0x38, (u32(c, 0x38) & 0xC0000000 | enBits(x.ivs)) >>> 0);
      if (x.evs) c.set(x.evs, 0x18);
      if (ataques) {
        const tenia = [0, 1, 2, 3].map(i => [u16(c, 0x28 + i * 2), c[0x30 + i], c[0x34 + i]]);   // los que se quedan conservan sus PP
        for (let i = 0; i < 4; i++) { const a = ataques[i] || 0, v = tenia.find(t => a && t[0] === a) || [a, a ? datos.pp[a] : 0, 0]; p16(c, 0x28 + i * 2, a); c[0x30 + i] = v[1]; c[0x34 + i] = v[2]; }
      }
      if (x.mote !== undefined) {
        const l = letras || e.q; for (let i = 0; i < 11; i++) p16(c, 0x48 + i * 2, i < l.length && i < MAX_MOTE ? l[i] : 0xFFFF);
        p32(c, 0x38, (u32(c, 0x38) & 0x7FFFFFFF | (letras ? 0x80000000 : 0)) >>> 0);
      }
      let detras = null;
      if (tam > TAM_CAJA) {
        // El juego no recalcula las características al cargar. Los PS que le faltaban le siguen faltando
        detras = mezclarDetras(b.slice(o + TAM_CAJA, o + tam), pid); const nivel = nivelDe(e.c, u32(c, 0x10)), ps = u16(detras, 6), falta = u16(detras, 8) - ps;
        const [max, ...resto] = caracteristicas(e.b, u32(c, 0x38), nivel, g5 ? c[0x41] : pid % 25, c.subarray(0x18, 0x1E));
        if (x.nivel !== undefined || x.ivs || x.evs || x.naturaleza !== undefined) { detras[4] = nivel; p16(detras, 8, max); p16(detras, 6, ps ? Math.max(1, max - falta) : 0); resto.forEach((v, i) => p16(detras, 10 + i * 2, v)); }
        if (x.curar) { p32(detras, 0, 0); p16(detras, 6, u16(detras, 8)); }
        detras = mezclarDetras(detras, pid);
      }
      b.set(cifrarPokemon(c, detras, pid), o);
      return claveDe(c);
    },
    /** Lo saca de la partida. En el equipo, los de detrás avanzan. */
    quitar(clave) {
      const { o, tam } = buscar(clave), vacio = cifrarPokemon(new Uint8Array(TAM_CLARO), tam > TAM_CAJA ? new Uint8Array(tam - TAM_CAJA) : null);   // así deja el juego los huecos libres
      if (tam === TAM_CAJA) { b.set(vacio, o); return; }
      const n = cuantos(), quedan = this.lista().filter(m => !m.caja && m.clave !== clave && !m.huevo); if (!quedan.length) throw new NoSePuede('No se puede dejar el equipo sin ningún Pokémon.');
      b.copyWithin(o, o + tam, equipo(n)); b.set(vacio, equipo(n - 1)); b[base + P.equipo - 4] = n - 1;
    },
    /** La mochila entera: [{ n, c, bolsillo }]. */
    bolsa() {
      const r = []; for (const p of Object.keys(deEditor).filter(k => k !== 'bolsillos')) for (let i = deEditor[p][0]; i < deEditor[p][0] + deEditor[p][1]; i++) { const n = u16(b, mochila + i * 4); if (n) r.push({ n: A ? objetoAmpliado(n, A) : n, c: u16(b, mochila + i * 4 + 2), bolsillo: +p }); }
      if (A) for (let k = 0; k <= A.objetos.ultimo - A.mt; k++) if (tieneMt(k)) r.push({ n: objetoAmpliado(A.mt + k, A), c: 1, bolsillo: MOCHILA[perfil].mt });
      return r;
    },
    /** Deja justo esa cantidad de un objeto; con 0, lo quita. */
    ponObjeto(n, c) {
      const bol = bolsilloEditable(perfil, n); if (bol === null) throw new NoSePuede('Ese objeto no existe en este juego.');
      entre(c, 0, maximoEditable(perfil, n), 'Cantidad');
      const k = marcaMt(n), suyo = objetoDelJuego(n, A); if (k >= 0) return ponMt(k, c);
      const [ini, caben] = deEditor[this.bolsa().find(o => o.n === n)?.bolsillo ?? bol], l = Array.from({ length: caben }, (_, i) => [u16(b, mochila + (ini + i) * 4), u16(b, mochila + (ini + i) * 4 + 2)]).filter(x => x[0]), hay = l.find(x => x[0] === suyo);
      if (hay) hay[1] = c; else if (c) { if (l.length === caben) throw new NoSePuede('No queda sitio en ese bolsillo de la mochila.'); l.push([suyo, c]); }
      const queda = l.filter(x => x[1]); for (let i = 0; i < caben; i++) { p16(b, mochila + (ini + i) * 4, queda[i]?.[0] || 0); p16(b, mochila + (ini + i) * 4 + 2, queda[i]?.[1] || 0); }   // sin huecos en medio, como los deja el juego
    },
    /** Para deshacer si algo falla a medias. */
    copia: () => b.slice(), volver(c) { b.set(c); },
    ponDinero(n) { entre(n, 0, MAX_DINERO, 'Dinero'); p32(b, oDinero, n); },
    /** Lo que se compara para saber qué se ha cambiado: ver diferencias.js. */
    foto(datos = null) { return { lista: this.lista(datos), bolsa: this.bolsa(), dinero: u32(b, oDinero) }; },

    cerrar() { if (g3) return repartir3(original, b, junta.secciones, P); sumas(); repetirCajas(); if (A) sellar(b, propio, P); return b; }
  };
}
