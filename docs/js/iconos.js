// Iconos pequeños del registro. Todas las hojas (img/*.webp) tienen 12 columnas de casillas de 40×30.
import { ESPECIES } from './nucleo/datos.js';
import { PUESTO } from './nucleo/entrenadores.js';
import { h } from './util.js';

const NUMERO = new Map(Array.from(ESPECIES, (nombre, n) => [nombre, n]));
const icono = (hoja, n) => h('i', { class: 'icono-i ' + hoja, 'aria-hidden': 'true', style: `background-position:${n % 12 * -40}px ${Math.floor(n / 12) * -30}px` });

/** Por número de especie o, en los sucesos que no lo guardan, por nombre. Sin icono conocido devuelve null. */
export function iconoPokemon(especie, nombre) {
  const n = especie || NUMERO.get(nombre);
  return n > 0 && n <= 649 ? icono('poke-i', n) : null;
}
/** Por su número en 4.ª generación. Los números sin objeto (113-134) son casillas vacías. */
export const iconoObjeto = n => (n > 0 && n <= 536 ? icono('objeto-i', n) : null);
/** 0-7 Johto, 8-15 Kanto. */
export const iconoMedalla = n => (n >= 0 && n < 16 ? icono('medalla-i', n) : null);
/** Solo los importantes tienen retrato. */
export const iconoEntrenador = nombre => (PUESTO.has(nombre) ? icono('entrenador-i', PUESTO.get(nombre)) : null);
