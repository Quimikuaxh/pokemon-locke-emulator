// Busca en los 4 MB de RAM de la DS todas las estructuras Pokémon válidas y el bloque de la partida.
// No depende de direcciones fijas, así que sirve para cualquier región y para hacks que respeten el formato.
import { leerPokemon, barajado, TAM_CAJA } from './pk.js';
import { PERFILES, leerGeneral, tamEquipo } from './partida.js';

export const TAM_RAM = 0x400000;

// Posición del bloque A y multiplicadores para saltar el generador hasta su primera palabra
const POS_A = [0,0,0,0,0,0,1,1,2,3,2,3,1,1,2,3,2,3,1,1,2,3,2,3];
const MUL = 0x41C64E6D, INC = 0x6073;
const SALTO = [0, 1, 2, 3].map(p => {
  let m = 1, a = 0;
  for (let i = 0; i <= p * 16; i++) { a = (Math.imul(a, MUL) + INC) >>> 0; m = Math.imul(m, MUL) >>> 0; }
  return [m, a];
});

export function escanear(ram, idPerfil) {
  const P = PERFILES[idPerfil], gen = P.gen, max = gen === 5 ? 649 : 493, tam = tamEquipo(gen);
  const w = new Uint16Array(ram.buffer, ram.byteOffset, ram.byteLength >> 1);
  const fin = (ram.length - tam) >> 1;
  const mons = [];
  for (let i = 0; i < fin; i += 2) {
    if (w[i + 2] !== 0) continue;           // marcas: 0 = cifrado en reposo
    const suma = w[i + 3];
    if (suma === 0) continue;
    const pid = (w[i] | w[i + 1] << 16) >>> 0;
    if (pid === 0) continue;
    const p = POS_A[barajado(pid)], s = SALTO[p];
    const x = w[i + 4 + p * 16] ^ (((Math.imul(suma, s[0]) + s[1]) >>> 16));
    if (x < 1 || x > max) continue;
    const m = leerPokemon(ram, i * 2, gen, false);
    if (!m) continue;
    m.dir = i * 2;
    const e = leerPokemon(ram, i * 2, gen, true);
    if (e) { m.nivel = e.nivel; m.ps = e.ps; m.psMax = e.psMax; }
    mons.push(m);
    i += (TAM_CAJA >> 1) - 2;
  }
  // ¿Dónde está el bloque de la partida? Donde haya un equipo cuyo entrenador cuadre.
  let general = null;
  for (const m of mons) {
    if (m.ps === null) continue;
    const base = m.dir - P.equipo;
    if (base < 0) continue;
    const lim = gen === 5 ? P.ranura : P.general;
    if (base + lim > ram.length) continue;
    const n = ram[m.dir - 4];
    if (n < 1 || n > 6) continue;
    const g = leerGeneral(ram, base, idPerfil);
    if (!g.coherente || !g.equipo.some(q => q.tid === g.tid && q.sid === g.sid)) continue;
    if (!general || g.tiempo > general.tiempo) general = g;   // si hay copias, la más reciente
  }
  return { general, mons, rivales: P.rivales && general ? rivales(ram) : [] };
}

/** En Negro/Blanco, números de los entrenadores del combate en curso. El juego reserva para cada uno un bloque de 0x44 bytes con la
    etiqueta «btl_setup.c»; dentro van su número, su clase, sus objetos y dónde está su nombre. Al acabar lo libera y deja de llevar la marca «DU». */
function rivales(ram) {
  const w = new Uint32Array(ram.buffer, ram.byteOffset, ram.byteLength >> 2), r = new Set();
  for (let i = 5; i < w.length - 13; i++) {
    if (w[i] !== 0x5F6C7462 || w[i + 1] !== 0x75746573 || w[i + 2] !== 0x00632E70) continue;
    if ((w[i - 5] & 0xFFFF) !== 0x5544 || w[i - 4] !== 0x44 || w[i + 11] >>> 24 !== 2) continue;
    if (w[i + 6] > 0 && w[i + 6] < 616 && w[i + 7] < 105) r.add(w[i + 6]);
  }
  return [...r].slice(0, 2);
}

/** Lo que se compara de la cabecera del juego: a partir de ahí, el emulador escribe datos suyos en la copia de la RAM. */
export const CABECERA = 0x70;

/** Localiza la RAM de la consola dentro de la memoria del emulador usando la cabecera del juego. */
export function buscarRam(monton, rom) {
  const cab = rom.subarray(0, CABECERA);
  const u = new Uint32Array(monton.buffer, monton.byteOffset, monton.byteLength >> 2);
  const c = new Uint32Array(cab.slice().buffer);
  const rom32 = new Uint32Array(rom.buffer, rom.byteOffset, 0x10000);
  const arm9 = c[8], destino = c[10] - 0x02000000, largo = Math.min(c[11], 0x4000);
  if (arm9 + largo > 0x40000 || destino < 0 || destino + largo > TAM_RAM) return -1;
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
      const a = rom32[(arm9 + k) >> 2];
      if (a === 0) continue;
      total++; if (u[(base + destino + k) >> 2] === a) iguales++;
    }
    if (total && iguales / total > 0.3) candidatos.push([iguales, base]);
  }
  candidatos.sort((a, b) => b[0] - a[0]);
  return candidatos.length ? candidatos[0][1] : -1;
}
