// Busca en los 4 MB de RAM de la DS todas las estructuras Pokémon válidas y el bloque de la partida.
// No depende de direcciones fijas, así que sirve para cualquier región y para hacks que respeten el formato.
import { leerPokemon, barajado, ULTIMA, TAM_CAJA } from './pk.js';
import { PERFILES, esAmpliacion, leerGeneral, tamEquipo } from './partida.js';
import { mirarRam3, TAM_CAJA3 } from './gen3.js';

export const TAM_RAM = 0x400000;

// Posición del bloque A y multiplicadores para saltar el generador hasta su primera palabra
const POS_A = [0,0,0,0,0,0,1,1,2,3,2,3,1,1,2,3,2,3,1,1,2,3,2,3];
const MUL = 0x41C64E6D, INC = 0x6073;
const SALTO = [0, 1, 2, 3].map(p => {
  let m = 1, a = 0;
  for (let i = 0; i <= p * 16; i++) { a = (Math.imul(a, MUL) + INC) >>> 0; m = Math.imul(m, MUL) >>> 0; }
  return [m, a];
});

/** Dónde están las marcas propias de un juego ampliado, o -1. antes: dónde estaban. */
function ampliacionEn(ram, antes = -1) {
  if (esAmpliacion(ram, antes)) return antes;
  for (let o = 0; o < ram.length; o += 2) if (ram[o] === 0x52 && ram[o + 1] === 0x47 && esAmpliacion(ram, o)) return o;
  return -1;
}

/** antes: la última partida leída. Si ahora no se puede leer porque el juego está cifrando un Pokémon del equipo, dice si sigue en su sitio (ocupada).
    conBloque: la partida guardada trae el bloque propio de un juego ampliado. */
export function escanear(ram, idPerfil, antes = null, conBloque = false) {
  if (PERFILES[idPerfil].gen === 3) return escanear3(ram, idPerfil, antes);
  const P = PERFILES[idPerfil], gen = P.gen, A = P.ampliado, max = A ? A.especies[1] : ULTIMA[gen], tam = tamEquipo(gen);
  const w = new Uint16Array(ram.buffer, ram.byteOffset, ram.byteLength >> 1);
  const fin = (ram.length - tam) >> 1;
  const mons = [], claros = [];   // claros: dónde puede haber un primer Pokémon del equipo descifrado
  for (let i = 0; i < fin; i += 2) {
    if (w[i + 2] !== 0) continue;           // marcas: 0 = cifrado en reposo
    const suma = w[i + 3];
    if (suma === 0) continue;
    const pid = (w[i] | w[i + 1] << 16) >>> 0;
    if (pid === 0) continue;
    const p = POS_A[barajado(pid)], s = SALTO[p], claro = w[i + 4 + p * 16];
    if (claro > 0 && claro <= max && w[i - 2] >= 1 && w[i - 2] <= 6) claros.push(i * 2);
    const x = claro ^ (((Math.imul(suma, s[0]) + s[1]) >>> 16));
    if (x < 1 || x > max) continue;
    const m = leerPokemon(ram, i * 2, gen, false, false, A);
    if (!m) continue;
    m.dir = i * 2;
    const e = leerPokemon(ram, i * 2, gen, true, false, A);
    if (e) { m.nivel = e.nivel; m.ps = e.ps; m.psMax = e.psMax; }
    mons.push(m);
    i += (TAM_CAJA >> 1) - 2;
  }
  // ¿Dónde está el bloque de la partida? Donde haya un equipo cuyo entrenador cuadre.
  let general = null; const copias = [], ext = A ? ampliacionEn(ram, antes?.ext) : -1;
  for (const dir of [...mons.filter(m => m.ps !== null).map(m => m.dir), ...claros]) {
    const base = dir - P.equipo;
    if (base < 0) continue;
    const lim = gen === 5 ? P.sumas : P.general;
    if (base + lim > ram.length) continue;
    const n = ram[dir - 4];
    if (n < 1 || n > 6) continue;
    const g = leerGeneral(ram, base, idPerfil, true, ext);
    if (!g.coherente || !g.equipo.some(q => q.tid === g.tid && q.sid === g.sid)) continue;
    g.base = base; if (A) g.ext = ext; copias.push(g);
    if (!general || g.tiempo > general.tiempo) general = g;   // si hay copias, la más reciente
  }
  // Si lo que sale es otra copia (la que el juego deja al continuar), también se mira si la buena sigue en su sitio: en pausa puede quedarse a medio
  // cifrar. En Negro/Blanco el tiempo no avanza hasta guardar, así que empatan; la copia va detrás y el juego la machaca al abrir menús.
  const otra = general && antes && general.base !== antes.base && (general.tiempo < antes.tiempo || (general.tiempo === antes.tiempo && general.base > antes.base));
  const g = antes && (!general || otra) ? leerGeneral(ram, antes.base, idPerfil, true, ext) : null;
  // Al continuar, un juego ampliado pone su bloque unos segundos después que la partida, y hasta entonces faltarían medallas y entrenadores vencidos.
  // Solo se espera si está guardado: no existe hasta que el juego apunta algo en él, ya con la partida empezada
  const espera = !!general && conBloque && ext < 0;
  const ocupada = espera || !!g && g.tid === antes.tid && g.sid === antes.sid && g.numEquipo >= 1 && g.numEquipo <= 6 && Math.abs(g.tiempo - antes.tiempo) < 60;
  const vaciada = !!otra && !ocupada;   // donde estaba la partida ya no está: el juego se ha reiniciado
  if (ocupada) general = null;
  // El juego deja en memoria las dos copias del cartucho, y en la anterior un Pokémon puede seguir a 0 PS después de revivirlo: lo de dentro no cuenta
  const deOtra = m => copias.some(c => c !== general && m.dir >= c.base + P.equipo && m.dir < c.base + P.equipo + 6 * tam);
  return { general, ocupada, vaciada, mons: general ? mons.filter(m => !deOtra(m)) : mons, rivales: P.rivales && general ? RIVALES[P.rivales](ram, P) : [] };
}

// Combates de enlace, del Frente Batalla y parecidos: sus rivales llevan otros números
const SIN_NUMERO = 0x0C3F0902, CON_COMPANERO = 0x40, ID_COMPANERO = 61226;
/** En los juegos de GBA se sabe dónde está cada cosa: no hay que buscar por toda la memoria. */
function escanear3(ram, idPerfil, antes) {
  const nada = ocupada => ({ general: null, ocupada, vaciada: false, mons: [], rivales: [] }), P = PERFILES[idPerfil], m = mirarRam3(ram, P); if (!m || m.resumen) return nada(!!m);
  const { b, combate } = m, { prestado, rival } = P.memoria, tipo = combate?.tipo || 0; if (tipo & prestado) return nada(true);   // alguien enseña a capturar o a combatir con un equipo prestado
  const fantasma = (tipo & 0xA008) === 0x8000;   // en Torre Pokémon, sin el Scope Silph: no se ve cuál es ni se puede capturar
  const g = leerGeneral(b, 0, idPerfil, true); if (!g.tid && !g.sid && !g.tiempo) return nada(false);
  if (!g.coherente) return nada(!!antes && g.tid === antes.tid && g.sid === antes.sid);   // el juego estaba usando un Pokémon del equipo
  g.base = 0;
  // En un combate con compañero, los tres suyos van en los últimos huecos del equipo del jugador
  g.equipo = g.equipo.filter((x, i) => x.id !== ID_COMPANERO && !(tipo & CON_COMPANERO && i > 2)); g.numEquipo = g.equipo.length;
  const mons = g.equipo.map((x, i) => ({ ...x, dir: i }));
  if (combate && !fantasma) for (let i = 0; i < 6; i++) {
    const x = leerPokemon(ram, rival + i * 100, 3, true); if (!x) continue;
    // Aquí el de enfrente lleva ya el lugar donde está. En los demás juegos no, y es lo que lo distingue de uno capturado. En los de entrenador, el número de su dueño es al azar
    if (tipo & 8 && x.tid === g.tid) x.tid ^= 1;
    mons.push({ ...x, lugar: 0, dir: 100 + i });
  }
  for (let i = 0; i < P.nCajas * 30; i++) { const x = leerPokemon(b, P.cajas + i * TAM_CAJA3, 3, false); if (x) mons.push({ ...x, dir: 1000 + i }); }
  return { general: g, ocupada: false, vaciada: false, mons, rivales: tipo & SIN_NUMERO ? [] : (combate?.quienes || []).filter(n => n < P.vencidos[1]) };
}

/** En 5.ª generación, números de los entrenadores del combate en curso. El juego reserva para cada uno un bloque de 0x44 bytes con la
    etiqueta «btl_setup.c»; dentro van su número, su clase, sus objetos y dónde está su nombre. Al acabar lo libera y deja de llevar la marca «DU». */
function rivalesGen5(ram, P) {
  const w = new Uint32Array(ram.buffer, ram.byteOffset, ram.byteLength >> 2), r = new Set();
  for (let i = 5; i < w.length - 13; i++) {
    if (w[i] !== 0x5F6C7462 || w[i + 1] !== 0x75746573 || w[i + 2] !== 0x00632E70) continue;
    if ((w[i - 5] & 0xFFFF) !== 0x5544 || w[i - 4] !== 0x44 || w[i + 11] >>> 24 !== 2) continue;
    if (w[i + 6] > 0 && w[i + 6] < P.vencidos[1] && w[i + 7] < P.clases) r.add(w[i + 6]);
  }
  return [...r].slice(0, 2);
}

/** En 4.ª generación hay un solo bloque por combate (BattleSetup en pokeheartgold, FieldBattleDTO en pokeplatinum): tipo, los cuatro equipos, que van seguidos, el resultado,
    los números de los cuatro combatientes y sus datos. El 0 es el jugador, el 2 su compañero y el 1 y el 3 los rivales.
    salto: lo que ocupa en memoria cada equipo, que es lo que cambia de un juego a otro. */
const rivalesGen4 = salto => (ram, P) => {
  const w = new Uint32Array(ram.buffer, ram.byteOffset, ram.byteLength >> 2), DATOS = 13;
  for (let i = 0; i < w.length - 10 - 4 * DATOS; i++) {
    const a = w[i + 1];
    if (a >>> 24 !== 2 || w[i + 2] - a !== salto || w[i + 3] - a !== 2 * salto || w[i + 4] - a !== 3 * salto) continue;
    const [uno, dos] = [w[i + 7], w[i + 9]], suyos = ram[(i + 10 + DATOS) * 4 + 3];
    if (!(w[i] & 1) || w[i] > 0xFFFF || w[i + 6] || !uno || uno >= P.vencidos[1] || dos >= P.vencidos[1] || suyos < 1 || suyos > 6) continue;
    return [...new Set([uno, dos])].filter(n => n);
  }
  return [];
};
const RIVALES = { gen5: rivalesGen5, hgss: rivalesGen4(0xA1C), pt: rivalesGen4(0x5B0) };

/** Lo que se compara de la cabecera del juego: a partir de ahí, el emulador escribe datos suyos en la copia de la RAM. */
export const CABECERA = 0x70;

/** El principio del programa ARM9, que es lo que distingue la RAM de otras copias de la cabecera. Un hack puede llevarlo al final de la ROM. */
export function programaDe(rom) { const c = new DataView(rom.buffer, rom.byteOffset), o = c.getUint32(0x20, true); return rom.slice(o, o + Math.min(c.getUint32(0x2C, true), 0x4000)); }

/** Localiza la RAM de la consola dentro de la memoria del emulador usando la cabecera del juego. */
export function buscarRam(monton, rom, programa = programaDe(rom)) {
  const cab = rom.subarray(0, CABECERA);
  const u = new Uint32Array(monton.buffer, monton.byteOffset, monton.byteLength >> 2);
  const c = new Uint32Array(cab.slice().buffer);
  const largo = programa.length & ~3, p32 = new Uint32Array(programa.slice(0, largo).buffer), destino = c[10] - 0x02000000;
  if (!largo || destino < 0 || destino + largo > TAM_RAM) return -1;
  const candidatos = [];
  for (let i = 0; i < u.length - 0x60; i++) {
    if (u[i] !== c[0] || u[i + 3] !== c[3]) continue;
    let ok = true;
    for (let k = 1; k < c.length; k++) if (u[i + k] !== c[k]) { ok = false; break; }
    if (!ok) continue;
    const o = i * 4, base = o - 0x3FFE00;
    if (base < 0 || base + TAM_RAM > monton.length) continue;
    // La cabecera aparece también en la ROM y en estructuras del emulador: la RAM buena es la que contiene el programa ARM9
    let iguales = 0, total = 0;
    for (let k = 0; k < largo; k += 4) {
      const a = p32[k >> 2];
      if (a === 0) continue;
      total++; if (u[(base + destino + k) >> 2] === a) iguales++;
    }
    if (total && iguales / total > 0.3) candidatos.push([iguales, base]);
  }
  candidatos.sort((a, b) => b[0] - a[0]);
  return candidatos.length ? candidatos[0][1] : -1;
}
