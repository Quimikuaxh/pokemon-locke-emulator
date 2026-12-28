// Un campo para elegir de una lista escribiendo: con dibujos, sin mirar tildes y con teclado.
import { h } from './util.js';

const plano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let cuenta = 0;

/** opciones: [{ n, t, nota? }]. etiqueta: a la vista; o nombre, solo para lectores de pantalla. icono: dibujo de un número. que: «un objeto», para el aviso.
    alElegir(n) recibe 0 si se deja vacío; si devuelve false, se queda como estaba. alFallar(texto): lo escrito no está en la lista. */
export function buscador({ opciones, valor = 0, etiqueta, nombre, icono, que, hueco = '', alElegir = () => {}, alFallar = () => {} }) {
  const id = 'busca-' + ++cuenta, lista = opciones.map(o => ({ ...o, p: plano(o.t) })), porNumero = new Map(lista.map(o => [o.n, o]));
  let actual = 0, texto = '', vistas = [], marcada = 0;
  const dibujo = h('span', { class: 'dibujo' }), sug = h('ul', { id: id + '-l', role: 'listbox', 'aria-label': 'Sugerencias', hidden: true });
  const campo = h('input', { id, role: 'combobox', autocomplete: 'off', spellcheck: false, placeholder: hueco, 'aria-expanded': 'false', 'aria-controls': id + '-l', 'aria-autocomplete': 'list', ...(nombre && { 'aria-label': nombre }) });

  /** otro: el nombre de uno que no está en la lista (puesto fuera de aquí). */
  function pon(n, otro = '') { actual = n; texto = n ? porNumero.get(n)?.t ?? otro : ''; campo.value = texto; dibujo.replaceChildren(...[n && icono?.(n)].filter(Boolean)); cerrar(); }
  function cerrar() { vistas = []; sug.hidden = true; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant'); }
  function marcar(i) { marcada = i; [...sug.children].forEach((e, k) => e.setAttribute('aria-selected', String(k === i))); campo.setAttribute('aria-activedescendant', `${id}-${i}`); }
  function abrir() {
    const q = plano(campo.value.trim()); if (!q) return cerrar();
    const empieza = lista.filter(o => o.p.startsWith(q)), dentro = lista.filter(o => !o.p.startsWith(q) && o.p.includes(q)); vistas = [...empieza, ...dentro].slice(0, 8); if (!vistas.length) return cerrar();
    sug.replaceChildren(...vistas.map((o, i) => h('li', { id: `${id}-${i}`, role: 'option', onpointerdown: e => e.preventDefault(), onclick: () => elegir(o.n) }, icono?.(o.n), h('span', {}, o.t), o.nota && h('small', {}, o.nota))));
    sug.hidden = false; campo.setAttribute('aria-expanded', 'true'); marcar(0); sug.scrollIntoView({ block: 'nearest' });
  }
  function elegir(n) { const antes = actual, t = texto; pon(n); if (n !== antes && alElegir(n) === false) pon(antes, t); }
  /** Lo escrito, tal cual: vale si es un nombre de la lista. */
  function aceptar() {
    const t = campo.value.trim(); if (t === texto) return cerrar(); if (!t) return elegir(0);
    const o = lista.find(x => x.p === plano(t)); if (o) return elegir(o.n);
    pon(actual, texto); alFallar(`«${t}» no es ${que} de este juego. Elígelo de la lista.`);
  }
  campo.addEventListener('input', abrir); campo.addEventListener('blur', aceptar);
  campo.addEventListener('keydown', e => {
    if (e.key === 'Enter') { if (vistas.length) { e.preventDefault(); elegir(vistas[marcada].n); } else if (campo.value.trim() !== texto) { e.preventDefault(); aceptar(); } }
    else if (vistas.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); marcar((marcada + (e.key === 'ArrowDown' ? 1 : -1) + vistas.length) % vistas.length); }
    else if (e.key === 'Escape' && vistas.length) { e.preventDefault(); cerrar(); }
  });
  pon(valor);
  return { nodo: h('div', { class: 'busca' + (icono ? ' con' : '') }, etiqueta && h('label', { htmlFor: id }, etiqueta), h('div', {}, campo, dibujo, sug)), campo, pon, get n() { return actual; } };
}
