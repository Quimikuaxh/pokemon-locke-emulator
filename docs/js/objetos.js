// Lista de objetos con su cantidad, para los premios y para los objetos iniciales.
import { h } from './util.js';
import { bolsilloDe } from './nucleo/premios.js';
import { nombreObjeto } from './nucleo/pk.js';

/** Los que se pueden dar en ese juego: nombre en minúsculas → número. */
export function objetosDe(perfil) {
  const r = new Map(); if (perfil) for (let n = 1; n <= 638; n++) if (bolsilloDe(perfil, n) !== null && !/n\.º/.test(nombreObjeto(n))) r.set(nombreObjeto(n).toLowerCase(), n);
  return r;
}
export const listaObjetos = objetos => h('datalist', { id: 'lista-objetos' }, [...objetos.values()].map(n => h('option', { value: nombreObjeto(n) })));

/** nodos: las filas y el botón de añadir. lee(firme): [{ n, c }]; con firme, falla si algún nombre no está en la lista. */
export function editorObjetos(objetos, iniciales, { filas: tope = 6, cantidad = 99, alCambiar = () => {} } = {}) {
  const filas = h('div', { class: 'objetos' });
  const poner = (o = { n: 0, c: 1 }) => {
    const q = h('input', { list: 'lista-objetos', placeholder: 'Nombre del objeto', value: o.n ? nombreObjeto(o.n) : '', 'aria-label': 'Objeto', autocomplete: 'off' }), n = h('input', { type: 'number', min: 1, max: cantidad, value: o.c, required: true, 'aria-label': 'Cantidad' });
    const f = h('div', { class: 'fila' }, q, n, h('button', { type: 'button', class: 'chico', 'aria-label': 'Quitar este objeto', onclick: () => { f.remove(); mas.disabled = false; alCambiar(); } }, 'Quitar'));
    f.lee = () => q.value.trim() && { nombre: q.value.trim(), n: objetos.get(q.value.trim().toLowerCase()) || 0, c: +n.value }; filas.append(f); mas.disabled = filas.children.length >= tope;
  };
  const mas = h('button', { type: 'button', class: 'chico', onclick: () => { poner(); filas.lastChild.firstChild.focus(); } }, 'Añadir otro objeto');
  (iniciales?.length ? iniciales : [undefined]).forEach(o => poner(o));
  return { nodos: [filas, mas], lee(firme) {
    const l = [...filas.children].map(f => f.lee()).filter(Boolean), mal = l.find(o => !o.n);
    if (firme && mal) throw new Error(`«${mal.nombre}» no es un objeto que se pueda dar en este juego. Elígelo de la lista.`);
    return l.filter(o => o.n).map(({ n, c }) => ({ n, c }));
  } };
}
