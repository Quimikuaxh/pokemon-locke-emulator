// Genera los datos de un juego de GBA con las tablas de su ROM, que tiene que estar en español y sin modificar: docs/js/nucleo/datos-esm.js con la de
// Esmeralda, que lleva también lo común a la 3.ª generación, y docs/js/nucleo/datos-rfvh.js con la de Rojo Fuego o la de Verde Hoja, que dan lo mismo.
// Uso: node herramientas/generar-datos-gba.mjs ROM.gba
import { readFileSync, writeFileSync } from 'node:fs';
import { ESPECIES } from '../docs/js/nucleo/datos.js';
import { objetoDeJuego } from '../docs/js/nucleo/gen3.js';
import { tablas3, texto3 } from '../docs/js/nucleo/rom3.js';

const b = new Uint8Array(readFileSync(process.argv[2])), v = new DataView(b.buffer), u32 = o => v.getUint32(o, true), P = o => u32(o) - 0x8000000, u16 = o => v.getUint16(o, true);
// grupos: cuántos grupos de mapas hay, y un mapa que solo existe en la tabla buena: [grupo, mapa]. bolsillo: el de la web para cada uno del juego
const RFVH = { id: 'rfvh', grupos: 43, mapa: [3, 65], bolsillo: { 1: 0, 2: 7, 3: 2, 4: 3, 5: 4 } };
const J = { BPES: { id: 'esm', grupos: 34, mapa: [25, 40], bolsillo: { 1: 0, 2: 2, 3: 3, 4: 4, 5: 7 } }, BPRS: RFVH, BPGS: RFVH }[new TextDecoder().decode(b.subarray(0xAC, 0xB0))];
if (!J) throw new Error('No es la ROM española de Esmeralda, Rojo Fuego ni Verde Hoja');
const T = tablas3(b), rom = x => x >= 0x8000000 && x < 0x8000000 + b.length;
/** El primer sitio de la ROM donde se repite un registro al menos `n` veces seguidas. */
function buscar(tam, n, vale, ademas = () => true) {
  for (let o = 0; o + tam * n < b.length; o += 4) { let k = 0; while (o + (k + 1) * tam <= b.length && vale(o + k * tam)) k++; if (k >= n && ademas(o)) return [o, k]; if (k > 1) o += (k - 1) * tam - tam % 4; }
  throw new Error('Falta una tabla');
}
const limpio = s => s.toLowerCase().normalize('NFD').replace(/[^a-z♀♂]/g, '');

// Mapas: por grupos. rutas va con todos seguidos y grupos dice dónde empieza cada uno
const cab = o => rom(u32(o)) && rom(u32(o + 4)) && (!u32(o + 8) || rom(u32(o + 8))) && (!u32(o + 12) || rom(u32(o + 12))) && b[o + 20] <= 213;
const puntero = o => rom(u32(o)) && u32(o) % 4 === 0 && P(o) + 28 < b.length;
const [map] = buscar(4, J.grupos, o => puntero(o) && puntero(P(o)) && cab(P(P(o))), o => cab(P(P(o + J.mapa[0] * 4) + J.mapa[1] * 4)));
const inicios = Array.from({ length: J.grupos }, (_, g) => P(map + g * 4)), rutas = [], grupos = [];
inicios.forEach(ini => { grupos.push(rutas.length); const fin = Math.min(map, ...inicios.filter(x => x > ini)); for (let o = ini; o < fin; o += 4) rutas.push(b[P(o) + 20] + 1); });
const w = o => b[o] < J.grupos && !u16(o + 2) && [4, 8, 12, 16].every(k => !u32(o + k) || rom(u32(o + k))) && [4, 8, 12, 16].some(k => u32(o + k));
const [sal, nSal] = buscar(20, 100, w), salvajes = new Set(); for (let i = 0; i < nSal; i++) if (u32(sal + i * 20 + 4)) salvajes.add(grupos[b[sal + i * 20]] + b[sal + i * 20 + 1]);

// Bolsillo de cada objeto, con los números de la web: los objetos y los bolsillos. Los que se llaman ???????? no existen
const bolsillos = {}; for (let i = 1; i < 377; i++) { const o = T.objetos + i * 44, p = J.bolsillo[b[o + 26]]; if (p !== undefined && u16(o + 14) === i && !texto3(b, o, 14).startsWith('??')) (bolsillos[p] ??= []).push(objetoDeJuego(i)); }
const rangos = l => l.sort((x, y) => x - y).reduce((r, n) => { const u = r.at(-1); if (u && u[1] === n - 1) u[1] = n; else r.push([n, n]); return r; }, []);

const linea = (n, x) => `export const ${n}=${JSON.stringify(x)};\n`, S = J.id.toUpperCase();
let comun = '';
if (J.id === 'esm') {
  // Número interno → nacional, del 277 en adelante; antes coinciden
  const nacional = []; const de = new Map(ESPECIES.map((n, i) => [limpio(n || ''), i]));
  for (let i = 277; i < 412; i++) { const n = de.get(limpio(texto3(b, T.nombres + i * 11, 11))); if (!n || n < 252 || n > 386) throw new Error('Especie sin casar: ' + texto3(b, T.nombres + i * 11, 11)); nacional.push(n); }
  if (new Set(nacional).size !== 135) throw new Error('Especies repetidas');

  // Las dos habilidades de cada especie, por su número nacional
  const habilidades = [[0, 0]]; for (let i = 1; i < 412; i++) if (i < 252 || i > 276) habilidades[i < 252 ? i : nacional[i - 277]] = [b[T.especies + i * 28 + 22], b[T.especies + i * 28 + 23]].map(h => h === 77 ? 76 : h);

  // Lugares. En la web van con uno más que en el juego, donde el 0 es Villa Raíz
  const MINUS = new Set(['a', 'al', 'de', 'del', 'la', 'el', 'los', 'las', 'y']);
  const titulo = s => s.trim().toLowerCase().split(/\s+/).map((p, i) => i && MINUS.has(p) ? p : p.replace(/^\p{L}|(?<=[-.'])\p{L}/gu, l => l.toUpperCase())).join(' ');
  const [lug, nLug] = buscar(8, 200, o => b[o] < 32 && b[o + 1] < 20 && b[o + 2] <= 8 && b[o + 3] <= 8 && rom(u32(o + 4)), o => texto3(b, P(o + 4), 20) === 'VILLA RAÍZ');
  const lugares = [null]; for (let i = 0; i < nLug; i++) lugares.push(titulo(texto3(b, P(lug + i * 8 + 4), 24)) || null);
  lugares[67] = 'Guarida'; // el juego le pone detrás el nombre del equipo rival
  lugares[88] = 'Sala de enlace';   // sin nombre en el juego: los sitios de los combates e intercambios por cable
  lugares[197] = 'Centro Comercial Azulona';   // solo está en Rojo Fuego/Verde Hoja
  lugares[254] = 'Un huevo de regalo'; lugares[255] = 'Un intercambio'; lugares[256] = 'Un encuentro del destino';
  comun = linea('NACIONAL3', nacional) + linea('HABILIDADES3', habilidades) + linea('LUGARES3', lugares);
}
writeFileSync(new URL(`../docs/js/nucleo/datos-${J.id}.js`, import.meta.url), '// Archivo generado por herramientas/generar-datos-gba.mjs. No editar a mano.\n' + comun + linea('BOLSILLOS_' + S, Object.fromEntries(Object.entries(bolsillos).map(([k, l]) => [k, rangos(l)])))
  + linea('GRUPOS_' + S, grupos) + linea('MAPAS_' + S, rutas) + linea('SALVAJES_' + S, [...salvajes].sort((x, y) => x - y)));
console.log(`${rutas.length} mapas, ${salvajes.size} con salvajes`);
