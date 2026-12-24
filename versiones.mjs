// Pone en cada página la versión (huella del contenido) de los estilos y scripts que carga.
// Motivo: GitHub Pages deja que el navegador guarde cada archivo 10 minutos por su cuenta. Tras publicar podía mezclar archivos viejos y
// nuevos, y la página se quedaba en «Cargando…». Con la versión en la dirección, una página nueva solo puede cargar archivos nuevos.
// Los módulos se importan entre sí sin versión: el mapa de importación de la página se la añade.
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const DOCS = new URL('./docs/', import.meta.url);
const version = async ruta => createHash('sha256').update(await readFile(new URL(ruta, DOCS))).digest('hex').slice(0, 10);

/** Devuelve { página: html } con las versiones al día. */
export async function paginas() {
  const modulos = (await readdir(new URL('js/', DOCS), { recursive: true })).filter(f => f.endsWith('.js')).map(f => './js/' + f.replaceAll('\\', '/')).sort();
  const mapa = JSON.stringify({ imports: Object.fromEntries(await Promise.all(modulos.map(async m => [m, `${m}?v=${await version(m)}`]))) });
  const r = {};
  for (const p of (await readdir(DOCS)).filter(f => f.endsWith('.html'))) {
    let t = (await readFile(new URL(p, DOCS), 'utf8')).replace(/<script type="importmap">.*?<\/script>\n/s, '');
    for (const [todo, atributo, ruta] of [...t.matchAll(/(src|href)="((?:css|js|vendor)\/[^"?]+)(?:\?v=\w+)?"/g)]) t = t.replace(todo, `${atributo}="${ruta}?v=${await version(ruta)}"`);
    r[p] = t.replace('<script type="module"', `<script type="importmap">${mapa}</script>\n$&`);   // tiene que ir antes del primer módulo
  }
  return r;
}
export async function ponerVersiones() { for (const [p, t] of Object.entries(await paginas())) await writeFile(new URL(p, DOCS), t); }
