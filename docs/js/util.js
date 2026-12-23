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
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function pie() {
  document.body.append(h('footer', { class: 'pie' }, h('strong', {}, 'Ignacio Pérez López'),
    h('p', {}, 'Es un proyecto de fans, no oficial y sin ánimo de lucro. Pokémon y sus nombres son marcas de Nintendo, Creatures Inc., GAME FREAK inc. y The Pokémon Company. Este sitio no está afiliado a ninguna de ellas.')));
}
export function medallas(n, max) {
  return h('span', { class: 'medallas', role: 'img', 'aria-label': `${n} de ${max} medallas` },
    Array.from({ length: max }, (_, i) => h('i', { class: i < n ? 'si' : '' })));
}
