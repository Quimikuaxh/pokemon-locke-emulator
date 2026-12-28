import { sb, todo } from './api.js';
import { $, h, tiempo, hace, plural, tabla, fila } from './util.js';
import { iconoPokemon, medallas } from './iconos.js';

let app, clasif = [], abierto = null, vista = 'jugadores', capturas = new Map(), firmaRutas = '', rutas = null;

/** Pinta la clasificación en ese elemento del panel de administración. Hay que llamar a refrescar para ponerla al día. */
export function clasificacion(sitio) { app = sitio; app.replaceChildren(h('p', { class: 'suave' }, 'Cargando…')); return refrescar(); }

export async function refrescar() {
  try {
    clasif = (await todo(() => sb.from('clasificacion').select('*').order('nick')))
      .sort((a, b) => (b.vidas > 0) - (a.vidas > 0) || b.medallas - a.medallas || b.vidas - a.vidas || a.tiempo - b.tiempo);
    if (abierto) await cargarCapturas(abierto);
    if (vista === 'rutas') await cargarRutas();
    pintar();
  } catch (e) { if (!clasif.length) app.replaceChildren(h('div', { class: 'aviso mal' }, 'No se ha podido cargar la clasificación. Se vuelve a intentar en unos segundos.')); console.error(e); }
}
const firma = j => j.ultimo_guardado + '|' + j.muertes;
async function cargarCapturas(id) {
  const j = clasif.find(x => x.id === id); if (!j) return;
  const c = capturas.get(id); if (c && c.firma === firma(j)) return;
  capturas.set(id, { firma: firma(j), filas: await todo(() => sb.from('clasificacion_capturas').select('*').eq('jugador', id).order('id')) });
}
async function cargarRutas() {
  const f = clasif.map(firma).join(); if (f === firmaRutas && rutas) return;
  rutas = await todo(() => sb.from('clasificacion_capturas').select('*').order('id')); firmaRutas = f;
}

const ORIGEN = { premio: 'Premio', wondertrade: 'Wondertrade', administrador: 'Puesto por la administración', huevo: 'Huevo', intercambio: 'Intercambio' };
const pokemon = c => h('div', { class: 'conpoke' }, iconoPokemon(0, c.especie_actual) || iconoPokemon(c.especie), h('span', {}, h('span', { class: 'poke' }, h('strong', {}, c.especie_nombre)),
  c.especie_actual !== c.especie_nombre && h('span', { class: 'suave' }, ' → ' + c.especie_actual)),
  c.variocolor && h('span', { class: 'eti oro' }, 'Variocolor'), ORIGEN[c.origen] && h('span', { class: 'eti' }, ORIGEN[c.origen]),
  c.muerto && h('span', { class: 'eti rojo' }, 'Muerto'));

function lista(filas, primera, titulo) {
  const cab = [titulo, 'Pokémon', 'Naturaleza', 'Habilidad'];
  return tabla(cab, filas.map(c => fila(cab, [primera(c), pokemon(c), c.naturaleza, c.habilidad], c.muerto ? 'muerto' : '')), 'capturas');
}

/** Como la barra de PS del juego: verde, amarilla desde la mitad y roja desde la quinta parte. */
function barra(j) {
  const p = j.vidas_max ? j.vidas / j.vidas_max * 100 : 0;
  return h('span', { class: 'barra' + (p <= 20 ? ' baja' : p <= 50 ? ' media' : '') }, h('i', { style: `width:${p}%` }));
}
function jugador(j, i) {
  const ab = abierto === j.id, caps = capturas.get(j.id)?.filas;
  return h('section', { class: 'jug' + (j.vidas === 0 ? ' fuera' : i === 0 ? ' primero' : '') },
    h('button', { 'aria-expanded': String(ab), 'data-id': j.id, onclick: async () => {
      abierto = ab ? null : j.id; if (abierto) { pintar(); await cargarCapturas(j.id).catch(console.error); } pintar(); $(`[data-id="${j.id}"]`)?.focus();
    } },
      h('span', { class: 'pos num' }, i + 1),
      h('span', {}, h('span', { class: 'nick' }, j.nick), j.vidas === 0 ? h('span', { class: 'eti rojo' }, 'Sin vidas') : j.jugando && h('span', { class: 'vivo' }, 'Jugando ahora')),
      h('span', { class: 'vidas', title: `${j.vidas} de ${j.vidas_max} vidas` }, h('b', { class: 'num' }, j.vidas),
        barra(j), h('span', { class: 'suave' }, j.vidas === 1 ? 'vida' : 'vidas')),
      medallas(j),
      h('span', { class: 'dato num' }, h('b', {}, j.capturas), j.capturas === 1 ? 'captura' : 'capturas'),
      h('span', { class: 'dato num' }, h('b', {}, tiempo(j.tiempo)), 'jugadas')),
    ab && h('div', { class: 'detalle' },
      h('p', { class: 'suave' }, `Última partida guardada: ${hace(j.ultimo_guardado)}. ${plural(j.muertes, 'muerte', 'muertes')}.`),
      !caps ? h('p', { class: 'suave' }, 'Cargando capturas…') : caps.length ? lista(caps, c => c.ruta, 'Ruta') : h('p', {}, 'Todavía no ha guardado ninguna captura.')));
}

function pintar() {
  const cuerpo = vista === 'jugadores'
    ? (clasif.length ? clasif.map(jugador) : [h('div', { class: 'panel' }, h('h2', {}, 'Aún no hay jugadores'), h('p', { class: 'suave' }, 'Dalos de alta en la pestaña «Jugadores».'))])
    : porRutas();
  app.replaceChildren(
    h('div', { class: 'pest', role: 'tablist' }, [['jugadores', 'Por jugador'], ['rutas', 'Capturas por ruta']].map(([k, t]) =>
      h('button', { role: 'tab', 'aria-selected': String(vista === k), onclick: async () => { vista = k; if (k === 'rutas') { app.append('Cargando…'); await cargarRutas().catch(console.error); } pintar(); } }, t))),
    ...cuerpo);
}
function porRutas() {
  if (!rutas?.length) return [h('div', { class: 'panel' }, 'Todavía no hay capturas guardadas.')];
  const nick = new Map(clasif.map(j => [j.id, j.nick])), g = new Map();
  for (const c of rutas) { if (!g.has(c.ruta)) g.set(c.ruta, []); g.get(c.ruta).push(c); }
  return [...g].sort((a, b) => a[0].localeCompare(b[0], 'es', { numeric: true }))
    .map(([r, f]) => h('section', { class: 'panel' }, h('h2', {}, r), lista(f, c => nick.get(c.jugador) || '-', 'Jugador')));
}
