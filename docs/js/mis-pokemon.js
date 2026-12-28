// «Mis Pokémon»: el jugador ve los suyos con sus IV y EV mientras juega. Solo mirar: sale de lo que ya hay en su navegador y no pide nada al servidor.
import { h, sobreElJuego } from './util.js';
import { iconoObjeto, iconoPokemon } from './iconos.js';
import { CARACT, casilla, conEfecto, navCajas } from './ficha-pokemon.js';
import { nombreEspecie, nombreHabilidad, nombreNaturaleza, nombreObjeto } from './nucleo/pk.js';
import { nombreAtaque } from './nucleo/diferencias.js';
import { caracteristicas, nivelDe, seis } from './nucleo/premios.js';

/** De como lo lee pk.js a lo que se pinta. datos: los de la ROM; sin ellos no se saben el nivel ni las características de los de las cajas. */
export function paraVer(m, datos) {
  const e = datos?.especies[m.especie], nivel = m.nivel ?? (e ? nivelDe(e.c, m.exp) : null);
  return { ...m, huevo: m.esHuevo, nivel, ivs: seis(m.ivs), valores: m.valores ?? (e ? caracteristicas(e.b, m.ivs, nivel, m.naturaleza, m.ev) : null) };
}

/** equipo: el de ahora mismo, o null si aún no se ha entrado en la partida. guardada: su última partida leída, o null. */
export function abrirMisPokemon(donde, { equipo, guardada, datos, nCajas, alCerrar }) {
  const suyos = (equipo ?? guardada?.equipo ?? []).map(m => paraVer(m, datos)), enCajas = (guardada?.cajas ?? []).map(m => paraVer(m, datos));
  let elegido = null, caja = enCajas[0]?.caja ?? 1;
  const panel = h('section', { class: 'ficha-pk' }), delEquipo = h('div', { class: 'huecos', role: 'group', 'aria-label': 'Equipo' }), enCaja = h('div', { class: 'huecos', role: 'group', 'aria-label': 'Caja' }), nav = navCajas(nCajas, c => { caja = c; pintar(); });
  const hueco = m => (m ? casilla(m, m === elegido, x => ficha(x), true) : h('span'));
  function pintar() {
    delEquipo.replaceChildren(...Array.from({ length: 6 }, (_, i) => hueco(suyos[i]))); nav.pon(caja, c => enCajas.filter(m => m.caja === c).length);
    enCaja.replaceChildren(...Array.from({ length: 30 }, (_, i) => hueco(enCajas.find(m => m.caja === caja && m.hueco === i + 1))));
  }
  function ficha(m, foco = true) {
    elegido = m; pintar(); const titulo = h('h3', { tabIndex: -1 }, !m ? 'Todavía no tienes Pokémon' : m.huevo ? 'Huevo' : m.mote || nombreEspecie(m.especie));
    if (!m || m.huevo) panel.replaceChildren(titulo, h('p', { class: 'suave' }, m ? 'Sus datos se verán cuando nazca.' : 'Entra en tu partida y vuelve a abrir esta ventana.'));
    else {
      const max = m.valores && Math.max(...m.valores), dato = (t, ...x) => h('div', {}, h('dt', {}, t), h('dd', {}, x)), suma = l => l.reduce((a, b) => a + b);
      panel.replaceChildren(h('div', { class: 'cabeza' }, iconoPokemon(m.especie), titulo, m.nivel && h('span', {}, `Nv. ${m.nivel}`), m.variocolor && h('span', { class: 'oro' }, '★ Variocolor')),
        h('dl', { class: 'pares' }, m.mote && dato('Especie', nombreEspecie(m.especie)), dato('Naturaleza', conEfecto(nombreNaturaleza(m.naturaleza), m.naturaleza)), dato('Habilidad', nombreHabilidad(m.habilidad)), dato('Objeto', m.objeto ? [iconoObjeto(m.objeto), nombreObjeto(m.objeto)] : 'Ninguno'),
          dato('Ataques', m.movs.filter(Boolean).map(nombreAtaque).join(', '))),
        h('table', { class: 'caract' }, h('thead', {}, h('tr', {}, h('td'), h('td'), h('th', { scope: 'col' }, 'Valor'), h('th', { scope: 'col' }, 'IV'), h('th', { scope: 'col' }, 'EV'))),
          h('tbody', {}, CARACT.map((t, i) => { const b = h('i'); b.style.width = (m.valores ? m.valores[i] / max : m.ivs[i] / 31) * 100 + '%'; return h('tr', {}, h('th', { scope: 'row' }, t), h('td', { 'aria-hidden': 'true' }, h('div', { class: 'barra' }, b)), h('td', { class: 'oro' }, m.valores?.[i] ?? '—'), h('td', { class: m.ivs[i] === 31 ? 'oro' : '' }, m.ivs[i]), h('td', {}, m.ev[i])); })),
          h('tfoot', {}, h('tr', {}, h('th', { scope: 'row' }, 'Total'), h('td'), h('td'), h('td', {}, suma(m.ivs)), h('td', {}, `${suma(m.ev)}/510`)))));
    }
    if (foco) titulo.focus();
  }
  ficha(suyos[0] ?? enCajas[0] ?? null, false);
  const cerrar = h('button', { type: 'button', onclick: () => d.close() }, 'Cerrar');
  const d = sobreElJuego(donde, 'Mis Pokémon', alCerrar, h('div', { class: 'partes-pk' }, h('section', {}, h('h3', {}, 'Equipo'), h('p', { class: 'suave' }, equipo ? 'Como está ahora mismo.' : 'Como estaba al guardar.'), delEquipo), panel, h('section', {}, guardada ? [nav.nodo, h('p', { class: 'suave' }, 'Las cajas, como estaban al guardar por última vez.'), enCaja] : h('p', { class: 'suave' }, 'Las cajas se verán cuando guardes en el juego.'))));
  d.classList.add('mis-pokemon'); d.querySelector('h2').after(cerrar); cerrar.focus();
}
