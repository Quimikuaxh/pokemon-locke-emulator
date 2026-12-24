// Compara una partida guardada con la anterior y con lo que se ha registrado entre las dos.
// Devuelve avisos para los administradores. No son una prueba: ante la duda, no se avisa.
import { nombreEspecie, nombreObjeto } from './pk.js';

const todos = a => new Map([...a.cajas, ...a.equipo].filter(m => !m.esHuevo).map(m => [m.clave, m]));
const nombres = l => [...new Set(l)].slice(0, 6);

/** Mochila más lo que llevan puesto los Pokémon, también los de las cajas. */
function objetosDe(a) {
  const r = new Map(Object.entries(a.mochila).map(([o, n]) => [+o, n]));
  for (const m of [...a.equipo, ...a.cajas]) if (m.objeto) r.set(m.objeto, (r.get(m.objeto) || 0) + 1);
  return r;
}

/** antes: la partida anterior, o null si es la primera. vistos: { objetos: { número: cantidad }, medallas } registrados desde ella. */
export function comparar(antes, ahora, vistos) {
  const r = {}, hoy = todos(ahora), ayer = antes ? todos(antes) : new Map();

  // Lo que no cambia nunca en un Pokémon, y la experiencia, que nunca baja
  const cambiados = [...hoy.values()].filter(m => { const p = ayer.get(m.clave); return p && (p.ivs !== m.ivs || p.lugar !== m.lugar || p.nivelCaptura !== m.nivelCaptura || m.exp < p.exp); });
  if (cambiados.length) r.pokemon_cambiado = nombres(cambiados.map(m => nombreEspecie(m.especie)));
  const pasados = [...hoy.values()].filter(m => m.evs > 510);
  if (pasados.length) r.pokemon_imposible = nombres(pasados.map(m => nombreEspecie(m.especie)));

  if (antes) {
    const min = Math.max(0, ahora.tiempo - antes.tiempo) / 60;
    const rapidos = ahora.equipo.filter(m => { const p = antes.equipo.find(x => x.clave === m.clave), sube = p ? m.nivel - p.nivel : 0; return sube > 10 && sube > min * 2; });
    if (rapidos.length) r.niveles_rapidos = nombres(rapidos.map(m => nombreEspecie(m.especie)));
  }

  if (ahora.medallas - (antes ? antes.medallas : 0) > vistos.medallas) r.medalla_sin_ver = [];

  if (antes && antes.mochila && ahora.mochila) {
    const tenia = objetosDe(antes), sobran = [];
    for (const [o, n] of objetosDe(ahora)) { const de_mas = n - (tenia.get(o) || 0) - (vistos.objetos[o] || 0); if (de_mas > 0) sobran.push([o, de_mas]); }
    // Un Pokémon nuevo puede traer un objeto puesto, y de eso no queda registro
    const nuevos = [...hoy.keys()].filter(k => !ayer.has(k)).length;
    if (sobran.reduce((t, [, n]) => t + n, 0) > nuevos) r.objetos_sin_ver = sobran.sort((a, b) => b[1] - a[1]).slice(0, 6).map(([o, n]) => nombreObjeto(o) + (n > 1 ? ' ×' + n : ''));
  }
  return r;
}
