// Genera docs/js/nucleo/datos-premios.js: el bolsillo de cada objeto.
// Uso: node herramientas/generar-premios.mjs HEARTGOLD.nds NEGRO.nds NEGRO2.nds
import { readFileSync, writeFileSync } from 'node:fs';
import { archivos, narc } from '../docs/js/nucleo/rom.js';
const [hg, bw, b2] = process.argv.slice(2).map(f => new Uint8Array(readFileSync(f)));
const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (u16(b, o) | u16(b, o + 2) << 16) >>> 0;
/** El código del juego, descomprimido (va comprimido del final hacia el principio). */
function codigo(b) {
  let c = b.subarray(u32(b, 0x20), u32(b, 0x20) + u32(b, 0x2C));
  if (u32(c, c.length - 12) === 0xDEC00621) c = c.subarray(0, c.length - 12);
  const n = c.length, crece = u32(c, n - 4), enc = u32(c, n - 8) & 0xFFFFFF, cab = c[n - 5];
  if (!crece || crece > 0x400000 || enc > n || cab > 11) return c;   // sin comprimir
  const s = new Uint8Array(n + crece); s.set(c);
  let i = n - cab, p = s.length; const fin = n - enc;
  while (i > fin) {
    const f = s[--i];
    for (let k = 0x80; k && i > fin; k >>= 1) {
      if (f & k) { i -= 2; const w = u16(s, i), d = (w & 0xFFF) + 3; for (let l = (w >> 12) + 3; l; l--) { p--; s[p] = s[p + d]; } }
      else s[--p] = s[--i];
    }
  }
  return s;
}
const rangos = l => l.reduce((r, n) => { const u = r.at(-1); if (u && u[1] === n - 1) u[1] = n; else r.push([n, n]); return r; }, []);
const agrupar = (n, de) => { const g = {}; for (let i = 1; i <= n; i++) { const p = de(i); if (p !== null) (g[p] ??= []).push(i); } return Object.fromEntries(Object.entries(g).map(([k, v]) => [k, rangos(v)])); };
// HeartGold guarda los datos en otro orden: la tabla que dice cuál es cuál empieza por 0, 1, 2… cada 8 bytes
const c = codigo(hg), it4 = narc(archivos(hg).get('a/0/1/7'));
let t = 0; while (!Array.from({ length: 100 }, (_, k) => u16(c, t + k * 8) === k).every(Boolean)) t += 2;
const de5 = b => { const it = narc(archivos(b).get('a/0/2/4')); return JSON.stringify(agrupar(it.length - 1, n => u16(it[n], 8) >> 7 & 15)); };
const cab = '// Archivo generado por herramientas/generar-premios.mjs. No editar a mano.\n';
writeFileSync('docs/js/nucleo/datos-premios.js', `${cab}// Bolsillo de la mochila (el número que usa cada juego): [del objeto, al objeto]
export const BOLSILLOS4=${JSON.stringify(agrupar(536, n => u16(it4[u16(c, t + n * 8)], 8) >> 7 & 15))};
export const BOLSILLOS5=${de5(bw)};
export const BOLSILLOS5B=${de5(b2)};
`);
