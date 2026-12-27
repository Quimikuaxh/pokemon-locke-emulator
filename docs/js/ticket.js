// Los tickets: el jugador escribe a los administradores y ellos lo marcan como resuelto. No hay respuesta en la web (Jose, 27/12/2026).
import { llamar } from './api.js';
import { h } from './util.js';

const LARGO = 1000;
/** datos: función que da cómo está la partida ahora, o nada si no se está jugando. alFallar: como en panelCofres. alEnviar: después de mandarlo. cancelar: si lleva ese botón, qué hace. */
function formulario({ datos = () => null, alFallar, alEnviar = () => {}, cancelar }) {
  const texto = h('textarea', { name: 'texto', rows: 5, required: true, maxLength: LARGO, placeholder: 'Qué ha pasado, dónde y cuándo…' }), boton = h('button', { class: 'principal' }, 'Enviar'), estado = h('p', { role: 'status', class: 'suave' });
  const decir = (t, mal) => { estado.className = t ? 'aviso ' + (mal ? 'mal' : 'bien') : 'suave'; estado.textContent = t; };
  return h('form', { class: 'ticket', onsubmit: async e => {
    e.preventDefault(); if (boton.disabled) return; boton.disabled = true; decir('');
    try { await llamar('ticket', { texto: texto.value, navegador: navigator.userAgent, juego: datos() }); texto.value = ''; decir('Enviado. Los administradores ya pueden verlo.'); alEnviar(); }
    catch (x) { if (!await alFallar(x)) decir(x.message, true); }
    boton.disabled = false;
  } }, h('p', { class: 'suave' }, 'Con el ticket van tu ruta, medallas, tiempo de juego y navegador. La respuesta te llegará fuera de la web.'),
  h('label', {}, 'Descripción', texto), estado, h('div', { class: 'fila' }, boton, cancelar && h('button', { type: 'button', onclick: cancelar }, 'Cancelar')));
}

/** El de la página de elegir la ROM. */
export const panelTicket = alFallar => h('details', { class: 'panel plegado' }, h('summary', {}, h('h2', {}, 'Abrir un ticket')), h('p', {}, 'Cuenta a los administradores un fallo o una duda.'), formulario({ alFallar }));

/** El que se abre jugando, en una ventana encima. Va dentro de `donde` para que se vea también a pantalla completa. */
export function abrirTicket(donde, { datos, alFallar, alCerrar, alEnviar }) {
  const d = h('dialog', { class: 'ventana', 'aria-label': 'Abrir un ticket' }, h('h2', {}, 'Abrir un ticket'), formulario({ datos, alFallar: async e => { if (!await alFallar(e)) return false; d.close(); return true; }, alEnviar: () => { d.close(); alEnviar(); }, cancelar: () => d.close() }));
  // Lo que se escribe no llega al juego
  for (const t of ['keydown', 'keyup', 'keypress']) d.addEventListener(t, e => e.stopPropagation());
  d.addEventListener('close', () => { d.remove(); alCerrar(); });
  donde.append(d); d.showModal(); d.querySelector('textarea').focus();
}
