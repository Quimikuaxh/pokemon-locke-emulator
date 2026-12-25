// Aspecto de las cartas, común al panel y a la página de jugar. El diseño y las rarezas vienen de «Cartas Stream», de Ignacio Pérez López.
import { h } from './util.js';
import { iconoPokemon, iconoObjeto } from './iconos.js';
import { nombreEspecie, nombreNaturaleza } from './nucleo/pk.js';
import { dibujoPropio } from './dibujos.js';
import { enTexto, LISTAS } from './nucleo/listas.js';

export const RAREZAS = { comun: 'Normal', rara: 'Rara', epica: 'Épica', legendaria: 'Legendaria' };
const o = l => l.join(', ').replace(/, ([^,]*)$/, ' o $1');
const COSA = { cofres: ['un cofre', 'cofres'], tiradas: ['una tirada de ruleta', 'tiradas de ruleta'], intercambios: ['un wondertrade', 'wondertrades'] };
const REPARTO = { elige: ' Para ti o para otro jugador.', ambos: ' Y otro jugador, lo mismo.' };
/** Lo que hace una carta, en una frase. */
export function queDa(e) {
  if (e.tipo === 'objetos') {
    if (!e.objetos.length && !e.dinero) return 'Recibes objetos.';
    const dinero = e.dinero ? `${e.dinero.toLocaleString('es-ES')} ₽` : '', unos = e.modo && e.objetos.length > 6 ? `un objeto entre ${e.objetos.length}` : e.modo && o(enTexto(e.objetos, 'una'));
    return (e.modo ? `${e.modo === 'elige' ? 'Eliges' : 'Recibes al azar'} ${unos}${dinero && `, y ${dinero}`}` : 'Recibes ' + [...enTexto(e.objetos), dinero].filter(Boolean).join(', ')) + '.' + (REPARTO[e.reparto] || '');
  }
  if (e.tipo === 'pokemon') {
    const como = `${e.variocolor ? ' variocolor' : ''} de nivel 1`;
    if (e.azar) return `Recibes un ${e.legendarios === 'solo' ? 'legendario' : 'Pokémon'} al azar${como}.`;
    if (e.sorteo) return e.especies.length > 6 ? `Recibes un Pokémon${como}, al azar entre ${e.especies.length}.` : `Recibes al azar un Pokémon${como}: ${o(e.especies.map(n => nombreEspecie(n)))}.`;
    if (e.especies) return e.especies.length > 6 ? `Eliges un Pokémon${como} entre ${e.especies.length}.` : `Eliges un Pokémon${como}: ${o(e.especies.map(n => nombreEspecie(n)))}.`;
    return `Recibes un ${nombreEspecie(e.especie)}${como}.`;
  }
  if (e.tipo === 'vida') { const n = Math.abs(e.cantidad); return `${e.cantidad < 0 ? 'Pierdes' : 'Recuperas'} ${n === 1 ? 'una vida' : `${n} vidas`}.`; }
  if (e.tipo === 'premios') return `Recibes ${e.n === 1 ? COSA[e.que][0] : `${e.n} ${COSA[e.que][1]}`}${e.cartas ? ` de ${e.cartas} ${e.cartas === 1 ? 'carta' : 'cartas'}` : ''}.`;
  if (e.tipo === 'naturaleza') return e.azar ? 'Uno de tus Pokémon cambia a una naturaleza al azar.' : e.naturaleza === undefined ? 'Le pones a uno de tus Pokémon la naturaleza que quieras.' : `Uno de tus Pokémon pasa a tener naturaleza ${nombreNaturaleza(e.naturaleza)}.`;
  if (e.tipo === 'habilidad') return 'Uno de tus Pokémon cambia a la otra habilidad de su especie.';
  if (e.tipo === 'revivir') return `Revives a uno de tus Pokémon muertos${e.vida ? ' y recuperas la vida' : ''}.`;
  if (e.tipo === 'dar_vida') return 'Das una de tus vidas a otro jugador.';
  if (e.tipo === 'manual') return `Se encarga la administración${e.jugador ? ', con el jugador que elijas' : ''}.`;
  if (e.tipo === 'nada') return 'No te llevas nada.';
  if (e.tipo === 'sorteo') return 'Sale una al azar: ' + e.efectos.map((x, i) => `${i + 1}) ${queDa(x)}`).join(' ');
  return e.tipo === 'ruta' ? e.mismo ? 'Puedes repetir una captura de ruta fallida, con el mismo Pokémon.' : 'Vuelves a poder capturar en una ruta gastada.' : 'Un Pokémon de tu partida pasa a ser variocolor.';
}
// Dibujos propios para lo que no tiene icono del juego
const TRAZOS = {
  vida: '<path d="M12 20S3.5 14.8 3.5 8.9A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.5 2.4C20.5 14.8 12 20 12 20z"/>',
  ruta: '<path d="M5 20c0-5 14-4 14-9 0-3-4-3-6-3"/><path d="M15.5 5 12.5 8l3 3"/><circle cx="5" cy="20" r="1"/>',
  variocolor: '<path d="M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8z"/><path d="M18 15l.9 2.1 2.1.9-2.1.9L18 21l-.9-2.1-2.1-.9 2.1-.9z"/>',
  naturaleza: '<path d="M12 21c0-6 0-9 0-12M12 14c-5 0-8-3-8-8 5 0 8 3 8 8zM12 11c0-4 3-7 8-7 0 5-3 8-8 8"/>',
  habilidad: '<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-40 12 12)"/><path d="M9.5 9 14.5 15"/>',
  revivir: '<path d="M12 21S3.5 15.8 3.5 9.9A4.6 4.6 0 0 1 12 7.5a4.6 4.6 0 0 1 8.5 2.4C20.5 15.8 12 21 12 21z"/><path d="M12 10.5v6M9 13.5h6"/>',
  dar_vida: '<path d="M9 17s-6-3.7-6-8A3.3 3.3 0 0 1 9 7.3 3.3 3.3 0 0 1 15 9c0 4.3-6 8-6 8zM14 19h7M18 16l3 3-3 3"/>',
  sorteo: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r=".8"/><circle cx="15.5" cy="15.5" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="15.5" cy="8.5" r=".8"/><circle cx="8.5" cy="15.5" r=".8"/>',
  premios: '<path d="M4 11h16v9H4zM4 11a4 4 0 0 1 4-6h8a4 4 0 0 1 4 6M10 11v4h4v-4"/>',
  manual: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  pokemon: '<path d="M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3"/><circle cx="12" cy="17.5" r=".6"/><circle cx="12" cy="12" r="9.5"/>',
  objetos: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S9 2.5 7 4.5 12 7 12 7s3-4.5 5-2.5S12 7 12 7z"/>'
};
function dibujo(e) {
  const i = e.tipo === 'pokemon' ? !e.azar && iconoPokemon(e.especies ? e.especies[0] : e.especie) : e.tipo === 'objetos' && e.objetos[0] ? iconoObjeto(e.objetos[0].l ? LISTAS[e.objetos[0].l].icono : e.objetos[0].n) : null;
  if (i) return i;
  const s = h('span', { 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${TRAZOS[e.tipo] || TRAZOS.objetos}</svg>`; return s;
}
/** Con imagen propia (dibujo: su identificador, o imagen: la que se está eligiendo) ocupa todo el hueco. Si no se puede leer, sale el dibujo de lo que da. */
function arte({ efecto, dibujo: id, imagen }) {
  const poner = src => h('img', { class: 'propia', src, alt: '' }), a = h('div', { class: 'arte' }, imagen ? poner(imagen) : !id && dibujo(efecto));
  if (!imagen && id) dibujoPropio(id).then(d => a.replaceChildren(d ? poner(d) : dibujo(efecto)));
  return a;
}
export function hacerCarta({ nombre, texto, color, rareza, efecto, ...suya }) {
  const c = h('div', { class: 'carta ' + rareza }, arte({ efecto, ...suya }),
    h('div', { class: 'txt' }, h('strong', { class: nombre.length > 20 ? 'largo' : '' }, nombre), h('span', { class: 'des' }, texto || queDa(efecto))), rareza !== 'comun' && h('span', { class: 'rar' }, RAREZAS[rareza]));
  c.style.setProperty('--c', color);
  return h('div', { class: 'marco-carta' }, c);
}
/** Cartas recién salidas de un cofre: aparecen boca abajo y se dan la vuelta una a una. */
export const repartir = cartas => h('div', { class: 'reparto' }, cartas.map((c, i) => { const n = h('div', { class: 'naipe' }, h('div', { class: 'giro' }, hacerCarta(c), h('div', { class: 'marco-carta dorso-c', 'aria-hidden': 'true' }, h('div', { class: 'dorso' }, h('i'))))); n.style.setProperty('--i', i); n.style.setProperty('--n', cartas.length); return n; }));
