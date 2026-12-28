// Lo que comparten el editor de partidas de los administradores y «Mis Pokémon» de los jugadores.
import { h } from './util.js';
import { iconoPokemon } from './iconos.js';
import { nombreEspecie } from './nucleo/pk.js';

export const CARACT = ['PS', 'Ataque', 'Defensa', 'Velocidad', 'At. esp.', 'Def. esp.'];
/** Lo que sube y baja una naturaleza, para no tener que saberlo. */
export const conEfecto = (t, n) => { const sube = n / 5 | 0, baja = n % 5; return sube === baja ? t : `${t} (+${CARACT[sube + 1]} −${CARACT[baja + 1]})`; };

/** Un Pokémon en la cuadrícula. De un huevo no se dice qué hay dentro si `secreto`. */
export function casilla(m, elegido, alPulsar, secreto = false) {
  const oculto = m.huevo && secreto, n = oculto ? 'Huevo' : m.mote || nombreEspecie(m.especie), dicho = oculto ? n : `${m.huevo ? 'Huevo de ' : ''}${n}${m.mote ? `, ${nombreEspecie(m.especie)}` : ''}${m.nivel ? `, nivel ${m.nivel}` : ''}${m.variocolor ? ', variocolor' : ''}`;
  return h('button', { type: 'button', title: n, 'aria-label': dicho, 'aria-pressed': String(elegido), onclick: () => alPulsar(m) }, !oculto && iconoPokemon(m.especie), h('small', {}, m.huevo ? 'Huevo' : `${m.variocolor ? '★' : ''}${m.nivel ?? ''}`));
}
/** Las flechas y la lista para cambiar de caja. cuantos(c): los que hay en ella. */
export function navCajas(nCajas, alIr) {
  let caja = 1; const cual = h('select', { 'aria-label': 'Caja a la vista', onchange: () => alIr(+cual.value) }), flecha = (d, t, dibujo) => h('button', { type: 'button', 'aria-label': t, onclick: () => alIr((caja - 1 + d + nCajas) % nCajas + 1) }, dibujo);
  return { cual, nodo: h('div', { class: 'nav-caja' }, flecha(-1, 'Caja anterior', '◀'), cual, flecha(1, 'Caja siguiente', '▶')),
    pon(c, cuantos) { caja = c; cual.replaceChildren(...Array.from({ length: nCajas }, (_, i) => h('option', { value: i + 1, selected: i + 1 === c }, `Caja ${i + 1} (${cuantos(i + 1)} de 30)`))); } };
}
