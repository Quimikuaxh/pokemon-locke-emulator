import { entrar } from './api.js';
import { h, $ } from './util.js';
/** Formulario de entrada común. Llama a alEntrar cuando sale bien. */
export function formulario({ titulo, texto, usuario, clave, alEntrar, aviso }) {
  const err = h('div', { class: 'aviso mal', role: 'alert', hidden: !aviso }, aviso || '');
  return h('form', { class: 'panel', style: 'max-width:420px;margin:2rem auto', onsubmit: async e => {
    e.preventDefault(); const b = $('button', e.target); b.disabled = true; err.hidden = true;
    try { await entrar(e.target.usuario.value, e.target.clave.value); await alEntrar(); }
    catch (x) { err.textContent = x.message; err.hidden = false; } finally { b.disabled = false; }
  } }, h('h2', {}, titulo), h('p', { class: 'suave' }, texto), err,
    h('div', { style: 'display:grid;gap:1rem;margin-top:1rem' },
      h('label', {}, usuario, h('input', { name: 'usuario', required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: false })),
      h('label', {}, clave, h('input', { name: 'clave', type: 'password', required: true, autocomplete: 'current-password' })),
      h('button', { class: 'principal' }, 'Entrar')));
}
