// Iconos pequeños de Pokémon: una sola hoja (img/pokemon.webp), 12 columnas de 40×30 ordenadas por número de Pokédex.
import { ESPECIES } from './nucleo/datos.js';
import { h } from './util.js';

const NUMERO = new Map(Array.from(ESPECIES, (nombre, n) => [nombre, n]));
/** Por número de especie o, en los sucesos que no lo guardan, por nombre. Sin icono conocido devuelve null. */
export function iconoPokemon(especie, nombre) {
  const n = especie || NUMERO.get(nombre);
  return n > 0 && n <= 649 ? h('i', { class: 'poke-i', 'aria-hidden': 'true', style: `background-position:${n % 12 * -40}px ${Math.floor(n / 12) * -30}px` }) : null;
}
