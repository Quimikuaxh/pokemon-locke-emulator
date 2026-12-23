// Ventanitas en una esquina del juego. No quitan el foco: se puede seguir jugando.
import { h } from './util.js';

const DURA = 8000, MAXIMO = 3;
const BALL = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f4f6f8"/><path d="M1 10a9 9 0 0 1 18 0z" fill="#e5384f"/><path d="M1 10h18" stroke="#12181d" stroke-width="2"/><circle cx="10" cy="10" r="9" fill="none" stroke="#12181d" stroke-width="1.5"/><circle cx="10" cy="10" r="3" fill="#f4f6f8" stroke="#12181d" stroke-width="1.5"/></svg>';

/** Devuelve avisar({ titulo, texto, tipo, dura, ball }). ball: con el icono de una Poké Ball. tipo: '' | 'bien' | 'mal'. dura: 0 = hasta que se cierre. */
export function crearAvisos(contenedor, alCerrar = () => {}) {
  const pila = h('div', { class: 'avisos', role: 'status', 'aria-live': 'polite' });
  contenedor.append(pila);
  return function avisar({ titulo, texto = '', tipo = '', dura = DURA, ball = false }) {
    let reloj = null, queda = dura, desde = 0;
    const quitar = () => { clearTimeout(reloj); caja.remove(); };
    const correr = () => { if (!dura) return; clearTimeout(reloj); desde = Date.now(); reloj = setTimeout(quitar, queda); };
    const parar = () => { if (!dura) return; clearTimeout(reloj); queda = Math.max(1500, queda - (Date.now() - desde)); };
    const icono = ball && h('span', { class: 'icono' }); if (icono) icono.innerHTML = BALL;
    const caja = h('div', { class: 'ventanita ' + tipo, onpointerenter: parar, onpointerleave: correr, onfocusin: parar, onfocusout: correr },
      icono, h('div', {}, h('strong', {}, titulo), texto && h('p', {}, texto)),
      h('button', { type: 'button', 'aria-label': 'Cerrar el aviso: ' + titulo, onclick: () => { quitar(); alCerrar(); } }, '×'));
    while (pila.children.length >= MAXIMO) pila.firstChild.remove();
    pila.append(caja);
    correr();
    return quitar;
  };
}
