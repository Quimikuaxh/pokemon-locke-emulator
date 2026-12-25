// Página de jugar, con el juego cerrado: cofres por abrir y cartas por usar.
import { llamar } from './api.js';
import { h, plural } from './util.js';
import { hacerCarta, queDa, repartir } from './carta.js';

const COFRE = '<svg viewBox="0 0 48 40" aria-hidden="true"><path fill="#8a5a2b" d="M4 14C4 7 9 3 15 3h18c6 0 11 4 11 11v3H4z"/><path fill="#6e4520" d="M4 19h40v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path fill="#f2c14e" d="M4 16h40v4H4zM10 3h4v34h-4zM34 3h4v34h-4zM20 13h8v11h-8z"/><path fill="#1a1405" d="M23 17h2v4h-2z"/></svg>';

/** nodo: el panel, oculto mientras no haya nada. alFallar: para una sesión caducada; devuelve true si ya se ha ocupado. */
export function panelCofres(alFallar) {
  const cofres = h('div', { class: 'cofres' }), mano = h('div', { class: 'mano' }), estado = h('p', { role: 'status', class: 'suave' });
  const titulo = h('h2', { tabIndex: -1 }, 'Tus cofres y cartas');
  const nodo = h('section', { class: 'panel', hidden: true }, titulo, h('p', { class: 'suave' }, 'Las cartas se usan con el juego cerrado y se aplican a tu última partida guardada.'), estado, cofres, mano);
  const decir = (t, mal) => { estado.className = t ? 'aviso ' + (mal ? 'mal' : 'bien') : 'suave'; estado.textContent = t; };
  const falla = async e => { if (!await alFallar(e)) decir(e.message, true); };

  function pintar({ cofres: c, cartas }) {
    nodo.hidden = !c.length && !cartas.length && !estado.textContent;
    const b = c.length > 0 && h('button', { class: 'cofre', onclick: () => abrirCofre(c[0], b) }); if (b) { b.innerHTML = COFRE; b.append(h('span', {}, 'Abrir un cofre'), h('small', {}, c.length === 1 ? 'Tienes 1' : `Tienes ${c.length}`)); }
    cofres.replaceChildren(...(b ? [b] : [])); cofres.hidden = !b;
    mano.replaceChildren(...cartas.map(x => h('div', { class: 'enmano' }, hacerCarta(x), h('button', { 'aria-label': 'Usar la carta ' + x.nombre, onclick: () => usar(x) }, 'Usar')))); mano.hidden = !cartas.length;
  }
  function ventana(titulo, ...dentro) {
    const d = h('dialog', { class: 'ventana', 'aria-label': titulo }, h('h2', {}, titulo), dentro);
    d.addEventListener('close', () => { d.remove(); if (!nodo.hidden) nodoFoco(); }); document.body.append(d); d.showModal(); return d;
  }
  const nodoFoco = () => titulo.focus({ preventScroll: true });

  async function abrirCofre(cofre, boton) {
    boton.disabled = true; decir('');
    try {
      const r = await llamar('abrir_cofre', { cofre }); pintar(r);
      const d = ventana(`Has conseguido ${plural(r.nuevas.length, 'carta', 'cartas')}`, repartir(r.nuevas), h('button', { class: 'principal', onclick: () => d.close() }, r.nuevas.length === 1 ? 'Guardarla' : 'Guardarlas'));
    } catch (e) { boton.disabled = false; await falla(e); }
  }

  async function usar(x) {
    decir('');
    const pide = ['variocolor', 'ruta'].includes(x.efecto.tipo), err = h('p', { class: 'aviso mal', role: 'alert', hidden: true });
    const sel = pide && h('select', { required: true, disabled: true }, h('option', { value: '' }, 'Cargando…')), si = h('button', { class: 'principal', disabled: pide }, 'Usar la carta'), no = h('button', { type: 'button', onclick: () => d.close() }, 'Ahora no');
    const fallo = async e => { if (await alFallar(e)) return d.close(); err.textContent = e.message; err.hidden = false; };
    const d = ventana(x.nombre, h('form', { onsubmit: async e => {
      e.preventDefault(); si.disabled = no.disabled = true; si.textContent = 'Aplicando…'; err.hidden = true;
      try { const r = await llamar('usar_carta', { carta: x.id, objetivo: sel ? sel.value : null }); decir(r.hecho); pintar(r); d.close(); }
      catch (y) { si.disabled = no.disabled = false; si.textContent = 'Usar la carta'; await fallo(y); }
    } }, h('p', {}, queDa(x.efecto)), x.texto && h('p', { class: 'suave' }, x.texto), sel && h('label', {}, x.efecto.tipo === 'ruta' ? 'Ruta' : 'Pokémon', sel), h('p', { class: 'suave' }, 'Se gasta al usarla y no se puede deshacer.'), err, h('div', { class: 'fila' }, si, no)));
    if (!pide) return;
    try {
      const { opciones } = await llamar('opciones_carta', { carta: x.id });
      if (!opciones.length) throw new Error(x.efecto.tipo === 'ruta' ? 'Todavía no has gastado la captura de ninguna ruta.' : 'No tienes ningún Pokémon vivo que no sea ya variocolor.');
      sel.replaceChildren(h('option', { value: '' }, 'Elige'), ...opciones.map(o => h('option', { value: o.valor }, o.texto))); sel.disabled = si.disabled = false;
    } catch (e) { sel.replaceChildren(h('option', { value: '' }, 'Nada que elegir')); await fallo(e); }
  }
  // Si falla, no se molesta a quien solo quiere jugar
  const cargar = () => llamar('cartas').then(pintar, e => { console.error(e); });
  return { nodo, cargar };
}
