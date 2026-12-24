// Regenera lo que sale de otras fuentes:  npm install && npm run construir
//   · la función del servidor y su copia para el modo prueba, de servidor/fuente/locke.ts
//   · los hilos de docs/js/generado/, cada uno en un solo archivo
//   · la versión de cada archivo en las páginas (ver versiones.mjs)
import { build } from 'esbuild';
import { ponerVersiones } from './versiones.mjs';
const base = { entryPoints: ['servidor/fuente/locke.ts'], bundle: true, format: 'esm', target: 'es2022', charset: 'utf8' };
await build({ ...base, external: ['npm:*'], outfile: 'servidor/2-funcion-locke.ts', banner: { js: '// @ts-nocheck — archivo generado: pégalo entero en Supabase > Edge Functions > locke' } });
// La misma función para el modo prueba, con el servidor de mentira
await build({ ...base, outfile: 'docs/js/prueba/servidor.js', plugins: [{ name: 'prueba', setup(b) { b.onResolve({ filter: /^npm:@supabase/ }, () => ({ path: './falso.js', external: true })); } }] });
// Los hilos no ven el mapa de versiones de la página, así que van en un solo archivo para no mezclar versiones por dentro
await build({ entryPoints: ['docs/js/nucleo/trabajador.js', 'docs/js/nucleo/hilo-parche.js'], bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', outdir: 'docs/js/generado', banner: { js: '// Archivo generado por construir.mjs. No editar a mano.' } });
await ponerVersiones();
