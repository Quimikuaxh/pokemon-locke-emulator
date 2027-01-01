// Entrenadores importantes y medallas de cada juego. Los datos están en su ficha (juegos/). Los números solo valen dentro de su juego.
import { JUEGOS } from './juegos/index.js';

const LISTAS = Object.values(JUEGOS).flatMap(j => j.entrenadores || []).map(([cargo, nombre]) => `${cargo} ${nombre}`);
/** Puesto en la lista por su nombre completo: es también su sitio en img/entrenadores.webp. Quien sale en dos juegos lleva el del primero. */
export const PUESTO = new Map([...new Set(LISTAS)].map((n, i) => [n, i]));
// Las de todos los juegos seguidas: Johto, Kanto, Negro/Blanco y Negro 2/Blanco 2. Es también su sitio en img/medallas.webp
/** El número en la web de la medalla i de un juego. Es también su bit en `insignias`. */
export const numeroMedalla = (m, i) => (i < 8 ? m.primera + i : m.segunda + i - 8);
const MEDALLAS = []; for (const { medallas: m } of Object.values(JUEGOS)) m?.nombres.forEach((n, i) => { MEDALLAS[numeroMedalla(m, i)] = n; });
export const CUANTAS_MEDALLAS = MEDALLAS.length;
export const nombreMedalla = n => (MEDALLAS[n] ? 'Medalla ' + MEDALLAS[n] : null);
const POR_NUMERO = Object.fromEntries(Object.entries(JUEGOS).map(([id, j]) => [id, new Map((j.entrenadores || []).flatMap(([cargo, nombre, ...ns]) => ns.map(n => [n, { cargo, nombre }])))]));
const buscar = (n, perfil) => POR_NUMERO[perfil]?.get(n);
export const importante = (n, perfil) => !!buscar(n, perfil);
export const cargoEntrenador = (n, perfil) => buscar(n, perfil)?.cargo || null;
export const nombreEntrenador = (n, perfil) => { const e = buscar(n, perfil); return e ? `${e.cargo} ${e.nombre}` : `Entrenador n.º ${n}`; };

/** Los que pueden dar premio en cada juego, por su nombre completo. Vacío donde la partida no dice a quién se ha ganado. */
export const premiables = perfil => (JUEGOS[perfil]?.entrenadores || []).map(([cargo, nombre]) => ({ cargo, nombre: `${cargo} ${nombre}` }));
/** Qué bit de `insignias` pone el entrenador al ganarle, o null si no da medalla. */
export function medallaDe(n, perfil) {
  const m = JUEGOS[perfil]?.medallas; if (!m) return null;
  const i = m.comparten[n] ?? m.de.indexOf(n);
  return i < 0 ? null : numeroMedalla(m, i);
}
/** Las medallas que se guardan en la ficha del jugador para dibujarlas en la clasificación, que solo conoce las de Johto y Kanto. En los demás juegos, null: salen como puntos. */
export const insigniasDibujables = a => (a.perfil === 'hgss' ? a.insignias ?? null : null);
/** Números de los importantes a los que se ha ganado según una partida analizada: por su marca de vencido o, si es líder, por su medalla. */
export function ganadosEn(a) {
  const r = new Set(), v = a.vencidos || [], m = JUEGOS[a.perfil]?.medallas;
  for (const n of POR_NUMERO[a.perfil]?.keys() || []) if (v[n >> 3] >> (n & 7) & 1 && !JUEGOS[a.perfil].marcaFalsa?.includes(n)) r.add(n);
  m?.de.forEach((n, i) => { if (n && (a.insignias || 0) >>> numeroMedalla(m, i) & 1) r.add(n); });
  return [...r];
}
