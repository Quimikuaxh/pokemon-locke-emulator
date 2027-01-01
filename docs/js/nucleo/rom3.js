// Lo que cambia al leer la ROM de un juego de GBA (3.ª generación): sus tablas no van en archivos, sino en direcciones. Ver rom.js.
import { LETRAS3 } from './letras3.js';

const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
export const texto3 = (b, o, n) => { let r = ''; for (let i = 0; i < n && b[o + i] !== 0xFF; i++) r += LETRAS3[b[o + i]] || '\uFFFD'; return r; };

const guardadas = new WeakMap();
/** Dónde está cada tabla. Rojo Fuego/Verde Hoja y Esmeralda llevan en 0x100 una ficha con casi todas, que vale para cualquier idioma. Las de entrenadores y
    ataques por nivel no salen ahí y se buscan por su forma. */
export function tablas3(b) {
  if (guardadas.has(b)) return guardadas.get(b);
  const rom = x => x >= 0x8000000 && x < 0x8000000 + b.length, en = o => { const x = u32(b, o); if (!rom(x)) throw new Error('La ROM no tiene las tablas donde se esperaban.'); return x - 0x8000000; };
  const r = { nombres: en(0x144), especies: en(0x1BC), objetos: en(0x1C8), movs: en(0x1CC), nivel: -1, entrenadores: -1 };
  // Punteros seguidos y casi pegados, y el primer ataque de Bulbasaur a nivel 1
  for (let o = 0; o + 1648 < b.length && r.nivel < 0; o += 4) {
    let n = 0, a = u32(b, o); while (rom(a) && n < 412) { const s = u32(b, o + ++n * 4); if (n < 412 && !(s >= a && s - a < 128)) break; a = s; }
    if (n >= 411 && u16(b, u32(b, o + 4) - 0x8000000) >> 9 === 1) r.nivel = o; else if (n > 8) o += (n - 3) * 4;
  }
  const uno = o => b[o] < 4 && b[o + 4] && b[o + 32] >= 1 && b[o + 32] <= 6 && !b[o + 33] && u32(b, o + 24) <= 1 && rom(u32(b, o + 36));
  for (let o = 0; o + 40 * 700 < b.length && r.entrenadores < 0; o += 4) { let n = 0; while (uno(o + n * 40)) n++; if (n > 700) r.entrenadores = o - 40; else if (n > 1) o += (n - 1) * 40; }
  if (r.nivel < 0 || r.entrenadores < 0) throw new Error('La ROM no tiene las tablas donde se esperaban.');
  guardadas.set(b, r); return r;
}
