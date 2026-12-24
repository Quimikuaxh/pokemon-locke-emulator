import { entrar } from './api.js';
import { botonGoogle } from './google.js';
import { h } from './util.js';
/** Panel de entrada con Google, común a jugadores y administradores. Llama a alEntrar cuando sale bien. */
export function entrada({ titulo, texto, alEntrar, aviso }) {
  const err = h('div', { class: 'aviso mal', role: 'alert', hidden: !aviso }, aviso || ''), sitio = h('div', { class: 'google' }), estado = h('p', { class: 'suave', role: 'status' }, 'Cargando la entrada de Google…');
  const falla = e => { estado.textContent = ''; err.textContent = e.message; err.hidden = false; };
  const pintar = () => botonGoogle(sitio, async credencial => {
    err.hidden = true; estado.textContent = 'Entrando…';
    try { await entrar(credencial); await alEntrar(); } catch (e) { falla(e); pintar(); }
  }).then(() => { estado.textContent = ''; }, falla);
  pintar();
  return h('section', { class: 'panel', style: 'max-width:420px;margin:2rem auto' }, h('h2', {}, titulo), h('p', { class: 'suave' }, texto), err, sitio, estado);
}
