import { sb, llamar, sesionActual, salir, todo } from './api.js';
import { $, h, pie, hace, fecha, tiempo, duracion, plural } from './util.js';
import { formulario } from './acceso.js';
import { huella } from './almacen.js';
import { deB64 } from './nucleo/cifrado.js';
import { iconoPokemon, iconoObjeto, iconoMedalla, iconoEntrenador } from './iconos.js';
import { PERFILES, perfilPorCodigo } from './nucleo/partida.js';

pie();
const app = $('#app');
let vista = 'registro', jugadores = [], cfg = null, detalle = null, cuerpo, reloj;

empezar();

async function empezar() {
  const s = await sesionActual();
  if (!s) return acceso();
  const { data, error } = await sb.from('config').select('*').maybeSingle();
  if (error || !data) { await salir(); return acceso('Esa cuenta no es de administrador.'); }
  cfg = data; $('#titulo').textContent = cfg.titulo; document.title = cfg.titulo + ' · Administración';
  await cargar(); marco();
}
const acceso = aviso => app.replaceChildren(formulario({ titulo: 'Administración', texto: 'Solo para administradores del locke.', usuario: 'Correo', clave: 'Contraseña', alEntrar: empezar, aviso }));

async function cargar() {
  const [c, js, pub] = await Promise.all([sb.from('config').select('*').single(), todo(() => sb.from('jugadores').select('*').order('nick')), todo(() => sb.from('publico_clasificacion').select('*').order('nick'))]);
  cfg = c.data; const m = new Map(pub.map(x => [x.id, x]));
  jugadores = js.map(j => ({ ...j, p: m.get(j.id) }));
}
function marco() {
  clearInterval(reloj);
  cuerpo = h('div');
  app.replaceChildren(h('div', { class: 'fila', style: 'justify-content:space-between' },
    h('div', { class: 'pest', role: 'tablist' }, [['registro', 'Registro'], ['jugadores', 'Jugadores'], ['ajustes', 'Ajustes del locke']].map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(vista === k), onclick: () => { vista = k; detalle = null; marco(); } }, t))),
    h('button', { class: 'chico', onclick: async () => { await salir(); location.reload(); } }, 'Salir')), cuerpo);
  if (!cfg.rom_sha256 && vista !== 'ajustes') cuerpo.before(h('div', { class: 'aviso' }, 'Todavía no has elegido la ROM del locke. Nadie puede jugar hasta que lo hagas en «Ajustes del locke».'));
  ({ registro, jugadores: verJugadores, ajustes })[vista]();
}
const avisar = (t, mal) => { const a = h('div', { class: 'aviso ' + (mal ? 'mal' : 'bien'), role: 'status' }, t); cuerpo.before(a); setTimeout(() => a.remove(), mal ? 9000 : 4000); };
/** Ejecuta una acción del servidor con aviso de resultado y refresco. */
async function hacer(accion, datos, bien, repintar = true) {
  try { const r = await llamar(accion, datos); await cargar(); if (repintar) marco(); if (bien) avisar(bien); return r; }
  catch (e) { avisar(e.message, true); return null; }
}

/* ─────────── Registro ─────────── */
const MOTIVO = { jugador: 'lo cerró el jugador', sin_senal: 'dejó de dar señal (corte, cierre brusco o equipo suspendido)', reemplazada: 'abrió el juego en otra pestaña o equipo', restauracion: 'se restauró una copia', desactivado: 'cuenta desactivada', reiniciado: 'jugador reiniciado', borrada: 'se borró su partida' };
const AVISOS = { tiempo_retrocede: 'el tiempo de juego ha retrocedido', tiempo_imposible: 'el tiempo de juego ha subido más de lo posible', medallas_bajan: 'tiene menos medallas que antes', restaurada: 'copia restaurada',
  pokemon_cambiado: 'cambia algo que en un Pokémon no puede cambiar', pokemon_imposible: 'Pokémon con más entrenamiento del posible', niveles_rapidos: 'ha subido niveles demasiado deprisa', medalla_sin_ver: 'medalla que no se vio conseguir', objetos_sin_ver: 'objetos que no se vieron conseguir' };
const avisoDe = (d, a) => (AVISOS[a] || a) + (d.detalle?.[a]?.length ? ` (${d.detalle[a].join(', ')})` : '');
const RESULTADO = { debilitado: 'lo debilitó', escapado: 'huyó o se escapó', reinicio: 'reinició el juego en mitad del combate', cierre: 'cerró el juego en mitad del combate' };
const FINAL = { ganado: 'Lo gana', perdido: 'Lo pierde', terminado: 'Acaba sin saberse el resultado', reinicio: 'Reinicia el juego en mitad del combate', cierre: 'Cierra el juego en mitad del combate' };
const ORIGEN = { huevo: 'huevo', intercambio: 'intercambio', otro: 'regalo, inicial o encuentro no visto', salvaje: 'salvaje' };
const ficha = d => `${d.pokemon}${d.nivel ? ' Nv. ' + d.nivel : ''}${d.variocolor ? ' (variocolor)' : ''}`;
const rasgos = d => `${d.naturaleza}, ${d.habilidad}`;
const en = d => d.ruta ? ` en ${d.ruta}` : '';
const HUBO = { inicial: ['inicial', 'iniciales'], captura: ['captura', 'capturas'], salvaje: ['encuentro salvaje', 'encuentros salvajes'], combate: ['combate con entrenador', 'combates con entrenadores'], muerte: ['muerte', 'muertes'], medalla: ['medalla', 'medallas'], objeto: ['objeto', 'objetos'] };
const hubo = d => Object.keys(HUBO).filter(k => d.hubo?.[k]).map(k => plural(d.hubo[k], ...HUBO[k])).join(', ');
const TIPOS = {
  sesion_inicio: ['Empieza a jugar', d => d.partida === 'nueva' ? 'Partida nueva' : `Continúa su partida (${tiempo(d.tiempo)} jugadas)`, 'sesion'],
  sesion_cierre: ['Cierra el juego', d => `${duracion(d.duracion || 0)} de sesión; ${MOTIVO[d.motivo] || d.motivo}${d.sin_guardar ? '. La última partida no llegó a subirse' : ''}`, 'sesion'],
  sin_guardar: ['Salió sin guardar', d => `Perdió ${d.tiempo ? duracion(d.tiempo) + ' de juego' : 'lo último que hizo'}${hubo(d) ? ': ' + hubo(d) : ''}. Esa vez, ${MOTIVO[d.motivo] || d.motivo}`, 'aviso-f'],
  sesion_reanudada: ['Vuelve la señal', d => `Sin señal desde ${fecha(d.sin_senal_desde)}`, 'sesion'],
  partida_guardada: ['Guarda la partida', d => `${tiempo(d.tiempo)} jugadas, ${plural(d.medallas, 'medalla', 'medallas')}${en(d)}. Equipo: ${(d.equipo || []).join(', ') || 'vacío'}${d.avisos?.length ? '. OJO: ' + d.avisos.map(a => avisoDe(d, a)).join('; ') : ''}`, d => d.avisos?.length ? 'aviso-f' : ''],
  salvaje: ['Aparece salvaje', d => `${ficha(d)}${en(d)} (${rasgos(d)})`],
  captura: ['Captura', d => `${ficha(d)}${en(d)} (${rasgos(d)})`, 'captura'],
  no_capturado: ['No lo captura', d => `${ficha(d)}${en(d)}: ${RESULTADO[d.resultado] || d.resultado}`],
  obtenido: ['Pokémon nuevo en la partida', d => `${ficha(d)}${en(d)} (${rasgos(d)}). Origen: ${ORIGEN[d.origen]}`],
  muerte: ['Muerte', d => `${ficha(d)}${en(d)}${d.fuente === 'partida' ? ' (detectada al guardar)' : ''}`, 'muerte'],
  inicial: ['Elige su inicial', d => `${ficha(d)}${en(d)} (${rasgos(d)})`, 'captura'],
  combate: ['Combate con entrenador', d => `Rival${en(d)}: ${d.equipo.join(', ')}`],
  combate_fin: [d => d.lider ? 'Combate con líder' : 'Fin del combate', d => `${FINAL[d.resultado] || d.resultado}${en(d)}${d.entrenadores ? '. ' + d.entrenadores.join(' y ') : ''}`, d => d.resultado === 'perdido' ? 'muerte' : d.lider ? 'captura' : ['reinicio', 'cierre'].includes(d.resultado) ? 'aviso-f' : ''],
  objeto: [d => d.comprado ? 'Compra' : 'Objeto nuevo', d => `${d.nombre}${d.cantidad > 1 ? ' ×' + d.cantidad : ''}${en(d)}`],
  poke_balls: ['Primeras Poké Balls', d => `Tiene ${d.cantidad}${en(d)}. Desde aquí cuentan las capturas`, 'captura'],
  medalla: ['Medalla', d => `${d.nombres ? d.nombres.join(' y ') + '. ' : ''}Ya tiene ${d.total}${en(d)}`],
  reinicio: ['Reinicia la consola', d => d.tiempo_ahora === null || d.tiempo_ahora === undefined ? 'Volvió a la pantalla de título' : `Volvió atrás ${duracion(Math.max(0, d.tiempo_antes - d.tiempo_ahora))} de juego sin guardar`, 'sesion'],
  vidas_cambiadas: ['Vidas cambiadas', d => `De ${d.antes} a ${d.ahora}`], muerte_anulada: ['Muerte anulada', d => d.pokemon], muerte_restaurada: ['Muerte restaurada', d => d.pokemon],
  partida_borrada: ['Borra la partida', d => `${d.quien === 'jugador' ? 'La borró el propio jugador' : 'La borró un administrador'}. Tenía ${tiempo(d.tiempo)} jugadas y ${plural(d.medallas, 'medalla', 'medallas')}`, 'aviso-f'],
  partida_restaurada: ['Copia restaurada', d => `La del ${fecha(d.de)} (${tiempo(d.tiempo)} jugadas)`, 'sesion'], jugador_reiniciado: ['Jugador reiniciado', () => 'Partidas, capturas y muertes borradas', 'sesion']
};
const GRUPOS = { todo: ['Todo', null], sesiones: ['Sesiones y guardados', ['sesion_inicio', 'sesion_cierre', 'sin_guardar', 'sesion_reanudada', 'partida_guardada', 'partida_borrada', 'reinicio']], encuentros: ['Salvajes y capturas', ['inicial', 'salvaje', 'captura', 'no_capturado', 'obtenido', 'poke_balls']], combates: ['Combates y medallas', ['combate', 'combate_fin', 'medalla']], objetos: ['Objetos', ['objeto', 'poke_balls']], muertes: ['Muertes', ['muerte', 'muerte_anulada', 'muerte_restaurada']] };
/** El detalle con su icono delante; el hueco se deja siempre para que los textos queden en columna. El equipo guardado va como 'Nombre nivel'. */
const iconoDe = ({ tipo, datos: d }) => (d.pokemon ? iconoPokemon(d.especie, d.pokemon) : tipo === 'objeto' ? iconoObjeto(d.objeto) : tipo === 'poke_balls' ? iconoObjeto(4)
  : tipo === 'medalla' ? d.nuevas && iconoMedalla(d.nuevas[0]) : tipo === 'combate_fin' && d.entrenadores ? iconoEntrenador(d.entrenadores[0]) : null);
const conIcono = (e, texto, d = e.datos) => h('div', { class: 'suceso' }, h('span', { class: 'hueco' }, iconoDe(e)),
  h('div', {}, texto, d.equipo?.length > 0 && h('div', { class: 'equipo-i' }, d.equipo.map(m => iconoPokemon(0, m.replace(/ \d+$/, ''))))));
const filtro = { jugador: '', grupo: 'todo' };

function registro() {
  const tb = h('tbody'), mas = h('button', { onclick: () => pedir('viejos') }, 'Ver anteriores'), vacio = h('p', { class: 'suave', hidden: true }, 'No hay nada registrado con este filtro.');
  let arriba = 0, abajo = Infinity, en_curso = false;
  const nick = id => jugadores.find(j => j.id === id)?.nick || '—';
  const fila = e => { const t = TIPOS[e.tipo] || [e.tipo, d => JSON.stringify(d)], c = typeof t[2] === 'function' ? t[2](e.datos) : t[2] || '';
    return h('tr', { class: c }, h('td', { class: 't num' }, fecha(e.momento)), h('td', {}, h('strong', {}, nick(e.jugador))), h('td', {}, typeof t[0] === 'function' ? t[0](e.datos) : t[0]), h('td', {}, conIcono(e, t[1](e.datos)))); };
  async function pedir(que) {
    if (en_curso) return; en_curso = true;
    try {
      let c = sb.from('eventos').select('*').order('id', { ascending: que === 'nuevos' }).limit(que === 'nuevos' ? 500 : 100);
      if (filtro.jugador) c = c.eq('jugador', filtro.jugador);
      if (GRUPOS[filtro.grupo][1]) c = c.in('tipo', GRUPOS[filtro.grupo][1]);
      if (que === 'nuevos') c = c.gt('id', arriba); if (que === 'viejos' && abajo < Infinity) c = c.lt('id', abajo);
      const { data, error } = await c; if (error) throw error;
      if (data.length) { const ids = data.map(x => x.id); arriba = Math.max(arriba, ...ids); abajo = Math.min(abajo, ...ids); if (data.some(e => !jugadores.some(j => j.id === e.jugador))) await cargar(); }
      if (que === 'nuevos') data.forEach(e => tb.prepend(fila(e))); else { tb.append(...data.map(fila)); mas.hidden = data.length < 100; }
      vacio.hidden = tb.children.length > 0;
    } catch (e) { console.error(e); } finally { en_curso = false; }
  }
  const cambio = () => { arriba = 0; abajo = Infinity; tb.replaceChildren(); pedir('viejos'); };
  cuerpo.replaceChildren(h('section', { class: 'panel' },
    h('div', { class: 'campos', style: 'margin-top:0' },
      h('label', {}, 'Jugador', h('select', { onchange: e => { filtro.jugador = e.target.value; cambio(); } }, h('option', { value: '' }, 'Todos'), jugadores.map(j => h('option', { value: j.id, selected: filtro.jugador === j.id }, j.nick)))),
      h('label', {}, 'Mostrar', h('select', { onchange: e => { filtro.grupo = e.target.value; cambio(); } }, Object.entries(GRUPOS).map(([k, g]) => h('option', { value: k, selected: filtro.grupo === k }, g[0])))),
      h('p', { class: 'suave' }, 'Se actualiza solo cada 5 segundos.')),
    h('div', { class: 'desliza' }, h('table', { class: 'reg' }, h('thead', {}, h('tr', {}, ['Cuándo', 'Jugador', 'Qué', 'Detalle'].map(t => h('th', { scope: 'col' }, t)))), tb)), vacio, mas));
  llamar('admin_refrescar').catch(() => {}).then(cambio);
  let n = 0; reloj = setInterval(() => { if (document.hidden) return; if (++n % 24 === 0) llamar('admin_refrescar').catch(() => {}); if (arriba) pedir('nuevos'); else cambio(); }, 5000);
}

/* ─────────── Jugadores ─────────── */
const mostrarCodigo = r => { const d = h('div', { class: 'aviso bien' }, h('p', {}, 'Código de ', h('strong', {}, r.nick), ' (apúntalo, no se vuelve a mostrar):'), h('p', { class: 'codigo' }, r.codigo),
  h('div', { class: 'fila' }, h('button', { class: 'chico', onclick: async e => { await navigator.clipboard.writeText(`Usuario: ${r.nick}\nCódigo: ${r.codigo}\n${new URL('jugar.html', location.href)}`); e.target.textContent = 'Copiado'; } }, 'Copiar datos de acceso'), h('button', { class: 'chico', onclick: () => d.remove() }, 'Ya lo tengo'))); cuerpo.before(d); };

function verJugadores() {
  if (detalle) return verDetalle();
  cuerpo.replaceChildren(
    h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); const f = e.target, r = await hacer('admin_crear_jugador', { nick: f.nick.value, vidas: f.vidas.value }); if (r) mostrarCodigo(r); } },
      h('h2', {}, 'Dar de alta a un jugador'),
      h('div', { class: 'campos' }, h('label', {}, 'Nombre', h('input', { name: 'nick', required: true, maxLength: 20, pattern: '[A-Za-z0-9_\\-]{2,20}', title: 'De 2 a 20 letras sin acentos, números, guiones o guiones bajos' })),
        h('label', {}, 'Vidas', h('input', { name: 'vidas', type: 'number', min: 0, max: 999, value: cfg.vidas_iniciales })), h('button', { class: 'principal' }, 'Crear y ver su código'))),
    h('section', { class: 'panel' }, h('h2', {}, plural(jugadores.length, 'jugador', 'jugadores')),
      jugadores.length ? h('div', { class: 'desliza' }, h('table', {}, h('thead', {}, h('tr', {}, ['Jugador', 'Quedan', 'Vidas totales', 'Muertes', 'Medallas', 'Tiempo', 'Último guardado', ''].map(t => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, jugadores.map(j => h('tr', {}, h('td', {}, h('strong', {}, j.nick), !j.activo && h('span', { class: 'eti rojo' }, 'Desactivado'), j.p?.jugando && h('span', { class: 'eti verde' }, 'Jugando')),
          h('td', { class: 'num' }, j.p?.vidas ?? '—'), h('td', {}, editorVidas(j)), h('td', { class: 'num' }, j.p?.muertes ?? '—'), h('td', { class: 'num' }, j.medallas), h('td', { class: 'num' }, tiempo(j.tiempo)), h('td', {}, hace(j.ultimo_guardado)),
          h('td', {}, h('button', { class: 'chico', onclick: () => { detalle = j.id; marco(); } }, 'Ver ficha'))))))) : h('p', { class: 'suave' }, 'Todavía no hay nadie dado de alta.')));
}
const editorVidas = j => h('form', { class: 'fila', onsubmit: e => { e.preventDefault(); hacer('admin_vidas', { jugador: j.id, vidas: e.target.v.value }, `Vidas de ${j.nick} actualizadas.`); } },
  h('input', { name: 'v', type: 'number', min: 0, max: 999, value: j.vidas, style: 'width:5rem;min-height:32px;padding:.2rem .5rem', 'aria-label': 'Vidas de ' + j.nick }), h('button', { class: 'chico' }, 'Poner'));

async function verDetalle() {
  const id = detalle, j = jugadores.find(x => x.id === id); if (!j) { detalle = null; return verJugadores(); }
  cuerpo.replaceChildren(h('p', {}, 'Cargando…'));
  const [mu, pa] = await Promise.all([todo(() => sb.from('muertes').select('*').eq('jugador', id).order('id')), todo(() => sb.from('partidas').select('*').eq('jugador', id).order('orden', { ascending: false }))]);
  if (detalle !== id) return;
  const bajar = async p => { try { const { datos } = await llamar('admin_descargar', { partida: p.id }); const b = await new Response(new Blob([deB64(datos)]).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
    const a = h('a', { href: URL.createObjectURL(b), download: `${j.nick}-${p.momento.slice(0, 16).replace(/[:T]/g, '-')}.sav` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } catch (e) { avisar(e.message, true); } };
  cuerpo.replaceChildren(
    h('p', {}, h('button', { class: 'chico', onclick: () => { detalle = null; marco(); } }, 'Volver a jugadores')),
    h('section', { class: 'panel' }, h('h2', {}, j.nick), h('p', { class: 'suave' }, `${plural(j.medallas, 'medalla', 'medallas')}, ${tiempo(j.tiempo)} jugadas, último guardado ${hace(j.ultimo_guardado)}.`),
      h('div', { class: 'fila' },
        h('button', { onclick: () => { filtro.jugador = id; filtro.grupo = 'todo'; vista = 'registro'; marco(); } }, 'Ver su registro'),
        h('button', { onclick: async () => { if (confirm(`El código actual de ${j.nick} dejará de servir. ¿Crear uno nuevo?`)) { const r = await hacer('admin_nuevo_codigo', { jugador: id }); if (r) mostrarCodigo(r); } } }, 'Nuevo código'),
        h('button', { onclick: () => hacer('admin_activar', { jugador: id, activo: !j.activo }, j.activo ? 'Jugador desactivado.' : 'Jugador activado.') }, j.activo ? 'Desactivar' : 'Activar'),
        pa.length > 0 && h('button', { class: 'peligro', onclick: () => { if (confirm(`Se borrarán para siempre las partidas guardadas de ${j.nick} y empezará el juego de nuevo. Sus muertes seguirán contando. ¿Seguir?`)) hacer('admin_borrar_partida', { jugador: id }, 'Partida borrada.'); } }, 'Borrar partida'),
        h('button', { class: 'peligro', onclick: () => { if (confirm(`Se borrarán para siempre las partidas, capturas y muertes de ${j.nick}, y empezará de cero. ¿Seguir?`)) hacer('admin_reiniciar', { jugador: id }, 'Jugador reiniciado.'); } }, 'Empezar de cero'),
        h('button', { class: 'peligro', onclick: async () => { if (prompt(`Se borrará para siempre a ${j.nick} con todo su registro. Escribe su nombre para confirmar.`) === j.nick) { detalle = null; hacer('admin_borrar', { jugador: id }, 'Jugador borrado.'); } } }, 'Borrar jugador'))),
    h('section', { class: 'panel' }, h('h2', {}, 'Muertes'), mu.length ? h('div', { class: 'desliza' }, h('table', {}, h('thead', {}, h('tr', {}, ['Pokémon', 'Ruta', 'Cuándo', ''].map(t => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, mu.map(m => h('tr', { class: m.anulada ? 'muerto' : '' }, h('td', {}, h('span', { class: 'poke' }, `${m.especie_nombre} Nv. ${m.nivel ?? '?'}`), m.anulada && h('span', { class: 'eti' }, 'Anulada: no quita vida')), h('td', {}, m.ruta || '—'), h('td', { class: 'num' }, fecha(m.momento)),
        h('td', {}, h('button', { class: 'chico', onclick: () => hacer('admin_muerte', { muerte: m.id, anulada: !m.anulada }) }, m.anulada ? 'Volver a contar' : 'Anular'))))))) : h('p', { class: 'suave' }, 'Ninguna por ahora.')),
    h('section', { class: 'panel' }, h('h2', {}, 'Partidas guardadas'), h('p', { class: 'suave' }, 'Se conservan las 3 últimas. Si restauras una, el jugador seguirá desde ella la próxima vez que entre.'),
      pa.length ? h('div', { class: 'desliza' }, h('table', {}, h('thead', {}, h('tr', {}, ['Cuándo', 'Tiempo de juego', 'Medallas', 'Avisos', ''].map(t => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, pa.map((p, i) => h('tr', {}, h('td', { class: 'num' }, fecha(p.momento), i === 0 && h('span', { class: 'eti verde' }, 'Actual')), h('td', { class: 'num' }, tiempo(p.tiempo)), h('td', { class: 'num' }, p.medallas), h('td', {}, p.avisos.map(a => AVISOS[a] || a).join('; ') || '—'),
          h('td', {}, h('div', { class: 'fila' }, h('button', { class: 'chico', onclick: () => bajar(p) }, 'Descargar .sav'), i > 0 && h('button', { class: 'chico', onclick: () => { if (confirm(`${j.nick} volverá a la partida del ${fecha(p.momento)}. Si está jugando, se le cerrará el juego. ¿Restaurar?`)) hacer('admin_restaurar', { partida: p.id }, 'Copia restaurada.'); } }, 'Restaurar')))))))) : h('p', { class: 'suave' }, 'Todavía no ha guardado.')));
}

/* ─────────── Ajustes ─────────── */
function ajustes() {
  const est = h('p', { class: 'suave', role: 'status' }), sel = h('select', { name: 'perfil' }, h('option', { value: '' }, 'Elige el juego'), Object.entries(PERFILES).map(([k, p]) => h('option', { value: k, selected: cfg.perfil === k }, p.nombre)));
  let rom = null;
  const elegir = async e => { const f = e.target.files[0]; if (!f) return; est.textContent = 'Calculando la huella de la ROM…';
    try { const b = await f.arrayBuffer(), c = new TextDecoder().decode(new Uint8Array(b, 12, 4)); rom = { rom_sha256: await huella(b), rom_nombre: f.name }; const p = perfilPorCodigo(c); if (p) sel.value = p;
      est.textContent = p ? `ROM leída (código ${c}, ${PERFILES[p].nombre}). Pulsa «Guardar ajustes» para usarla.` : `No reconozco el código «${c}». Elige a mano en qué juego está basada.`; } catch (x) { est.textContent = 'No se ha podido leer: ' + x.message; } };
  cuerpo.replaceChildren(h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); const f = e.target;
    if (rom && !sel.value) return avisar('Elige en qué juego está basada la ROM.', true);
    if (rom && cfg.rom_sha256 && rom.rom_sha256 !== cfg.rom_sha256 && jugadores.some(j => j.ultimo_guardado) && !confirm('Ya hay partidas empezadas con la ROM anterior y todos tendrán que usar la nueva. ¿Cambiarla?')) return;
    const r = await hacer('admin_config', { titulo: f.titulo.value, vidas_iniciales: f.vidas_iniciales.value, ...(sel.value && { perfil: sel.value }), turbo: f.turbo.checked, bloquear_sin_vidas: f.bloquear_sin_vidas.checked, abierto: f.abierto.checked, ...rom }, 'Ajustes guardados.'); if (r) $('#titulo').textContent = cfg.titulo; } },
    h('h2', {}, 'Ajustes del locke'),
    h('div', { class: 'campos' }, h('label', {}, 'Título', h('input', { name: 'titulo', value: cfg.titulo, maxLength: 60, required: true })), h('label', {}, 'Vidas de los jugadores nuevos', h('input', { name: 'vidas_iniciales', type: 'number', min: 0, max: 999, value: cfg.vidas_iniciales, required: true }))),
    h('h3', {}, 'ROM del locke'), h('p', {}, cfg.rom_nombre ? ['Ahora se juega con ', h('strong', {}, cfg.rom_nombre), '.'] : 'Aún no hay ninguna elegida.', ' El archivo no se sube: solo se guarda su huella para comprobar que todos usan la misma.'),
    h('div', { class: 'campos' }, h('label', {}, 'Archivo .nds', h('input', { type: 'file', accept: '.nds', onchange: elegir })), h('label', {}, 'Juego en el que está basada', sel)), est,
    h('h3', {}, 'Reglas'),
    [['abierto', 'Los jugadores pueden entrar a jugar'], ['turbo', 'Permitir el botón de turbo (×3)'], ['bloquear_sin_vidas', 'No dejar jugar a quien se quede sin vidas']].map(([k, t]) => h('label', { class: 'marca' }, h('input', { type: 'checkbox', name: k, checked: cfg[k] }), h('span', {}, t))),
    h('button', { class: 'principal' }, 'Guardar ajustes')),
  h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); const v = e.target.v.value; if (confirm(`Todos los jugadores pasarán a tener ${v} vidas totales. ¿Seguir?`)) hacer('admin_vidas_todos', { vidas: v }, 'Vidas actualizadas para todos.'); } },
    h('h3', {}, 'Cambiar las vidas de todos a la vez'), h('div', { class: 'campos' }, h('label', {}, 'Vidas totales', h('input', { name: 'v', type: 'number', min: 0, max: 999, value: cfg.vidas_iniciales, required: true })), h('button', {}, 'Aplicar a todos'))));
}
