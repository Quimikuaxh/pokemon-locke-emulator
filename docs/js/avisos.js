// Ventanitas en una esquina del juego. No quitan el foco: se puede seguir jugando.
import { h } from './util.js';

const DURA = 8000, MAXIMO = 3;

/** Devuelve avisar({ titulo, texto, tipo, dura }). tipo: '' | 'bien' | 'mal'. dura: 0 = hasta que se cierre. */
export function crearAvisos(contenedor, alCerrar = () => {}) {
  const pila = h('div', { class: 'avisos', role: 'status', 'aria-live': 'polite' });
  contenedor.append(pila);
  return function avisar({ titulo, texto = '', tipo = '', dura = DURA }) {
    let reloj = null, queda = dura, desde = 0;
    const quitar = () => { clearTimeout(reloj); caja.remove(); };
    const correr = () => { if (!dura) return; clearTimeout(reloj); desde = Date.now(); reloj = setTimeout(quitar, queda); };
    const parar = () => { if (!dura) return; clearTimeout(reloj); queda = Math.max(1500, queda - (Date.now() - desde)); };
    const caja = h('div', { class: 'ventanita ' + tipo, onpointerenter: parar, onpointerleave: correr, onfocusin: parar, onfocusout: correr },
      h('div', {}, h('strong', {}, titulo), texto && h('p', {}, texto)),
      h('button', { type: 'button', 'aria-label': 'Cerrar el aviso: ' + titulo, onclick: () => { quitar(); alCerrar(); } }, '×'));
    while (pila.children.length >= MAXIMO) pila.firstChild.remove();
    pila.append(caja);
    correr();
    return quitar;
  };
}
