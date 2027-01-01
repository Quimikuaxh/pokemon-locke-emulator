// Genera docs/js/nucleo/lineas.js (líneas evolutivas de las 649 especies) a partir de @pkmn/dex.
// Uso: node herramientas/generar-lineas.mjs CARPETA_CON_node_modules
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { Dex } = createRequire(resolve(process.argv[2], 'x.js'))('@pkmn/dex');
const dex = Dex.forGen(5), lineas = new Map();
for (const e of dex.species.all()) {
  if (e.num < 1 || e.num > 649 || e.forme) continue;
  let base = e; while (base.prevo) base = dex.species.get(base.prevo);
  if (!lineas.has(base.num)) lineas.set(base.num, []);
  lineas.get(base.num).push(e.num);
}
const total = [...lineas.values()].flat().length; if (total !== 649) throw new Error('Salen ' + total + ' especies');
const varias = [...lineas.values()].filter(l => l.length > 1).map(l => l.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
writeFileSync(new URL('../docs/js/nucleo/lineas.js', import.meta.url), `// Archivo generado por herramientas/generar-lineas.mjs. No editar a mano.
import { LINEAS_BOUNDLESS } from './datos-boundless.js';
const LINEAS=${JSON.stringify(varias)};
const DE = new Map(LINEAS.flatMap(l => l.map(n => [n, l[0]])));
/** Un número común a toda la línea evolutiva de una especie. */
export const lineaDe = especie => DE.get(especie) ?? LINEAS_BOUNDLESS[especie] ?? especie;
`);
console.log(varias.length, 'líneas con evolución');
