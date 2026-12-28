export const $ = (s, r = document) => r.querySelector(s);
/** Crea elementos; el texto siempre se inserta como texto, nunca como HTML. */
export function h(tag, props = {}, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...hijos.flat(9).filter(x => x !== null && x !== undefined && x !== false));
  return e;
}
export const tiempo = s => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
export const duracion = s => s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min`;
export const fecha = f => new Date(f).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
export function hace(f) {
  if (!f) return 'nunca';
  const s = Math.max(0, (Date.now() - new Date(f)) / 1000);
  if (s < 60) return 'hace un momento';
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  return `hace ${Math.floor(s / 86400)} d`;
}
/** Una ventana encima del juego, dentro de `donde`. Lo que se teclea en ella no llega al juego. */
export function sobreElJuego(donde, titulo, alCerrar, ...dentro) {
  const d = h('dialog', { class: 'ventana', 'aria-label': titulo }, h('h2', {}, titulo), dentro);
  for (const t of ['keydown', 'keyup', 'keypress']) d.addEventListener(t, e => e.stopPropagation());
  d.addEventListener('close', () => { d.remove(); alCerrar(); });
  donde.append(d); d.showModal(); return d;
}
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function pie() {
  document.body.append(h('footer', { class: 'pie' },
    h('p', {}, 'Es un proyecto de fans, no oficial y sin ánimo de lucro. Pokémon y sus nombres son marcas de Nintendo, Creatures Inc., GAME FREAK inc. y The Pokémon Company. Este sitio no está afiliado a ninguna de ellas.'),
    h('p', {}, h('a', { href: 'privacidad.html' }, 'Política de privacidad'))));
}
/** Tabla que en pantallas estrechas se convierte en fichas (CSS). Los `role` van escritos porque al cambiar `display` el navegador deja de tratarla como tabla.
    filas: elementos hechos con `fila`, o un <tbody> ya montado. clase: 'fichas' (cada dato con su nombre) o la propia de esa tabla. */
export const tabla = (cab, filas, clase = 'fichas') => h('div', { class: 'desliza' }, h('table', { class: clase, role: 'table' },
  h('thead', { role: 'rowgroup' }, h('tr', { role: 'row' }, cab.map(t => h('th', { scope: 'col', role: 'columnheader' }, t)))),
  Array.isArray(filas) ? h('tbody', { role: 'rowgroup' }, filas) : filas));
/** celdas: contenido de cada columna, o un <td> si necesita clase propia. */
export const fila = (cab, celdas, clase = '') => h('tr', { class: clase, role: 'row' }, celdas.map((c, i) => {
  const td = c instanceof HTMLTableCellElement ? c : h('td', {}, c); td.setAttribute('role', 'cell'); if (cab[i]) td.dataset.t = cab[i]; return td;
}));
/** Pasa unos bytes por un CompressionStream o DecompressionStream. */
export async function flujo(b, tipo) { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(tipo)).arrayBuffer()); }
