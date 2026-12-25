// Página para OBS (fuente de navegador): el equipo del jugador cuya clave va en la dirección, tras la almohadilla para que no llegue a ningún registro.
import { sb } from './api.js';
import { $, h } from './util.js';
import { iconoPokemon } from './iconos.js';
import { ANCHO, ALTO, ZONAS } from './plantilla.js';

const CADA = 4000, DURA = 7000;
const clave = location.hash.slice(1), escena = $('#escena');
const encajar = () => { escena.style.transform = `scale(${Math.min(innerWidth / ANCHO, innerHeight / ALTO)})`; };
encajar(); addEventListener('resize', encajar); addEventListener('hashchange', () => location.reload());

const fondo = h('img', { class: 'fondo', alt: '', hidden: true }), marcos = h('div', { class: 'capa' }), equipo = h('div', { class: 'capa' }), nick = h('div', { class: 'nick' }), aviso = h('div', { class: 'aviso-obs', hidden: true, role: 'status' });
escena.append(fondo, marcos, equipo, nick, aviso);
const poner = (e, { x, y, w, h: alto }) => { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: alto + 'px' }); return e; };

let pintado = '', version = null, visto = null, mostrando = false; const cola = [];
function pintar(d) {
  const zonas = ZONAS[d.camara ? 'con' : 'sin'];
  escena.className = d.camara ? 'con' : 'sin'; escena.classList.toggle('propio', !!d.fondo);
  marcos.replaceChildren(...[zonas.juego, zonas.camara].filter(Boolean).map(r => poner(h('div', { class: 'marco' }), r)));
  equipo.replaceChildren(...zonas.pokemon.map((r, i) => {
    const m = d.equipo[i];
    if (!m) return poner(h('div', { class: 'hueco-obs' }), r);
    return poner(h('div', { class: 'poke' + (m.caido ? ' caido' : '') }, h('div', { class: 'dibujo' }, iconoPokemon(m.especie) || h('span', { class: 'huevo' })),
      h('div', { class: 'datos' }, h('b', {}, m.huevo ? 'Huevo' : m.nombre), h('span', {}, m.huevo ? '' : `Nv. ${m.nivel}${m.variocolor ? ' ★' : ''}`))), r);
  }));
  nick.textContent = d.nick; poner(nick, zonas.nick); poner(aviso, zonas.aviso);
}
function siguiente() {
  const e = cola.shift(); mostrando = !!e; aviso.hidden = !e; if (!e) return;
  aviso.className = 'aviso-obs ' + e.tipo;
  aviso.replaceChildren(h('div', { class: 'dibujo' }, iconoPokemon(e.especie, e.nombre)), h('div', {}, h('b', {}, e.tipo === 'captura' ? '¡Atrapado!' : 'Ha caído'), h('span', {}, `${e.nombre}${e.nivel ? ` · Nv. ${e.nivel}` : ''}${e.variocolor ? ' ★' : ''}`)));
  setTimeout(siguiente, DURA);
}
async function mirar() {
  try {
    const { data: d, error } = await sb.rpc('overlay', { direccion: clave }); if (error) throw error;
    if (!d) { escena.className = 'nada'; pintado = ''; nick.textContent = 'Esta dirección no vale. Copia la tuya en la página de jugar.'; equipo.replaceChildren(); marcos.replaceChildren(); fondo.hidden = true; version = null; return; }
    const { avisos, ...resto } = d, ahora = JSON.stringify(resto);
    if (d.fondo !== version) { const r = d.fondo ? await sb.rpc('overlay_fondo', { direccion: clave }) : {}; if (r.error) throw r.error; fondo.hidden = !r.data; if (r.data) fondo.src = r.data; version = d.fondo; }
    if (ahora !== pintado) { pintar(d); pintado = ahora; }
    // Lo que pasó antes de abrir la página no se enseña
    if (visto) for (const e of avisos) if (!visto.has(e.id)) cola.push(e);
    visto = new Set([...(visto || []), ...avisos.map(e => e.id)]);
    if (!mostrando) siguiente();
  } catch (e) { console.error(e); }   // sin conexión se queda lo último
}
for (;;) { await mirar(); await new Promise(ok => setTimeout(ok, CADA)); }
