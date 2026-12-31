// El level cap: qué nivel como mucho pueden llevar los Pokémon que combaten. Los niveles de cada entrenador salen de la ROM (rom.js).
import { medallaDe } from './entrenadores.js';

// Los que hay que ganar, en orden y por su número. Van juntos los que se pueden hacer en distinto orden.
// Negro/Blanco acaba con N y Ghechis en vez de con el Campeón, que sale después de la liga. De los tres primeros líderes toca uno, según el inicial,
// y de Iris y Lirio, otro, según la versión: comparten medalla.
export const PASOS = {
  hgss: [[20], [21], [30], [31], [32, 33, 34], [35], [245], [247], [418], [246], [244], [253, 254, 255, 256, 257, 258, 259], [261]],
  bw: [[11, 12, 13], [21], [22], [23], [24], [25], [131], [132, 133], [228, 229, 230, 231], [64, 65, 89, 218, 586, 587, 232]]
};
/** Los entrenadores de los que hace falta saber el nivel. Vacío en los juegos donde no se sabe contra quién se lucha: ahí no hay level cap. */
export const conTope = perfil => (PASOS[perfil] || []).flat();

/** El level cap en un combate: { nivel, de: n.º del entrenador que lo marca }, o null si no hay.
    niveles: { n.º: su Pokémon de más nivel }. punto: cómo estaba la partida al empezar el combate. quienes: contra quién es.
    Contra un líder o miembro del Alto Mando pendiente manda el suyo. En los demás combates, el más alto del paso en que va: también si a ese
    ya le ha ganado y le quedan otros del mismo paso, para que el tope no baje al ganar una medalla. */
export function topeDe(niveles, { perfil, insignias = 0, liga }, quienes = []) {
  if (!niveles) return null;
  // La partida no dice a quién se ha ganado del Alto Mando, solo si se ha pasado la liga
  const ganado = n => { const m = medallaDe(n, perfil); return m === null ? !!liga : !!(insignias >>> m & 1); };
  const paso = (PASOS[perfil] || []).find(ns => !ns.every(ganado)); if (!paso) return null;
  const enLiga = medallaDe(paso[0], perfil) === null;   // con N se lucha también antes, por la historia: ahí es un combate más
  const suyos = quienes.filter(n => conTope(perfil).includes(n) && !ganado(n) && (enLiga || medallaDe(n, perfil) !== null));
  const [de] = (suyos.length ? suyos : paso).filter(n => niveles[n]).sort((a, b) => niveles[b] - niveles[a]);
  return de ? { nivel: niveles[de], de } : null;
}
