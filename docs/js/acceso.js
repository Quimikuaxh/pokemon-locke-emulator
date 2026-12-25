import { sb, entrar, salir } from './api.js';
import { botonGoogle } from './google.js';
import { $, h } from './util.js';
/** Menú de quien ya ha entrado: «Salir» y, si es administrador, el enlace al panel. Sin decirle si lo es, lo pregunta al servidor: solo un administrador puede leer los ajustes. */
export async function menu(admin) {
  const nav = $('.cab nav');
  if (!$('.salir', nav)) nav.append(h('button', { type: 'button', class: 'salir', onclick: async () => { await salir(); location.reload(); } }, 'Salir'));
  admin ??= !!(await sb.from('config').select('id').maybeSingle()).data;
  if (admin && !$('[href="admin.html"]', nav)) $('.salir', nav).before(h('a', { href: 'admin.html', 'aria-current': document.body.dataset.pagina === 'admin' && 'page' }, 'Administración'));
}
/** Panel de entrada con Google, común a jugadores y administradores. Llama a alEntrar cuando sale bien. */
export function entrada({ titulo, texto, alEntrar, aviso }) {
  document.querySelectorAll('.cab .salir, .cab .campana, .cab .notis, .cab [href="admin.html"]').forEach(e => e.remove());
  const err = h('div', { class: 'aviso mal', role: 'alert', hidden: !aviso }, aviso || ''), sitio = h('div', { class: 'google' }), estado = h('p', { class: 'suave', role: 'status' }, 'Cargando la entrada de Google…');
  const falla = e => { estado.textContent = ''; err.textContent = e.message; err.hidden = false; };
  const pintar = () => botonGoogle(sitio, async credencial => {
    err.hidden = true; estado.textContent = 'Entrando…';
    try { await entrar(credencial); await alEntrar(); } catch (e) { falla(e); pintar(); }
  }).then(() => { estado.textContent = ''; }, falla);
  pintar();
  return h('section', { class: 'panel', style: 'max-width:420px;margin:2rem auto' }, h('h2', {}, titulo), h('p', { class: 'suave' }, texto), err, sitio, estado);
}
