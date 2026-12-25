// Aspecto de las cartas, común al panel, a la página de jugar y a la de OBS. El diseño y las rarezas vienen de «Cartas Stream», de Ignacio Pérez López.
import { h } from './util.js';
import { iconoPokemon, iconoObjeto } from './iconos.js';
import { nombreEspecie, nombreObjeto } from './nucleo/pk.js';

export const RAREZAS = { comun: 'Común', rara: 'Rara', epica: 'Épica', legendaria: 'Legendaria' };
/** Lo que hace una carta, en una frase. */
export function queDa(e) {
  if (e.tipo === 'objetos') return 'Recibes ' + [...e.objetos.map(o => nombreObjeto(o.n) + (o.c > 1 ? ` ×${o.c}` : '')), ...(e.dinero ? [`${e.dinero.toLocaleString('es-ES')} ₽`] : [])].join(', ') + '.';
  if (e.tipo === 'pokemon') return `Recibes un ${nombreEspecie(e.especie)}${e.variocolor ? ' variocolor' : ''} de nivel ${e.nivel}.`;
  if (e.tipo === 'vida') return e.cantidad === 1 ? 'Recuperas una vida.' : `Recuperas ${e.cantidad} vidas.`;
  return e.tipo === 'ruta' ? 'Vuelves a poder capturar en una ruta gastada.' : 'Un Pokémon de tu partida pasa a ser variocolor.';
}
// Dibujos propios para lo que no tiene icono del juego
const TRAZOS = {
  vida: '<path d="M12 20S3.5 14.8 3.5 8.9A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.5 2.4C20.5 14.8 12 20 12 20z"/>',
  ruta: '<path d="M5 20c0-5 14-4 14-9 0-3-4-3-6-3"/><path d="M15.5 5 12.5 8l3 3"/><circle cx="5" cy="20" r="1"/>',
  variocolor: '<path d="M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8z"/><path d="M18 15l.9 2.1 2.1.9-2.1.9L18 21l-.9-2.1-2.1-.9 2.1-.9z"/>',
  objetos: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S9 2.5 7 4.5 12 7 12 7s3-4.5 5-2.5S12 7 12 7z"/>'
};
function dibujo(e) {
  const i = e.tipo === 'pokemon' ? iconoPokemon(e.especie) : e.tipo === 'objetos' && e.objetos[0] ? iconoObjeto(e.objetos[0].n) : null;
  if (i) return i;
  const s = h('span', { 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${TRAZOS[e.tipo] || TRAZOS.objetos}</svg>`; return s;
}
export function hacerCarta({ nombre, texto, color, rareza, efecto }) {
  const c = h('div', { class: 'carta ' + rareza }, h('div', { class: 'arte' }, dibujo(efecto)),
    h('div', { class: 'txt' }, h('strong', { class: nombre.length > 20 ? 'largo' : '' }, nombre), h('span', { class: 'des' }, texto || queDa(efecto))), rareza !== 'comun' && h('span', { class: 'rar' }, RAREZAS[rareza]));
  c.style.setProperty('--c', color);
  return h('div', { class: 'marco-carta' }, c);
}
/** Cartas recién salidas de un cofre: aparecen boca abajo y se dan la vuelta una a una. */
export const repartir = cartas => h('div', { class: 'reparto' }, cartas.map((c, i) => { const n = h('div', { class: 'naipe' }, h('div', { class: 'giro' }, hacerCarta(c), h('div', { class: 'marco-carta dorso-c', 'aria-hidden': 'true' }, h('div', { class: 'dorso' }, h('i'))))); n.style.setProperty('--i', i); n.style.setProperty('--n', cartas.length); return n; }));
