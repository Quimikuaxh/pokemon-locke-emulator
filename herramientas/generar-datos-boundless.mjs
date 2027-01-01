// Genera docs/js/nucleo/datos-boundless.js a partir de la ROM española de Boundless Black 2 (v1.1.0).
// Uso: node generar-datos-boundless.mjs BOUNDLESS.nds      De la ROM solo salen números de mapa y nombres sueltos; la ROM no se guarda en el repositorio.
import { readFileSync, writeFileSync } from 'node:fs';
import { archivos, banco, narc } from '../docs/js/nucleo/rom.js';
import { lineaDe } from '../docs/js/nucleo/lineas.js';
import { JUEGOS } from '../docs/js/nucleo/juegos/index.js';
import { objetoAmpliado } from '../docs/js/nucleo/pk.js';
import { leerTexto } from './comprobar-juego.mjs';

const ruta = process.argv[2]; if (!ruta) { console.error('Uso: node generar-datos-boundless.mjs BOUNDLESS.nds'); process.exit(2); }
const rom = new Uint8Array(readFileSync(ruta)); if (String.fromCharCode(...rom.subarray(12, 15)) !== 'IMW') { console.error('No es la ROM de Boundless Black 2.'); process.exit(1); }
const F = archivos(rom), lee = f => narc(F.get(f)), u16 = (b, o) => b[o] | b[o + 1] << 8, T = lee('a/0/0/2');
const textos = n => banco(T[n], 5).map(t => leerTexto(t, 5).split('\uffff')[0].trim());
/** { número: nombre } de los que el hack añade a los de Negro 2. */
const nuevos = (n, desde) => Object.fromEntries(textos(n).map((t, i) => [i, t]).filter(([i, t]) => i >= desde && t && !/^[-?()]+$/.test(t)));
const z = lee('a/0/1/2')[0], zonas = Array.from({ length: z.length / 48 }, (_, i) => z.subarray(i * 48, i * 48 + 48)), enc = lee('a/1/2/7');
// Hay más de 256 lugares: su número ocupa 10 bits, y los demás son otra cosa. Con las tablas de salvajes pasa lo mismo, a partir del 13
const mapas = zonas.map(q => u16(q, 0x1A) & 0x3FF), salvajes = zonas.map((q, i) => [i, u16(q, 0x14) & 0x1FFF]).filter(([, n]) => enc[n]?.[0]).map(([i]) => i);
// Líneas evolutivas de las especies nuevas. Las formas (regionales, sobre todo) van detrás de las especies y tienen sus propias evoluciones: su especie dice cuál es la primera y cuántas hay.
// Los bits altos de la especie a la que evoluciona dicen en qué forma
const evoluciones = lee('a/0/1/9'), personal = lee('a/0/1/6'), linea = new Map(), de = n => { while (linea.has(n)) n = linea.get(n); return n; };
for (let n = 1; n <= 1085; n++) {
  if (n > 649 && n < 710) continue;
  const formas = u16(personal[n], 0x1C), suyas = formas ? Array.from({ length: personal[n][0x20] - 1 }, (_, i) => formas + i) : [];
  for (const e of [n, ...suyas].map(i => evoluciones[i]).filter(Boolean)) for (let o = 0; o + 6 <= e.length; o += 6) { const a = de(n), b = de(u16(e, o + 4) & 0x7FF); if (u16(e, o) && b && a !== b) linea.set(Math.max(a, b), Math.min(a, b)); }
}
const lineas = Object.fromEntries(Object.keys(nuevos(90, 710)).map(n => [n, lineaDe(de(+n))]).filter(([n, l]) => +n !== l));
// El bolsillo de cada objeto, con su número en la web. Los que no tienen nombre no se usan
const suyos = nuevos(64, 639), deBolsillo = {}, { objetos } = JUEGOS.bb2.ampliado;
lee('a/0/2/4').forEach((d, n) => { if (!n || d.length < 10 || n > 638 && !suyos[n]) return; const x = objetoAmpliado(n, { objetos }), l = deBolsillo[u16(d, 8) >> 7 & 15] ??= [], u = l.at(-1); if (u?.[1] === x - 1) u[1] = x; else l.push([x, x]); });
const datos = { BOLSILLOS_BOUNDLESS: deBolsillo, LINEAS_BOUNDLESS: lineas, MAPAS_BOUNDLESS: mapas, SALVAJES_BOUNDLESS: salvajes, ESPECIES_BOUNDLESS: nuevos(90, 710), HABILIDADES_BOUNDLESS: nuevos(374, 165), ATAQUES_BOUNDLESS: nuevos(403, 560), OBJETOS_BOUNDLESS: suyos, LUGARES_BOUNDLESS: nuevos(109, 154) };
writeFileSync(new URL('../docs/js/nucleo/datos-boundless.js', import.meta.url), '// Archivo generado por herramientas/generar-datos-boundless.mjs. No editar a mano.\n' + Object.entries(datos).map(([k, v]) => `export const ${k}=${JSON.stringify(v)};\n`).join(''));
console.log(Object.entries(datos).map(([k, v]) => `${k}: ${Object.keys(v).length}`).join('\n'));
