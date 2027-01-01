// Qué ha cambiado un administrador en una partida, en frases. Lo usan el editor, para enseñarlo antes de guardar, y el servidor, para el registro y el aviso al jugador.
import { nombreEspecie, nombreHabilidad, nombreNaturaleza, nombreObjeto } from './pk.js';
import { ATAQUES } from './datos-editor.js';
import { ATAQUES_BOUNDLESS } from './datos-boundless.js';

/** Los ataques de todos los juegos: los que no son de uno no tienen PP en los datos de su ROM. */
export const LISTA_ATAQUES = [...Object.entries(ATAQUES), ...Object.entries(ATAQUES_BOUNDLESS)].map(([n, t]) => ({ n: +n, t })).filter(o => o.n && o.t);
export const nombreAtaque = n => ATAQUES[n] || ATAQUES_BOUNDLESS[n] || `Ataque n.º ${n}`;
const igual = (a, b) => String(a) === String(b), quien = m => (m.huevo ? 'Huevo de ' : '') + nombreEspecie(m.especie) + (m.mote ? ` «${m.mote}»` : '');
const ataques = m => m.ataques.filter(Boolean).map(nombreAtaque).join(', ');

/** Con qué clave ha quedado cada uno que la ha cambiado, [[antes, ahora]…], si la partida viene de un archivo y no se sabe: el mismo sitio, o uno solo con el mismo origen. */
export function emparejar(antes, ahora) {
  const hay = new Set(ahora.map(m => m.clave)), habia = new Set(antes.map(m => m.clave)), nuevos = ahora.filter(m => !habia.has(m.clave)), r = [];
  for (const m of antes.filter(x => !hay.has(x.clave))) {
    const l = nuevos.filter(x => x.id === m.id && x.lugar === m.lugar && x.nivelCaptura === m.nivelCaptura && x.especie === m.especie), x = l.find(y => y.caja === m.caja && y.hueco === m.hueco) || (l.length === 1 ? l[0] : null);
    if (x) { r.push([m.clave, x.clave]); nuevos.splice(nuevos.indexOf(x), 1); }
  }
  return r;
}

/** antes y ahora: fotos de abrirPartida. claves: [[antes, ahora]…] de los que han cambiado de clave. */
export function diferencias(antes, ahora, claves = []) {
  const r = [], de = new Map(claves.map(([a, b]) => [b, a])), previos = new Map(antes.lista.map(m => [m.clave, m])), vistos = new Set();
  for (const m of ahora.lista) {
    const k = previos.has(m.clave) ? m.clave : de.get(m.clave), p = previos.get(k); if (!p) { r.push(`Añadido: ${quien(m)}${m.nivel ? `, nivel ${m.nivel}` : ''}`); continue; }
    vistos.add(k); const c = [], pon = (que, x, y) => { if (!igual(x, y)) c.push(`${que} ${x} → ${y}`); };
    if (p.especie !== m.especie) c.push(`ahora es ${nombreEspecie(m.especie)}`);
    if (p.nivel !== null && m.nivel !== null) pon('nivel', p.nivel, m.nivel); if (p.exp !== m.exp && (p.nivel === m.nivel || p.nivel === null || m.nivel === null)) c.push('experiencia cambiada');
    if (!igual(p.ataques, m.ataques)) c.push('ataques: ' + ataques(m));
    pon('naturaleza', nombreNaturaleza(p.naturaleza), nombreNaturaleza(m.naturaleza)); pon('habilidad', nombreHabilidad(p.habilidad), nombreHabilidad(m.habilidad));
    if (p.objeto !== m.objeto) c.push(m.objeto ? `lleva ${nombreObjeto(m.objeto)}` : `ya no lleva ${nombreObjeto(p.objeto)}`);
    pon('IV', p.ivs.join('/'), m.ivs.join('/')); pon('EV', p.evs.join('/'), m.evs.join('/'));
    if (p.variocolor !== m.variocolor) c.push(m.variocolor ? 'ahora es variocolor' : 'ya no es variocolor');
    if (p.mote !== m.mote) c.push(m.mote ? `mote «${m.mote}»` : 'sin mote');
    if (p.huevo && !m.huevo) c.push('ha salido del huevo');
    if (m.psMax && p.psMax && ((m.ps === m.psMax && p.ps < p.psMax) || (p.estado && !m.estado))) c.push('curado');
    if (c.length) r.push(`${quien(p)}: ${c.join(', ')}`);
  }
  for (const m of antes.lista) if (!vistos.has(m.clave)) r.push(`Quitado: ${quien(m)}${m.nivel ? `, nivel ${m.nivel}` : ''}`);
  const cuenta = l => l.reduce((t, o) => t.set(o.n, (t.get(o.n) || 0) + o.c), new Map()), a = cuenta(antes.bolsa), b = cuenta(ahora.bolsa);
  for (const n of new Set([...a.keys(), ...b.keys()])) if ((a.get(n) || 0) !== (b.get(n) || 0)) r.push(`${nombreObjeto(n)}: ${a.get(n) || 0} → ${b.get(n) || 0}`);
  if (antes.dinero !== ahora.dinero) r.push(`Dinero: ${antes.dinero} → ${ahora.dinero}`);
  return r;
}
