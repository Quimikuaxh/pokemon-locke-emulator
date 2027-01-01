// Qué cartas y premios no valen en el juego del locke. Se conservan de un locke a otro, y no salen hasta que un administrador los adapta.
import { bolsilloDe, maximoDe, seEdita } from './premios.js';
import { LISTAS } from './listas.js';
import { ULTIMA, esEspecie, nombreEspecie, nombreObjeto } from './pk.js';
import { PERFILES } from './partida.js';

const MT = new Set(LISTAS.mt.de);
/** Por qué no se puede dar ese objeto, { n, c }, en ese juego, o null. */
export function fallaObjeto(perfil, { n, c = 1 }) {
  if (bolsilloDe(perfil, n) === null) return `${nombreObjeto(n)} no se puede dar en este juego`;
  return c > maximoDe(perfil, n) ? `De ${nombreObjeto(n)} caben ${maximoDe(perfil, n)} como mucho` : null;
}
/** Los números de los Pokémon que existen en ese juego. */
export function especiesDe(perfil) { const { gen = 4, ampliado = null } = PERFILES[perfil] || {}; return Array.from({ length: ampliado?.especies[1] ?? ULTIMA[gen] }, (_, i) => i + 1).filter(n => esEspecie(n, gen, ampliado)); }

const DE_PARTIDA = ['objetos', 'pokemon', 'variocolor', 'naturaleza', 'habilidad', 'revivir'];
/** Por qué hay que adaptar un premio al juego del locke, o null si vale. juego: aquel en el que se guardó por última vez.
    Una MT concreta tiene el mismo número en todos los juegos pero puede enseñar otro ataque: se revisa aunque se pueda dar. */
export function porAdaptar(e, perfil, juego) {
  if (!perfil || !e) return null;   // sin ROM elegida no se sabe, y nadie puede jugar
  if (e.tipo === 'sorteo') { for (const x of e.efectos) { const m = porAdaptar(x, perfil, juego); if (m) return m; } return null; }
  if (!seEdita(perfil) && (DE_PARTIDA.includes(e.tipo) || e.que === 'intercambios')) return 'En este juego solo funcionan los premios de vidas y de rutas';
  const objetos = [...(e.objetos || []).filter(o => !o.l), ...(e.objeto ? [{ n: e.objeto }] : [])];
  for (const o of objetos) { const m = fallaObjeto(perfil, o); if (m) return m; }
  const especies = () => especiesDe(perfil), falta = [e.especie, ...(e.especies || [])].find(n => n && !especies().includes(n)); if (falta) return `${nombreEspecie(falta)} no existe en este juego`;
  const mt = juego !== perfil && objetos.find(o => MT.has(o.n)); return mt ? `${nombreObjeto(mt.n)} puede enseñar otro ataque en este juego` : null;
}
