import { editorObjetos, listaObjetos, objetosDe } from './objetos.js';
import { sb, llamar, sesionActual, todo } from './api.js';
import { $, h, pie, hace, fecha, tiempo, duracion, plural, tabla, fila } from './util.js';
import { entrada, menu } from './acceso.js';
import { clasificacion, refrescar } from './clasificacion.js';
import { huella, leerRom, recordarRom, olvidarRom } from './almacen.js';
import { panelFondos } from './overlay.js';
import { exportar, PARTES } from './exportar.js';
import { panelConfiguracion } from './configuracion.js';
import { abrirEditor, dejarEditor, panelEditar } from './editor-partida.js';
import { panelCartas, premiosDe } from './cartas-admin.js';
import { cargarRandomizado, mandarDatos, mb } from './randomizado.js';
import { deB64 } from './nucleo/cifrado.js';
import { iconoPokemon, iconoObjeto, iconoMedalla, iconoEntrenador } from './iconos.js';
import { PERFILES, perfilPorCodigo } from './nucleo/partida.js';
import { bolsilloDe } from './nucleo/premios.js';
import { codigoRom, EXTENSIONES } from './nucleo/juegos/index.js';
import { nombreObjeto } from './nucleo/pk.js';
import { sabeLeerRom } from './nucleo/rom.js';

pie();
const app = $('#app');
let vista = 'registro', jugadores = [], cfg = null, detalle = null, cuerpo, reloj;

empezar();

async function empezar() {
  const s = await sesionActual();
  if (!s) return acceso();
  const { data, error } = await sb.from('config').select('*').maybeSingle();
  menu(!!data);
  // No se cierra la sesión: es la misma con la que se juega, y un fallo de conexión no es motivo para volver a entrar
  if (error) return app.replaceChildren(mensaje('No se ha podido abrir el panel', 'Comprueba tu conexión. Tu sesión sigue abierta.', h('button', { class: 'principal', onclick: () => location.reload() }, 'Reintentar')));
  if (!data) return app.replaceChildren(mensaje('Solo para administradores', `La cuenta ${s.user.email} no es de administrador. Para entrar con otra, pulsa «Salir».`));
  cfg = data; $('#titulo').textContent = cfg.titulo; document.title = cfg.titulo + ' · Administración';
  await cargar(); marco(); campana();
}
const mensaje = (titulo, texto, boton) => h('section', { class: 'panel', style: 'max-width:420px;margin:2rem auto', role: 'alert' }, h('h2', {}, titulo), h('p', { class: 'suave' }, texto), boton);
const acceso = aviso => app.replaceChildren(entrada({ titulo: 'Administración', texto: 'Solo para administradores del locke.', alEntrar: empezar, aviso }));

async function cargar() {
  const [c, js, pub, ran] = await Promise.all([sb.from('config').select('*').single(), todo(() => sb.from('jugadores').select('*').order('nick')), todo(() => sb.from('clasificacion').select('*').order('nick')), todo(() => sb.from('randomizados').select('jugador').order('jugador'))]);
  cfg = c.data; const m = new Map(pub.map(x => [x.id, x]));
  jugadores = js.map(j => ({ ...j, p: m.get(j.id), sinRan: ran.length > 0 && !ran.some(r => r.jugador === j.id) }));   // si unos llevan randomizado y otro no, suele ser un olvido
}
function marco() {
  clearInterval(reloj);
  cuerpo = h('div');
  app.replaceChildren(
    h('div', { class: 'pest', role: 'tablist' }, [['registro', 'Registro'], ['clasificacion', 'Clasificación'], ['jugadores', 'Jugadores'], ['cartas', 'Premios'], ['tickets', 'Tickets'], ['ajustes', 'Ajustes del locke']].map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(vista === k), onclick: () => { if (!dejarEditor()) return; vista = k; detalle = null; marco(); } }, t))), cuerpo);
  if (!cfg.rom_sha256 && vista !== 'ajustes') cuerpo.before(h('div', { class: 'aviso' }, 'Todavía no has elegido la ROM del locke. Nadie puede jugar hasta que lo hagas en «Ajustes del locke».'));
  ({ registro, clasificacion: verClasificacion, jugadores: verJugadores, cartas: () => panelCartas(cuerpo, { cfg, jugadores, hacer, avisar }), tickets: verTickets, ajustes })[vista]();
}
const avisar = (t, mal) => { const a = h('div', { class: 'aviso ' + (mal ? 'mal' : 'bien'), role: 'status' }, t); cuerpo.before(a); setTimeout(() => a.remove(), mal ? 9000 : 4000); };
/** Ejecuta una acción del servidor con aviso de resultado y refresco. */
async function hacer(accion, datos, bien, repintar = true) {
  try { const r = await llamar(accion, datos); await cargar(); if (repintar) marco(); if (bien) avisar(bien); return r; }
  catch (e) { avisar(e.message, true); return null; }
}

/* ─────────── Notificaciones ─────────── */
// Lo que hay que mirar de lo registrado (vista `notificaciones`), en una campanita junto a «Salir». Cada administrador marca las suyas como leídas
function campana() {
  if ($('.campana')) return;
  const cuenta = h('span', { class: 'cuenta', hidden: true, 'aria-hidden': 'true' }), boton = h('button', { type: 'button', class: 'campana', 'aria-expanded': 'false', 'aria-controls': 'notis', onclick: () => abrir(caja.hidden) });
  boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>';
  boton.append(cuenta);
  const lista = h('ul'), vacio = h('p', { class: 'suave' }, 'Aún no hay notificaciones.'), estado = h('p', { class: 'suave', role: 'status', hidden: true });
  const todas = h('button', { type: 'button', class: 'chico', onclick: async () => { todas.disabled = true;
    try { const ids = (await todo(() => sb.from('notificaciones').select('id').eq('leida', false).order('id'))).map(e => e.id); for (let i = 0; i < ids.length; i += 500) await llamar('admin_leidas', { eventos: ids.slice(i, i + 500) }); await mirar(true); } catch (e) { falla(e); }
    todas.disabled = false; } }, 'Marcar todas como leídas');
  const mas = h('button', { type: 'button', class: 'chico', onclick: () => { cuantas += 50; pintar(); } }, 'Ver anteriores');
  const caja = h('section', { class: 'notis', id: 'notis', 'aria-label': 'Notificaciones', hidden: true }, h('div', { class: 'fila' }, h('h2', {}, 'Notificaciones'), todas), estado, lista, vacio, mas);
  const falla = e => { estado.textContent = e.message; estado.hidden = false; };
  let cuantas = 50, marca = null, turno = 0;

  async function mirar(repintar) {
    const { data, error } = await sb.from('notificaciones').select('id').eq('leida', false).order('id', { ascending: false }).limit(100);
    if (error) return;
    const n = data.length, nueva = n + ':' + data[0]?.id;
    cuenta.hidden = !n; cuenta.textContent = n > 99 ? '99+' : n;
    boton.setAttribute('aria-label', 'Notificaciones: ' + (n ? `${n > 99 ? 'más de 99' : n} sin leer` : 'ninguna sin leer')); todas.hidden = !n;
    if (!caja.hidden && (repintar || nueva !== marca)) await pintar();
    marca = nueva;
  }
  async function pintar() {
    const yo = ++turno, { data, error } = await sb.from('notificaciones').select('*').order('id', { ascending: false }).limit(cuantas);
    if (yo !== turno) return; if (error) return falla(new Error('No se han podido leer las notificaciones.'));
    estado.hidden = true; vacio.hidden = data.length > 0; mas.hidden = data.length < cuantas;
    lista.replaceChildren(...data.map(e => { const [que, detalle] = describir(e);
      return h('li', { class: e.leida ? '' : 'nueva' }, h('span', {}, h('strong', {}, jugadores.find(j => j.id === e.jugador)?.nick || '-'), ' · ', que), h('span', { class: 'cuando', title: fecha(e.momento) }, hace(e.momento)), h('div', { class: 'det' }, detalle),
        e.leida ? h('span', { class: 'leida' }, 'Leída') : h('button', { type: 'button', class: 'chico', onclick: async x => { x.target.disabled = true;
          try { await llamar('admin_leidas', { eventos: [e.id] }); await mirar(true); if (!caja.contains(document.activeElement)) boton.focus(); } catch (y) { falla(y); x.target.disabled = false; } } }, 'Marcar como leída')); }));
  }
  function abrir(si) { caja.hidden = !si; boton.setAttribute('aria-expanded', String(si)); if (si) { cuantas = 50; pintar(); } }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !caja.hidden) { abrir(false); boton.focus(); } });
  document.addEventListener('pointerdown', e => { if (!caja.hidden && !caja.contains(e.target) && !boton.contains(e.target)) abrir(false); });
  $('.cab .salir').before(boton); $('.cab>div').append(caja);
  mirar(); setInterval(() => { if (!document.hidden) mirar(); }, 15000);
}

/* ─────────── Registro ─────────── */
const MOTIVO = { jugador: 'lo cerró el jugador', sin_senal: 'dejó de dar señal (corte, cierre brusco o equipo suspendido)', reemplazada: 'abrió el juego en otra pestaña o equipo', restauracion: 'se restauró una copia', desactivado: 'cuenta desactivada', reiniciado: 'jugador reiniciado', borrada: 'se borró su partida', premio: 'se cambió su partida con un premio', edicion: 'un administrador cambió su partida', randomizado: 'se cambió su ROM', correo: 'se cambió su correo' };
const AVISOS = { tiempo_retrocede: 'el tiempo de juego ha retrocedido', tiempo_imposible: 'el tiempo de juego ha subido más de lo posible', medallas_bajan: 'tiene menos medallas que antes', restaurada: 'copia restaurada', editada: 'cambiada por un administrador', premio: 'con un premio',
  pokemon_cambiado: 'cambia algo que en un Pokémon no puede cambiar', pokemon_imposible: 'Pokémon con más entrenamiento del posible', niveles_rapidos: 'ha subido niveles demasiado deprisa', medalla_sin_ver: 'medalla que no se vio conseguir', objetos_sin_ver: 'objetos que no se vieron conseguir' };
const avisoDe = (d, a) => (AVISOS[a] || a) + (d.detalle?.[a]?.length ? ` (${d.detalle[a].join(', ')})` : '');
const RESULTADO = { debilitado: 'lo debilitó', escapado: 'huyó o se escapó', reinicio: 'reinició el juego en mitad del combate', cierre: 'cerró el juego en mitad del combate' };
const FINAL = { ganado: 'Lo gana', perdido: 'Lo pierde', terminado: 'Acaba sin saberse el resultado', reinicio: 'Reinicia el juego en mitad del combate', cierre: 'Cierra el juego en mitad del combate' };
const ORIGEN = { huevo: 'huevo', intercambio: 'intercambio', premio: 'premio de una carta', wondertrade: 'wondertrade', administrador: 'puesto por un administrador', otro: 'regalo, inicial o encuentro no visto', salvaje: 'salvaje' };
const ficha = d => `${d.pokemon}${d.nivel ? ' Nv. ' + d.nivel : ''}${d.variocolor ? ' (variocolor)' : ''}`;
const rasgos = d => `${d.naturaleza}, ${d.habilidad}`;
const en = d => d.ruta ? ` en ${d.ruta}` : '';
const NO_CUENTA = { inicio: 'zona inicial', liga: 'ya se ha pasado la liga' };
const HUBO = { inicial: ['inicial', 'iniciales'], captura: ['captura', 'capturas'], salvaje: ['encuentro salvaje', 'encuentros salvajes'], combate: ['combate con entrenador', 'combates con entrenadores'], muerte: ['muerte', 'muertes'], medalla: ['medalla', 'medallas'], objeto: ['objeto', 'objetos'] };
const hubo = d => Object.keys(HUBO).filter(k => d.hubo?.[k]).map(k => plural(d.hubo[k], ...HUBO[k])).join(', ');
const TIPOS = {
  sesion_inicio: ['Empieza a jugar', d => d.partida === 'nueva' ? 'Partida nueva' : `Continúa su partida (${tiempo(d.tiempo)} jugadas)`, 'sesion'],
  sesion_cierre: ['Cierra el juego', d => `${duracion(d.duracion || 0)} de sesión; ${MOTIVO[d.motivo] || d.motivo}${d.sin_guardar ? '. La última partida no llegó a subirse' : ''}`, 'sesion'],
  sin_guardar: ['Salió sin guardar', d => `Perdió ${d.tiempo ? duracion(d.tiempo) + ' de juego' : 'lo último que hizo'}${hubo(d) ? ': ' + hubo(d) : ''}. Esa vez, ${MOTIVO[d.motivo] || d.motivo}`, 'aviso-f'],
  sesion_reanudada: ['Vuelve la señal', d => `Sin señal desde ${fecha(d.sin_senal_desde)}`, 'sesion'],
  partida_guardada: ['Guarda la partida', d => `${tiempo(d.tiempo)} jugadas, ${plural(d.medallas, 'medalla', 'medallas')}${en(d)}. Equipo: ${(d.equipo || []).join(', ') || 'vacío'}${d.avisos?.length ? '. OJO: ' + d.avisos.map(a => avisoDe(d, a)).join('; ') : ''}`, d => d.avisos?.length ? 'aviso-f' : ''],
  salvaje: ['Aparece salvaje', d => `${ficha(d)}${en(d)} (${rasgos(d)})${d.segunda ? '. Repite la captura fallida con su carta' : d.primero ? '. Es el que cuenta en la ruta' : d.repetido ? '. Ya tiene su línea evolutiva: la ruta sigue libre si no lo captura' : ''}`],
  captura: ['Captura', d => `${ficha(d)}${en(d)} (${rasgos(d)})${d.fuera ? '. OJO: la captura de esta ruta ya estaba gastada' : ''}`, d => d.fuera ? 'aviso-f' : 'captura'],
  no_capturado: ['No lo captura', d => `${ficha(d)}${en(d)}: ${RESULTADO[d.resultado] || d.resultado}`],
  obtenido: ['Pokémon nuevo en la partida', d => `${ficha(d)}${en(d)} (${rasgos(d)}). Origen: ${ORIGEN[d.origen]}`],
  muerte: [d => d.no_cuenta ? 'Muerte (no cuenta)' : 'Muerte', d => `${ficha(d)}${en(d)}${d.fuente === 'partida' ? ' (detectada al guardar)' : ''}${d.no_cuenta ? '. No quita vida: ' + NO_CUENTA[d.no_cuenta] : ''}`, d => d.no_cuenta ? '' : 'muerte'],
  muerto_pelea: ['Pelea un muerto', d => `${ficha(d)}${en(d)}. Ya había muerto y ha vuelto a combatir`, 'aviso-f'],
  ticket: ['Abre un ticket', d => d.texto, 'sesion'],
  sobrenivel: ['Supera el level cap', d => `${ficha(d)}${en(d)}. Ha combatido y el máximo era ${d.tope} (${d.lider})`, 'aviso-f'],
  inicial: ['Elige su inicial', d => `${ficha(d)}${en(d)} (${rasgos(d)})`, 'captura'],
  combate: ['Combate con entrenador', d => `${d.entrenadores ? d.entrenadores.join(' y ') : 'Rival'}${en(d)}: ${d.equipo.join(', ')}`],
  combate_fin: [d => d.lider ? 'Combate con líder' : 'Fin del combate', d => `${FINAL[d.resultado] || d.resultado}${en(d)}${d.entrenadores ? '. ' + d.entrenadores.join(' y ') : ''}`, d => d.resultado === 'perdido' ? 'muerte' : d.lider ? 'captura' : ['reinicio', 'cierre'].includes(d.resultado) ? 'aviso-f' : ''],
  objeto: [d => d.comprado ? 'Compra' : 'Objeto nuevo', d => `${d.nombre}${d.cantidad > 1 ? ' ×' + d.cantidad : ''}${en(d)}`],
  poke_balls: ['Primeras Poké Balls', d => `Tiene ${d.cantidad}${en(d)}. Desde aquí cuentan las capturas`, 'captura'],
  medalla: ['Medalla', d => `${d.nombres ? d.nombres.join(' y ') + '. ' : ''}Ya tiene ${d.total}${en(d)}`],
  reinicio: ['Reinicia la consola', d => d.tiempo_ahora === null || d.tiempo_ahora === undefined ? 'Volvió a la pantalla de título' : d.tiempo_ahora === d.tiempo_antes ? 'Volvió a su última partida guardada' : `Volvió atrás ${duracion(Math.max(0, d.tiempo_antes - d.tiempo_ahora))} de juego sin guardar`, 'sesion'],
  vidas_cambiadas: ['Vidas cambiadas', d => `De ${d.antes} a ${d.ahora}${d.de ? `: se la da ${d.de}` : ''}`], muerte_anulada: ['Muerte anulada', d => d.pokemon], muerte_restaurada: ['Muerte restaurada', d => d.pokemon],
  cofres_dados: ['Recibe cofres', d => `Un administrador le ha dado ${plural(d.cantidad, 'cofre', 'cofres')}`, 'captura'], cofre_abierto: ['Abre un cofre', d => `Le salen: ${d.cartas.join(', ')}`, 'captura'], carta_usada: [d => d.manual ? 'Carta que os toca aplicar' : 'Usa una carta', d => `${d.nombre}. ${d.resumen}`, d => d.manual ? 'aviso-f' : 'captura'],
  objetos_iniciales: ['Objetos iniciales', d => `Recibe: ${d.objetos.join(', ')}`, 'captura'],
  premios_dados: ['Recibe premios', d => d.carta ? `La carta «${d.carta}», de ${d.de}` : [d.cofres && plural(d.cofres, 'cofre', 'cofres'), d.tiradas && plural(d.tiradas, 'tirada de ruleta', 'tiradas de ruleta'), d.intercambios && plural(d.intercambios, 'wondertrade', 'wondertrades')].filter(Boolean).join(', ') + (d.por ? `, por ganar a ${d.por.join(', ')}` : d.medallas ? `, por ${plural(d.medallas, 'medalla nueva', 'medallas nuevas')}` : ', de un administrador'), 'captura'],
  ruleta: ['Gira la ruleta', d => `Le sale: ${d.premio}${d.resumen ? '. ' + d.resumen : ''}`, 'captura'], wondertrade: ['Wondertrade', d => `Da ${d.da} y recibe ${ficha(d)} (${rasgos(d)})`, 'captura'],
  partida_borrada: ['Borra la partida', d => `${d.quien === 'jugador' ? 'La borró el propio jugador' : 'La borró un administrador'}. Tenía ${tiempo(d.tiempo)} jugadas y ${plural(d.medallas, 'medalla', 'medallas')}`, 'aviso-f'],
  partida_editada: ['Partida cambiada por un administrador', d => `${d.cambios.join('. ')}${d.mas ? `. Y ${plural(d.mas, 'cambio', 'cambios')} más` : ''}.${d.motivo ? ` Motivo: ${d.motivo}` : ''}`, 'sesion'],
  partida_restaurada: ['Copia restaurada', d => `La del ${fecha(d.de)} (${tiempo(d.tiempo)} jugadas)`, 'sesion'], randomizado: [d => d.nombre ? 'ROM randomizada cargada' : 'ROM randomizada quitada', d => d.nombre || 'Juega con la ROM del locke', 'sesion'], jugador_reiniciado: ['Jugador reiniciado', () => 'Partidas, capturas y muertes borradas', 'sesion']
};
const GRUPOS = { todo: ['Todo', null], sesiones: ['Sesiones y guardados', ['sesion_inicio', 'sesion_cierre', 'sin_guardar', 'sesion_reanudada', 'partida_guardada', 'partida_borrada', 'partida_editada', 'partida_restaurada', 'reinicio']], encuentros: ['Salvajes y capturas', ['inicial', 'salvaje', 'captura', 'no_capturado', 'obtenido', 'poke_balls']], combates: ['Combates y medallas', ['combate', 'combate_fin', 'sobrenivel', 'medalla']], objetos: ['Objetos', ['objeto', 'poke_balls']], premios: ['Premios', ['objetos_iniciales', 'premios_dados', 'ruleta', 'wondertrade', 'cofres_dados', 'cofre_abierto', 'carta_usada']], muertes: ['Muertes', ['muerte', 'muerto_pelea', 'muerte_anulada', 'muerte_restaurada']] };
/** El detalle con su icono delante; el hueco se deja siempre para que los textos queden en columna. El equipo guardado va como 'Nombre nivel'. */
const iconoDe = ({ tipo, datos: d }) => (d.pokemon ? iconoPokemon(d.especie, d.pokemon) : tipo === 'objeto' ? iconoObjeto(d.objeto) : tipo === 'poke_balls' ? iconoObjeto(4)
  : tipo === 'medalla' ? d.nuevas && iconoMedalla(d.nuevas[0]) : (tipo === 'combate_fin' || tipo === 'combate') && d.entrenadores ? iconoEntrenador(d.entrenadores[0]) : null);
const conIcono = (e, texto, d = e.datos) => h('div', { class: 'suceso' }, h('span', { class: 'hueco' }, iconoDe(e)),
  h('div', {}, texto, d.equipo?.length > 0 && h('div', { class: 'equipo-i' }, d.equipo.map(m => iconoPokemon(0, m.replace(/ \d+$/, ''))))));
/** Lo que se lee de un suceso: [qué, detalle]. */
const describir = e => { const t = TIPOS[e.tipo] || [e.tipo, d => JSON.stringify(d)]; return [typeof t[0] === 'function' ? t[0](e.datos) : t[0], t[1](e.datos)]; };
const filtro = { jugador: '', grupo: 'todo' };

function registro() {
  const tb = h('tbody', { role: 'rowgroup' }), mas = h('button', { onclick: () => pedir('viejos') }, 'Ver anteriores'), vacio = h('p', { class: 'suave', hidden: true }, 'No hay nada registrado con este filtro.');
  let arriba = 0, abajo = Infinity, en_curso = false;
  const nick = id => jugadores.find(j => j.id === id)?.nick || '-';
  const cab = ['Cuándo', 'Jugador', 'Qué', 'Detalle'], suceso = e => { const t = TIPOS[e.tipo] || [], [que, detalle] = describir(e), c = typeof t[2] === 'function' ? t[2](e.datos) : t[2] || '';
    return fila(cab, [h('td', { class: 't num' }, fecha(e.momento)), h('strong', {}, nick(e.jugador)), que, conIcono(e, detalle)], c); };
  async function pedir(que) {
    if (en_curso) return; en_curso = true;
    try {
      let c = sb.from('eventos').select('*').order('id', { ascending: que === 'nuevos' }).limit(que === 'nuevos' ? 500 : 100);
      if (filtro.jugador) c = c.eq('jugador', filtro.jugador);
      if (GRUPOS[filtro.grupo][1]) c = c.in('tipo', GRUPOS[filtro.grupo][1]);
      if (que === 'nuevos') c = c.gt('id', arriba); if (que === 'viejos' && abajo < Infinity) c = c.lt('id', abajo);
      const { data, error } = await c; if (error) throw error;
      if (data.length) { const ids = data.map(x => x.id); arriba = Math.max(arriba, ...ids); abajo = Math.min(abajo, ...ids); if (data.some(e => !jugadores.some(j => j.id === e.jugador))) await cargar(); }
      if (que === 'nuevos') data.forEach(e => tb.prepend(suceso(e))); else { tb.append(...data.map(suceso)); mas.hidden = data.length < 100; }
      vacio.hidden = tb.children.length > 0;
    } catch (e) { console.error(e); } finally { en_curso = false; }
  }
  const cambio = () => { arriba = 0; abajo = Infinity; tb.replaceChildren(); pedir('viejos'); };
  cuerpo.replaceChildren(h('section', { class: 'panel' },
    h('div', { class: 'campos', style: 'margin-top:0' },
      h('label', {}, 'Jugador', h('select', { onchange: e => { filtro.jugador = e.target.value; cambio(); } }, h('option', { value: '' }, 'Todos'), jugadores.map(j => h('option', { value: j.id, selected: filtro.jugador === j.id }, j.nick)))),
      h('label', {}, 'Mostrar', h('select', { onchange: e => { filtro.grupo = e.target.value; cambio(); } }, Object.entries(GRUPOS).map(([k, g]) => h('option', { value: k, selected: filtro.grupo === k }, g[0])))),
      h('p', { class: 'suave' }, 'Se actualiza solo cada 5 segundos.')),
    tabla(cab, tb, 'reg'), vacio, mas));
  llamar('admin_refrescar').catch(() => {}).then(cambio);
  let n = 0; reloj = setInterval(() => { if (document.hidden) return; if (++n % 24 === 0) llamar('admin_refrescar').catch(() => {}); if (arriba) pedir('nuevos'); else cambio(); }, 5000);
}

/* ─────────── Clasificación ─────────── */
function verClasificacion() { clasificacion(cuerpo); reloj = setInterval(() => { if (!document.hidden) refrescar(); }, 30000); }

/* ─────────── Jugadores ─────────── */
const enlace = () => new URL('jugar.html', location.href).href;
const mostrarAlta = r => { const d = h('div', { class: 'aviso bien', role: 'status' }, h('p', {}, h('strong', {}, r.nick), ' ya puede entrar con la cuenta de Google ', h('strong', {}, r.correo), '.'),
  h('div', { class: 'fila' }, h('button', { class: 'chico', onclick: async e => { await navigator.clipboard.writeText(`Para jugar, entra en ${enlace()} con tu cuenta de Google ${r.correo}`); e.target.textContent = 'Copiado'; } }, 'Copiar mensaje para enviarle'), h('button', { class: 'chico', onclick: () => d.remove() }, 'Cerrar'))); cuerpo.before(d); };

const num = x => h('td', { class: 'num' }, x);
const JUG = ['Jugador', 'Quedan', 'Vidas totales', 'Muertes', 'Medallas', 'Tiempo', 'Último guardado', ''], MUE = ['Pokémon', 'Ruta', 'Cuándo', ''], PAR = ['Cuándo', 'Tiempo de juego', 'Medallas', 'Avisos', ''];
function verJugadores() {
  if (detalle) return verDetalle();
  cuerpo.replaceChildren(
    h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); const f = e.target, r = await hacer('admin_crear_jugador', { nick: f.nick.value, correo: f.correo.value, vidas: f.vidas.value }); if (r) mostrarAlta(r); } },
      h('h2', {}, 'Dar de alta a un jugador'),
      h('div', { class: 'campos' }, h('label', {}, 'Nombre', h('input', { name: 'nick', required: true, maxLength: 20, minLength: 2, autocomplete: 'off' })),
        h('label', {}, 'Correo de Google', h('input', { name: 'correo', type: 'email', required: true, maxLength: 254, autocomplete: 'off', spellcheck: false })),
        h('label', {}, 'Vidas', h('input', { name: 'vidas', type: 'number', min: 0, max: 999, value: cfg.vidas_iniciales })), h('button', { class: 'principal' }, 'Dar de alta'))),
    h('section', { class: 'panel' }, h('h2', {}, plural(jugadores.length, 'jugador', 'jugadores')),
      jugadores.length ? tabla(JUG, jugadores.map(j => fila(JUG, [[h('strong', {}, j.nick), !j.activo && h('span', { class: 'eti rojo' }, 'Desactivado'), j.sinRan && h('span', { class: 'eti oro' }, 'Sin randomizar'), j.p?.jugando && h('span', { class: 'eti verde' }, 'Jugando')].filter(Boolean),
        num(j.p?.vidas ?? '-'), editorVidas(j), num(j.p?.muertes ?? '-'), num(j.medallas), num(tiempo(j.tiempo)), hace(j.ultimo_guardado),
        h('button', { class: 'chico', 'aria-label': 'Ver ficha de ' + j.nick, onclick: () => { detalle = j.id; marco(); } }, 'Ver ficha')]))) : h('p', { class: 'suave' }, 'Todavía no hay nadie dado de alta.')));
}
const editorVidas = j => h('form', { class: 'fila', onsubmit: e => { e.preventDefault(); hacer('admin_vidas', { jugador: j.id, vidas: e.target.v.value }, `Vidas de ${j.nick} actualizadas.`); } },
  h('input', { name: 'v', type: 'number', min: 0, max: 999, value: j.vidas, style: 'width:5rem;min-height:32px;padding:.2rem .5rem', 'aria-label': 'Vidas de ' + j.nick }), h('button', { class: 'chico' }, 'Poner'));

/** ran: su fila de `randomizados`. empezada: ya tiene partida. recordada: este navegador tiene la ROM del locke. */
function panelRandomizado(j, ran, empezada, recordada) {
  const est = h('p', { class: 'suave', role: 'status' }), boton = h('button', { class: 'principal' }, ran ? 'Cambiar por esta' : 'Cargar');
  const enviar = async e => {
    e.preventDefault(); const f = e.target; boton.disabled = true; est.className = 'suave';
    try {
      await cargarRandomizado({ jugador: j.id, sha: cfg.rom_sha256, nueva: f.nueva.files[0], base: f.base?.files[0], perfil: cfg.perfil, progreso: t => { est.textContent = t; } });
      await cargar(); marco(); avisar(`${j.nick} ya tiene su ROM randomizada.`);
    } catch (x) { est.className = 'aviso mal'; est.textContent = x.message; boton.disabled = false; }
  };
  const archivo = (t, name) => h('label', {}, t, h('input', { type: 'file', name, accept: EXTENSIONES, required: true }));
  const falta = ran && !ran.archivo;
  return h('section', { class: 'panel' }, h('h2', {}, 'ROM randomizada'),
    ran ? [h('p', { class: 'correo' }, ran.nombre, h('span', { class: 'eti ' + (falta ? 'rojo' : 'verde') }, falta ? 'Falta cargarla otra vez' : 'Cargada')), h('p', { class: 'suave' }, `Parche de ${mb(ran.bytes)}, del ${fecha(ran.momento)}.`)]
      : h('p', {}, 'No tiene: juega con la ROM del locke tal cual.'),
    ran && ran.base !== cfg.rom_sha256 && h('div', { class: 'aviso mal' }, 'Se hizo con otra ROM del locke. No podrá jugar hasta que cargues una nueva.'),
    !cfg.rom_sha256 ? h('p', { class: 'suave' }, 'Antes hay que elegir la ROM del locke en «Ajustes del locke».')
      : empezada && !falta ? h('p', { class: 'suave' }, 'Con la partida empezada no se puede cambiar. Para hacerlo, borra antes su partida.')
      : h('form', { onsubmit: enviar }, h('p', { class: 'suave' }, falta && empezada ? 'Tiene que ser exactamente la misma que tenía.' : 'Elige la ROM ya randomizada, hecha a partir de la del locke. No se sube: solo se guardan los cambios. Conserva el archivo por si hay que volver a cargarla.'),
        h('div', { class: 'campos' }, archivo('ROM randomizada', 'nueva'), !recordada && archivo('ROM del locke, sin randomizar', 'base')),
        h('div', { class: 'fila' }, boton, ran && !empezada && h('button', { type: 'button', class: 'peligro', onclick: () => { if (confirm(`${j.nick} jugará con la ROM del locke sin randomizar. ¿Quitársela?`)) hacer('admin_quitar_randomizado', { jugador: j.id }, 'ROM randomizada quitada.'); } }, 'Quitar')), est));
}

async function verDetalle() {
  const id = detalle, j = jugadores.find(x => x.id === id); if (!j) { detalle = null; return verJugadores(); }
  cuerpo.replaceChildren(h('p', {}, 'Cargando…'));
  const [mu, pa, ran, rom, premios] = await Promise.all([todo(() => sb.from('muertes').select('*').eq('jugador', id).order('id')), todo(() => sb.from('partidas').select('*').eq('jugador', id).order('orden', { ascending: false })),
    sb.from('randomizados').select('*').eq('jugador', id).maybeSingle().then(r => r.data), leerRom(), premiosDe(j)]);
  if (detalle !== id) return;
  const hecho = async t => { await cargar(); marco(); avisar(t); };
  const bajar = async p => { try { const { datos } = await llamar('admin_descargar', { partida: p.id }); const b = await new Response(new Blob([deB64(datos)]).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
    const a = h('a', { href: URL.createObjectURL(b), download: `${j.nick}-${p.momento.slice(0, 16).replace(/[:T]/g, '-')}.sav` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } catch (e) { avisar(e.message, true); } };
  cuerpo.replaceChildren(
    h('p', {}, h('button', { class: 'chico', onclick: () => { detalle = null; marco(); } }, 'Volver a jugadores')),
    h('section', { class: 'panel' }, h('h2', {}, j.nick), h('p', { class: 'suave' }, `${plural(j.medallas, 'medalla', 'medallas')}, ${tiempo(j.tiempo)} jugadas, último guardado ${hace(j.ultimo_guardado)}.`), h('p', { class: 'suave correo' }, 'Entra con ' + (j.correo || 'un correo sin poner')),
      h('div', { class: 'fila' },
        h('button', { onclick: () => { filtro.jugador = id; filtro.grupo = 'todo'; vista = 'registro'; marco(); } }, 'Ver su registro'),
        h('button', { onclick: async () => { const correo = prompt(`Correo de Google con el que entrará ${j.nick}. El anterior dejará de servir y, si está jugando, se le cerrará el juego.`, j.correo || ''); if (correo && correo.trim() !== j.correo) { const r = await hacer('admin_correo', { jugador: id, correo }); if (r) mostrarAlta(r); } } }, 'Cambiar correo'),
        h('button', { onclick: () => hacer('admin_activar', { jugador: id, activo: !j.activo }, j.activo ? 'Jugador desactivado.' : 'Jugador activado.') }, j.activo ? 'Desactivar' : 'Activar'),
        pa.length > 0 && h('button', { class: 'peligro', onclick: () => { if (confirm(`Se borrarán para siempre las partidas guardadas de ${j.nick} y empezará el juego de nuevo. Sus muertes seguirán contando. ¿Seguir?`)) hacer('admin_borrar_partida', { jugador: id }, 'Partida borrada.'); } }, 'Borrar partida'),
        h('button', { class: 'peligro', onclick: () => { if (confirm(`Se borrarán para siempre las partidas, capturas y muertes de ${j.nick}, y empezará de cero. ¿Seguir?`)) hacer('admin_reiniciar', { jugador: id }, 'Jugador reiniciado.'); } }, 'Empezar de cero'),
        h('button', { class: 'peligro', onclick: async () => { if (prompt(`Se borrará para siempre a ${j.nick} con todo su registro. Escribe su nombre para confirmar.`) === j.nick) { detalle = null; hacer('admin_borrar', { jugador: id }, 'Jugador borrado.'); } } }, 'Borrar jugador'))),
    panelRandomizado(j, ran, pa.length > 0, rom?.sha === cfg.rom_sha256),
    panelEditar(j, pa[0], cfg, { abrir: () => { const donde = cuerpo; abrirEditor(donde, j, pa[0], cfg, { volver: verDetalle, hecho }); }, hecho }),
    premios,
    h('section', { class: 'panel' }, h('h2', {}, 'Muertes'), mu.length ? tabla(MUE, mu.map(m => fila(MUE, [[h('span', { class: 'poke' }, `${m.especie_nombre} Nv. ${m.nivel ?? '?'}`), m.anulada && h('span', { class: 'eti' }, 'Anulada: no quita vida')].filter(Boolean), m.ruta || '-', num(fecha(m.momento)),
      h('button', { class: 'chico', onclick: () => hacer('admin_muerte', { muerte: m.id, anulada: !m.anulada }) }, m.anulada ? 'Volver a contar' : 'Anular')], m.anulada ? 'muerto' : ''))) : h('p', { class: 'suave' }, 'Ninguna por ahora.')),
    h('section', { class: 'panel' }, h('h2', {}, 'Partidas guardadas'), h('p', { class: 'suave' }, 'Se conservan las 3 últimas. Si restauras una, el jugador seguirá desde ella la próxima vez que entre.'),
      pa.length ? tabla(PAR, pa.map((p, i) => fila(PAR, [h('td', { class: 'num' }, fecha(p.momento), i === 0 && h('span', { class: 'eti verde' }, 'Actual')), num(tiempo(p.tiempo)), num(p.medallas), p.avisos.map(a => AVISOS[a] || a).join('; ') || '-',
        h('div', { class: 'fila' }, h('button', { class: 'chico', onclick: () => bajar(p) }, 'Descargar .sav'), i > 0 && h('button', { class: 'chico', onclick: () => { if (confirm(`${j.nick} volverá a la partida del ${fecha(p.momento)}. Si está jugando, se le cerrará el juego. ¿Restaurar?`)) hacer('admin_restaurar', { partida: p.id }, 'Copia restaurada.'); } }, 'Restaurar'))]))) : h('p', { class: 'suave' }, 'Todavía no ha guardado.')));
}

/* ─────────── Tickets ─────────── */
let ticketsResueltos = false;   // qué lista se está viendo
const TIC = ['Jugador', 'Descripción', 'Su partida', 'Cuándo', ''];
/** De qué navegador es, en corto. Entero sale al pasar por encima. */
const navegadorDe = n => { const cual = /Edg\//.test(n) ? 'Edge' : /OPR\//.test(n) ? 'Opera' : /Firefox|FxiOS/.test(n) ? 'Firefox' : /Chrome|CriOS/.test(n) ? 'Chrome' : /Safari/.test(n) ? 'Safari' : 'Otro navegador';
  const donde = /Android/.test(n) ? 'Android' : /iPhone|iPad/.test(n) ? 'iOS' : /Windows/.test(n) ? 'Windows' : /Mac OS/.test(n) ? 'Mac' : /Linux/.test(n) ? 'Linux' : ''; return cual + (donde && ' en ' + donde); };
function verTickets() {
  const lista = h('div', {}, h('p', { class: 'suave' }, 'Cargando…')); let marca = null;
  async function pintar() {
    const resueltos = ticketsResueltos; let l;
    try { l = await todo(() => sb.from('tickets').select('*').order('id', { ascending: false })); } catch { if (marca === null) lista.replaceChildren(h('p', { class: 'suave' }, 'No se han podido leer los tickets.')); return; }
    if (resueltos !== ticketsResueltos) return;
    l = l.filter(t => !!t.resuelto === resueltos);
    const nueva = resueltos + ':' + l.map(t => t.id); if (nueva === marca) return; marca = nueva;   // sin cambios no se toca, para no quitar el foco
    lista.replaceChildren(l.length ? tabla(TIC, l.map(t => { const d = t.datos, nick = jugadores.find(j => j.id === t.jugador)?.nick || '-';
      return fila(TIC, [h('strong', {}, nick), h('div', { class: 'escrito' }, t.texto),
        h('div', { title: d.navegador }, [d.ruta, plural(d.medallas ?? 0, 'medalla', 'medallas'), `${tiempo(d.tiempo ?? 0)} jugadas`, d.jugando ? 'escrito jugando' : 'escrito sin jugar', navegadorDe(d.navegador || '')].filter(Boolean).join(', ')), fecha(t.momento),
        h('button', { class: 'chico', 'aria-label': `${resueltos ? 'Volver a abrir' : 'Marcar como resuelto'} el ticket de ${nick}`, onclick: async e => { e.target.disabled = true;
          try { await llamar('admin_ticket', { ticket: t.id, resuelto: !resueltos }); await pintar(); elegir.focus(); avisar(resueltos ? 'Ticket abierto de nuevo.' : 'Ticket resuelto.'); } catch (x) { avisar(x.message, true); e.target.disabled = false; } } }, resueltos ? 'Volver a abrir' : 'Marcar como resuelto')]); }))
      : h('p', { class: 'suave' }, resueltos ? 'Ninguno resuelto todavía.' : 'No hay tickets pendientes.'));
  }
  const elegir = h('select', { onchange: () => { ticketsResueltos = elegir.value === 'si'; pintar(); } }, h('option', { value: 'no', selected: !ticketsResueltos }, 'Pendientes'), h('option', { value: 'si', selected: ticketsResueltos }, 'Resueltos'));
  cuerpo.replaceChildren(h('section', { class: 'panel' }, h('div', { class: 'campos', style: 'margin-top:0' }, h('label', {}, 'Mostrar', elegir), h('p', { class: 'suave' }, 'Al jugador se le contesta fuera de la web.')), lista));
  pintar(); reloj = setInterval(() => { if (!document.hidden) pintar(); }, 15000);
}

/* ─────────── Ajustes ─────────── */
function ajustes() {
  const est = h('p', { class: 'suave', role: 'status' }), sel = h('select', { name: 'perfil' }, h('option', { value: '' }, 'Elige el juego'), Object.entries(PERFILES).map(([k, p]) => h('option', { value: k, selected: cfg.perfil === k }, p.nombre)));
  let rom = null, archivo;
  const elegir = async e => { const f = e.target.files[0]; if (!f) return; est.textContent = 'Calculando la huella de la ROM…';
    try { const b = await f.arrayBuffer(), c = codigoRom(new Uint8Array(b)); rom = { rom_sha256: await huella(b), rom_nombre: f.name }; archivo = f; const p = perfilPorCodigo(c); if (p) sel.value = p;
      est.textContent = p ? `ROM leída (código ${c}, ${PERFILES[p].nombre}). Pulsa «Guardar ajustes» para usarla.` : `No reconozco el código «${c}». Elige a mano en qué juego está basada.`; } catch (x) { est.textContent = 'No se ha podido leer: ' + x.message; } };
  cuerpo.replaceChildren(h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); const f = e.target;
    if (rom && !sel.value) return avisar('Elige en qué juego está basada la ROM.', true);
    if (rom && cfg.rom_sha256 && rom.rom_sha256 !== cfg.rom_sha256 && jugadores.some(j => j.ultimo_guardado) && !confirm('Ya hay partidas empezadas con la ROM anterior y todos tendrán que usar la nueva. ¿Cambiarla?')) return;
    const r = await hacer('admin_config', { titulo: f.titulo.value, vidas_iniciales: f.vidas_iniciales.value, muertes_desde: f.muertes_desde.value, muertes_hasta_liga: f.muertes_hasta_liga.checked, ...(sel.value && { perfil: sel.value }), turbo: f.turbo.checked, ver_pokemon: f.ver_pokemon.checked, bloquear_sin_vidas: f.bloquear_sin_vidas.checked, abierto: f.abierto.checked, ...rom }, 'Ajustes guardados.'); if (r) $('#titulo').textContent = cfg.titulo;
    if (r && rom) await recordarRom({ archivo: new Blob([archivo]), nombre: archivo.name, sha: rom.rom_sha256 });
    if (r && rom && sabeLeerRom(sel.value)) try { await mandarDatos(new Uint8Array(await archivo.arrayBuffer()), sel.value, rom.rom_sha256); } catch (x) { console.error(x); } } },   // para no volver a pedirla al cargar randomizados
    h('h2', {}, 'Ajustes del locke'),
    h('div', { class: 'campos' }, h('label', {}, 'Título', h('input', { name: 'titulo', value: cfg.titulo, maxLength: 60, required: true })), h('label', {}, 'Vidas de los jugadores nuevos', h('input', { name: 'vidas_iniciales', type: 'number', min: 0, max: 999, value: cfg.vidas_iniciales, required: true }))),
    h('h3', {}, 'ROM del locke'), h('p', {}, cfg.rom_nombre ? ['Ahora se juega con ', h('strong', {}, cfg.rom_nombre), '.'] : 'Aún no hay ninguna elegida.', ' El archivo no se sube: solo se guarda su huella para comprobar que todos usan la misma.'),
    h('div', { class: 'campos' }, h('label', {}, 'Archivo de la ROM', h('input', { type: 'file', accept: EXTENSIONES, onchange: elegir })), h('label', {}, 'Juego en el que está basada', sel)), est,
    h('h3', {}, 'Reglas'),
    h('div', { class: 'campos' }, h('label', {}, 'Las muertes quitan vida', h('select', { name: 'muertes_desde' }, Array.from({ length: 9 }, (_, n) => h('option', { value: n, selected: (cfg.muertes_desde ?? 1) === n }, n ? `Desde que tienen ${plural(n, 'medalla', 'medallas')}` : 'Desde el principio'))))),
    [['abierto', 'Los jugadores pueden entrar a jugar'], ['turbo', 'Permitir el botón de turbo'], ['ver_pokemon', 'Que los jugadores vean los IV y EV de sus Pokémon mientras juegan'], ['bloquear_sin_vidas', 'No dejar jugar a quien se quede sin vidas'], ['muertes_hasta_liga', 'Al pasarse la liga, las muertes dejan de quitar vida']].map(([k, t]) => h('label', { class: 'marca' }, h('input', { type: 'checkbox', name: k, checked: cfg[k] }), h('span', {}, t))),
    h('button', { class: 'principal' }, 'Guardar ajustes')),
  h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); const v = e.target.v.value; if (confirm(`Todos los jugadores pasarán a tener ${v} vidas totales. ¿Seguir?`)) hacer('admin_vidas_todos', { vidas: v }, 'Vidas actualizadas para todos.'); } },
    h('h3', {}, 'Cambiar las vidas de todos a la vez'), h('div', { class: 'campos' }, h('label', {}, 'Vidas totales', h('input', { name: 'v', type: 'number', min: 0, max: 999, value: cfg.vidas_iniciales, required: true })), h('button', {}, 'Aplicar a todos'))),
  panelIniciales(), panelFondos(avisar), panelConfiguracion(cfg, cfg.titulo, async t => { await cargar(); marco(); avisar(t); }), panelExportar(), panelNuevo());
}

function panelIniciales() {
  const cab = [h('h3', {}, 'Objetos con los que se empieza'), h('p', { class: 'suave' }, 'Cada jugador los recibe solo, una vez por partida: guarda por primera vez, cierra el juego y al volver a entrar los tiene en la mochila. También los recibirán las partidas ya empezadas que aún no los tengan.')];
  const objetos = objetosDe(cfg.perfil);
  if (!objetos.size) return h('section', { class: 'panel' }, cab, h('p', { class: 'suave' }, cfg.perfil ? 'En este juego no se pueden dar objetos.' : 'Antes hay que elegir la ROM del locke.'));
  const lista = editorObjetos(objetos, cfg.objetos_iniciales, { filas: 20, cantidad: 999 }), faltan = (cfg.objetos_iniciales || []).filter(o => !o.l && bolsilloDe(cfg.perfil, o.n) === null).map(o => nombreObjeto(o.n));   // de un locke con otro juego
  if (faltan.length) cab.push(h('div', { class: 'aviso mal' }, `En este juego no se pueden dar: ${faltan.join(', ')}. Se dan los demás. Cámbialos o quítalos.`));
  return h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); let l; try { l = lista.lee(true); } catch (x) { return avisar(x.message, true); } hacer('admin_config', { objetos_iniciales: l }, 'Objetos iniciales guardados.'); } }, cab, lista.nodos, listaObjetos(objetos, cfg.perfil), h('div', { class: 'fila iniciales' }, h('button', { class: 'principal' }, 'Guardar objetos')));
}
function panelExportar() {
  const est = h('p', { class: 'suave', role: 'status' }), base = h('input', { type: 'file', accept: EXTENSIONES }), campo = h('div', { class: 'campos', hidden: true }, h('label', {}, 'ROM del locke, para incluir las ROM randomizadas', base));
  // Solo se pide si hay ROM randomizadas y este navegador no recuerda la del locke
  Promise.all([sb.from('randomizados').select('base').limit(1), leerRom()]).then(([{ data }, rom]) => { campo.hidden = !data?.length || rom?.sha === data[0].base; });
  const botones = [], bajar = cuales => async () => {
    botones.forEach(b => b.disabled = true); est.className = 'suave';
    try {
      await cargar();
      const r = await exportar(cuales, { titulo: cfg.titulo, lista: jugadores, describir, base: base.files[0], progreso: t => { est.textContent = t; } });
      est.textContent = r.archivos ? 'Descarga lista.' : 'No hay nada que exportar.';
      if (r.faltan.length) { est.className = 'aviso mal'; est.textContent += ` Falta la ROM randomizada de ${r.faltan.join(', ')}: su parche no está en el servidor o se hizo con otra ROM.`; }
    } catch (e) { est.className = 'aviso mal'; est.textContent = e.message; } finally { botones.forEach(b => b.disabled = false); }
  };
  botones.push(h('button', { class: 'principal', onclick: bajar(Object.keys(PARTES)) }, 'Descargar todo'), ...Object.entries(PARTES).map(([k, t]) => h('button', { onclick: bajar([k]) }, t)));
  return h('section', { class: 'panel' }, h('h3', {}, 'Exportar los datos'), h('p', { class: 'suave' }, 'Todo junto o por partes. Lleva los correos y las partidas de los jugadores: guárdalo en un sitio privado.'), campo, h('div', { class: 'fila' }, botones), est);
}
function panelNuevo() {
  const nuevo = async () => {
    const t = prompt(`Se borrarán para siempre los ${jugadores.length} jugadores con sus cuentas, partidas, ROM randomizadas y todo el registro. No se puede deshacer.\n\nSi quieres conservar algo, cancela y expórtalo antes.\n\nPara seguir, escribe el título del locke: ${cfg.titulo}`);
    if (t === null) return;
    const r = await hacer('admin_nuevo_locke', { confirmar: t.trim() }); if (!r) return;
    await olvidarRom(); filtro.jugador = ''; avisar(`Todo limpio: ${plural(r.jugadores, 'jugador borrado', 'jugadores borrados')}. Elige la ROM del nuevo locke.`);
  };
  return h('section', { class: 'panel' }, h('h3', {}, 'Empezar otro locke'), h('p', { class: 'suave' }, 'Borra jugadores, partidas, ROM randomizadas y registro. Se conservan los administradores, las cartas, la ruleta y los ajustes, menos la ROM, que hay que elegir de nuevo.'),
    h('button', { class: 'peligro', onclick: nuevo }, 'Borrar todo y empezar otro'));
}
