// Regenera los dos archivos que salen de servidor/fuente/locke.ts:  npm install && npm run construir
import { build } from 'esbuild';
const base = { entryPoints: ['servidor/fuente/locke.ts'], bundle: true, format: 'esm', target: 'es2022', charset: 'utf8' };
await build({ ...base, external: ['npm:*'], outfile: 'servidor/2-funcion-locke.ts', banner: { js: '// @ts-nocheck — archivo generado: pégalo entero en Supabase > Edge Functions > locke' } });
// La misma función para el modo prueba, con el servidor de mentira
await build({ ...base, outfile: 'docs/js/prueba/servidor.js', plugins: [{ name: 'prueba', setup(b) { b.onResolve({ filter: /^npm:@supabase/ }, () => ({ path: './falso.js', external: true })); } }] });
