// Iconos pequeños del registro. Todas las hojas (img/*.webp) tienen 12 columnas de casillas de 40×30.
import { ESPECIES } from './nucleo/datos.js';
import { PUESTO, nombreMedalla } from './nucleo/entrenadores.js';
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
/** Las medallas de un jugador, con su dibujo si se sabe cuáles tiene. Las de Kanto solo salen cuando ya hay alguna. */
export function medallas({ medallas: n, medallas_max: max, insignias }) {
  const cuales = insignias ?? null, cuantas = cuales === null ? max : cuales >> 8 ? 16 : 8;
  return h('span', { class: 'medallas' + (cuales === null ? '' : ' dibujadas'), role: 'img', 'aria-label': `${n} de ${max} medallas` + (cuales ? ': ' + Array.from({ length: 16 }, (_, i) => i).filter(i => cuales >> i & 1).map(nombreMedalla).join(', ') : '') },
    Array.from({ length: cuantas }, (_, i) => { if (cuales === null) return h('i', { class: i < n ? 'si' : '' }); const e = iconoMedalla(i); if (cuales >> i & 1) e.classList.add('si'); return e; }));
}
const RETRATOS = 29;   // los que hay en img/entrenadores.webp, en el orden de la lista; los de después no tienen dibujo
/** Solo los importantes tienen retrato. */
export const iconoEntrenador = nombre => (PUESTO.get(nombre) < RETRATOS ? icono('entrenador-i', PUESTO.get(nombre)) : null);
