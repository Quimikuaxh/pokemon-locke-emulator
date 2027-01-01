import { sb, llamar, despedir, sesionActual, salir } from './api.js';
import { $, h, pie, hace, plural, flujo } from './util.js';
import { entrada, menu } from './acceso.js';
import { leerRom, recordarRom, olvidarRom, huella } from './almacen.js';
import { montarRom } from './randomizado.js';
import { arrancar } from './emulador.js';
import { Rastreador } from './nucleo/rastreador.js';
import { leerDatosRom, leerNiveles, sabeLeerRom } from './nucleo/rom.js';
import { conTope, topeDe } from './nucleo/tope.js';
import { nombreEspecie, nombreLugar } from './nucleo/pk.js';
import { nombreEntrenador } from './nucleo/entrenadores.js';
import { analizarPartida, PERFILES } from './nucleo/partida.js';
import { consolaDe, EXTENSIONES } from './nucleo/juegos/index.js';
import { ponerHabilidades } from './nucleo/gen3.js';
import { crearPar, recibirLlave, cifrar, descifrar } from './nucleo/cifrado.js';
import { crearAvisos, crearTope } from './avisos.js';
import { crearMandos } from './mandos.js';
import { panelCofres } from './cofres.js';
import { abrirMisPokemon } from './mis-pokemon.js';
import { panelOverlay } from './overlay.js';
import { panelTicket, abrirTicket } from './ticket.js';

pie();
const app = $('#app');
empezar();

async function empezar(aviso) {
  sb.from('publico_config').select('titulo').maybeSingle().then(({ data }) => { if (data) { $('#titulo').textContent = data.titulo; document.title = data.titulo + ' · Jugar'; } });
  if (!await sesionActual()) return app.replaceChildren(entrada({ titulo: 'Entrar a jugar', texto: 'Entra con la cuenta de Google cuyo correo diste a los administradores.', alEntrar: () => elegirRom(), aviso }));
  elegirRom(aviso);
}

// Solo entonces se cierra la sesión: un administrador que no juega también recibe el código 'entrar', y perdería la del panel
const caducada = e => e.codigo === 'entrar' && e.estado === 401;

async function elegirRom(aviso) {
  menu().catch(console.error);
  const guardada = await leerRom();
  const err = h('div', { class: 'aviso mal', role: 'alert', hidden: !aviso }, aviso || '');
  const progreso = h('p', { class: 'suave', role: 'status' });
  const botones = [];
  const usar = async (archivo, sha) => {
    err.hidden = true; botones.forEach(b => b.disabled = true);
    try {
      progreso.textContent = 'Comprobando la ROM…';
      let buf = await archivo.arrayBuffer();
      sha ||= await huella(buf);
      progreso.textContent = 'Conectando…';
      const par = await crearPar(), p = await llamar('iniciar', { rom: sha, navegador: navigator.userAgent, publica: par.publica });
      const llave = await recibirLlave(par.privada, p.entrega, p.sesion);
      if (!guardada || guardada.sha !== sha) await recordarRom({ archivo: new Blob([buf]), nombre: archivo.name || 'ROM', sha });
      let rom;
      try { rom = await montarRom(new Uint8Array(buf), p.randomizado, llave, p.sesion, t => { progreso.textContent = t; }); }
      catch (e) { despedir('cerrar', { sesion: p.sesion }); throw e; }
      buf = null;                                // con las dos en memoria, un móvil puede quedarse corto
      const sitio = [rom]; rom = null;
      await jugar(sitio, p, llave);
    } catch (e) {
      console.error(e);
      if (e.codigo === 'rom' && guardada) await olvidarRom();
      if (caducada(e)) { await salir(); return empezar(e.message); }
      err.textContent = e.message; err.hidden = false; progreso.textContent = ''; botones.forEach(b => b.disabled = false);
    }
  };
  const borrar = h('button', { class: 'chico peligro', onclick: async () => {
    if (!confirm('Se borrará para siempre tu partida guardada y empezarás el juego de nuevo. Tus muertes y las rutas donde ya salió un salvaje seguirán contando, y los administradores lo verán. ¿Borrarla?')) return;
    err.hidden = true; botones.forEach(b => b.disabled = true);
    try { await llamar('borrar_partida', {}); progreso.textContent = 'Partida borrada. La próxima vez empezarás de cero.'; }
    catch (e) { if (caducada(e)) { await salir(); return empezar(e.message); } err.textContent = e.message; err.hidden = false; }
    finally { botones.forEach(b => b.disabled = false); }
  } }, 'Borrar mi partida');
  botones.push(borrar);
  const input = h('input', { type: 'file', accept: EXTENSIONES, hidden: true, onchange: () => input.files[0] && usar(input.files[0]) });
  if (guardada) botones.push(h('button', { class: 'principal', onclick: () => usar(guardada.archivo, guardada.sha) }, 'Continuar con ' + guardada.nombre));
  botones.push(h('button', { class: guardada ? '' : 'principal', onclick: () => input.click() }, guardada ? 'Elegir otro archivo' : 'Elegir archivo'));
  const alFallar = async e => { if (!caducada(e)) return false; await salir(); await empezar(e.message); return true; };
  const cofres = panelCofres(alFallar); cofres.cargar();
  app.replaceChildren(h('div', { class: 'antes' }, h('section', { class: 'panel' },
    h('h2', {}, 'Elige la ROM del locke'),
    h('p', {}, 'Es el archivo de tu copia del juego. Se queda en tu navegador: no se sube a ningún sitio. Tiene que ser exactamente la misma que han elegido los administradores.'),
    err, h('div', { class: 'fila', style: 'margin-top:1rem' }, botones.filter(b => b !== borrar), input), progreso,
    h('ul', { class: 'suave' }, h('li', {}, 'Tu partida se guarda en el servidor cuando guardas dentro del juego.'), h('li', {}, 'Se registran tus sesiones, encuentros, capturas y muertes para los administradores.')),
    h('div', { class: 'fila' }, borrar)), cofres.nodo, panelOverlay(alFallar), panelTicket(alFallar)));
}

const resumen = b => { const u = new Uint32Array(b.buffer, b.byteOffset, b.byteLength >> 2); let a = 0x811C9DC5, c = 7; for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 0x01000193); c = (Math.imul(c, 31) + u[i]) | 0; } return a + ':' + c; };
const uid = () => crypto.randomUUID();

async function jugar(sitio, p, llave) {
  document.body.classList.add('jugando');
  const maquina = consolaDe(p.perfil), gba = maquina.id === 'gba';
  // En móviles y tabletas: botones en pantalla y los ajustes en un desplegable, para dejar sitio al juego
  const tactil = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('tactil', tactil);
  const caja = h('div', { id: 'juego' }), telon = h('div', { class: 'telon' }, 'Arrancando el juego…');
  const vidas = h('b', { class: 'num' }), vidasTxt = h('span', { class: 'suave' }), estado = h('div', { class: 'estado', role: 'status' }), red = h('div', { class: 'estado mal', hidden: true, role: 'status' });
  const turbo = p.turbo && h('button', { 'aria-pressed': 'false', onclick: () => {
    const si = turbo.getAttribute('aria-pressed') !== 'true'; turbo.setAttribute('aria-pressed', String(si)); turbo.textContent = si ? 'Quitar turbo' : 'Turbo'; juego.turbo(si); juego.enfocar();
  } }, 'Turbo');
  const consola = h('div', { class: 'consola' + (maquina.xy ? '' : ' apaisada') }, caja, telon);
  const avisar = crearAvisos(consola, () => juego?.enfocar());
  const verTope = crearTope(consola, () => juego?.enfocar());
  const nivel = h('output', { class: 'num', 'aria-hidden': 'true' });
  const volumen = h('input', { id: 'volumen', type: 'range', min: 0, max: 100, step: 5, oninput: () => { juego.volumen(volumen.value / 100); pintarVolumen(); }, onpointerup: () => juego.enfocar() });
  const pintarVolumen = () => { nivel.textContent = volumen.value === '0' ? 'Sin sonido' : volumen.value + '\u00a0%'; };
  const completa = consola.requestFullscreen && h('button', { onclick: () => document.fullscreenElement ? document.exitFullscreen() : (tactil ? mesa : consola).requestFullscreen().then(() => juego.enfocar(), () => avisar({ titulo: 'No se ha podido poner la pantalla completa', texto: 'Prueba con la del navegador (F11).', tipo: 'mal' })) }, 'Pantalla completa');
  const ajustes = h('fieldset', { class: 'ajustes', disabled: true },
    h('div', { class: 'volumen' }, h('label', { for: 'volumen' }, 'Volumen'), nivel, volumen),
    h('button', { onclick: () => juego.abrirControles() }, 'Controles'), completa, turbo, p.ver_pokemon && h('button', { onclick: () => misPokemon() }, 'Mis Pokémon'), h('button', { onclick: () => ticket() }, 'Abrir un ticket'));
  const mandos = tactil && crearMandos((n, si) => juego?.pulsar(n, si), maquina.xy);
  const abrir = si => { mandos.soltar(); opciones.classList.toggle('abiertas', si); desplegar.setAttribute('aria-expanded', String(si)); };
  const desplegar = tactil && h('button', { class: 'desplegar', 'aria-expanded': 'false', 'aria-controls': 'opciones', onclick: () => abrir(!opciones.classList.contains('abiertas')) }, 'Ajustes');
  const opciones = h('div', { id: 'opciones', class: 'opciones' }, ajustes, h('button', { class: 'cerrar', onclick: () => terminar() }, 'Cerrar el juego'));
  const mesa = h('div', { class: 'mesa' }, consola, h('aside', { class: 'mando' },
    h('h2', {}, p.nick), h('div', { class: 'vidas', style: 'margin:.5rem 0' }, vidas, vidasTxt), desplegar, h('hr'), estado, red,
    h('p', { class: 'suave consejo' }, 'Guarda siempre desde el menú del propio juego.'),
    opciones), mandos && mandos.nodo);
  app.replaceChildren(mesa);

  const ponerVidas = r => { if (r.vidas === undefined) return; vidas.textContent = r.vidas; vidasTxt.textContent = (r.vidas === 1 ? 'vida' : 'vidas') + ' de ' + r.vidas_max; };
  ponerVidas(p);
  let guardado = null, subiendo = false, pendiente = false, aMedias = false, fin = false;
  const pintarEstado = () => {
    if (aMedias) { estado.className = 'estado subir'; estado.textContent = 'El juego está guardando. No cierres la página.'; return; }
    estado.className = 'estado ' + (subiendo || pendiente ? 'subir' : guardado ? 'bien' : '');
    estado.textContent = subiendo || pendiente ? 'Enviando la partida al servidor. No cierres la página.' : guardado ? 'Partida guardada en el servidor ' + hace(guardado) + '.' : p.partida ? 'Partida cargada. Aún no has guardado en esta sesión.' : 'Partida nueva. Aún no has guardado.';
  };
  pintarEstado();

  const inicial = p.partida ? await flujo(await descifrar(llave, p.partida, p.sesion, 'bajar'), new DecompressionStream('gzip')) : null;
  const cargada = inicial && analizarPartida(inicial, p.perfil);
  let topes = null, datosRom = null;
  try { topes = leerNiveles(sitio[0], p.perfil, conTope(p.perfil)); } catch (e) { console.error(e); }   // sin ellos se juega igual, sin level cap
  if ((p.ver_pokemon || gba) && sabeLeerRom(p.perfil)) try { datosRom = leerDatosRom(sitio[0], p.perfil); if (gba && cargada?.valida) ponerHabilidades(datosRom, [...cargada.equipo, ...cargada.cajas]); } catch (e) { console.error(e); }   // sin ellos no se ve el nivel de los de las cajas
  let juego;
  try { juego = await arrancar({ contenedor: caja, consola: maquina.id, rom: sitio.pop(), partida: inicial, turbo: p.turbo }); }
  catch (e) { telon.replaceChildren(h('div', {}, 'No se ha podido arrancar el juego: ' + e.message)); despedir('cerrar', { sesion: p.sesion }); throw e; }
  telon.remove();
  volumen.value = Math.round(juego.volumen() * 20) * 5; pintarVolumen(); ajustes.disabled = false;

  /* ── Sucesos ── */
  let cola = [], enviando = false, ultimoEnvio = Date.now(), enOverlay = null;   // enOverlay: el equipo que ya enseña su overlay de OBS
  let contaba = null, quitarRuta = () => {};
  const rastro = new Rastreador({ propios: p.propios, especies: p.especies, muertos: p.muertos, perdonados: p.perdonados, reglas: p.reglas, topes, medallas: p.medallas, balls: p.balls, rutas: p.rutas, segundas: p.segundas, desde: cargada, alLlegar: rutaNueva, emitir: (tipo, datos) => {
    cola.push({ uid: uid(), tipo, datos, momento: new Date().toISOString() });
    // El recordatorio de la ruta sobra en cuanto se resuelve el encuentro que contaba
    if (tipo === 'salvaje' && datos.primero) contaba = datos.clave;
    else if ((tipo === 'captura' && datos.primero) || (contaba && datos.clave === contaba && (tipo === 'captura' || tipo === 'no_capturado'))) { contaba = null; quitarRuta(); }
    if (tipo === 'captura' && datos.fuera) avisar({ titulo: 'Esta captura no cuenta', texto: `Ya habías gastado la captura de ${nombreLugar(datos.lugar, datos.gen, p.perfil)}. Los administradores lo verán.`, tipo: 'mal', dura: 15000 });
    if (tipo === 'sobrenivel') avisar({ titulo: 'Has superado el level cap', texto: `${nombreEspecie(datos.especie)} ha combatido a nivel ${datos.nivel} y el máximo es ${datos.tope} (${nombreEntrenador(datos.de, p.perfil)}).`, tipo: 'mal', dura: 15000 });
    if (tipo === 'muerte' && !datos.no_cuenta) vidas.textContent = Math.max(0, +vidas.textContent - 1);
  } });

  /** t: undefined = no se sabe (en la pantalla del título), se queda el que había. */
  const pintarTope = t => { if (t !== undefined) verTope(t && { nivel: t.nivel, quien: nombreEntrenador(t.de, p.perfil) }); };
  if (cargada?.valida) pintarTope(topeDe(topes, cargada));   // el de la partida guardada, hasta que se entre en ella

  const jugado = () => rastro.ultimo?.tiempo ?? null;   // para saber en el servidor si se cierra sin guardar
  function rutaNueva(ruta) {
    quitarRuta();   // solo se recuerda la última ruta
    quitarRuta = avisar({ titulo: `${ruta}: puedes capturar`, texto: 'Solo cuenta el primer salvaje.', recordatorio: true });
  }
  const fallo = e => {
    if (fin) return;
    if (e.codigo === 'sesion' || e.codigo === 'entrar') return expulsado(e.message);
    red.hidden = false; red.textContent = e.codigo === 'red' ? 'Sin conexión. Se enviará todo cuando vuelva.' : e.message;
  };
  function ticket() {
    if (tactil) abrir(false);
    abrirTicket(mesa, { datos: () => { const g = rastro.ultimo; return g && { sesion: p.sesion, lugar: g.lugar, gen: g.gen, medallas: g.medallas, tiempo: g.tiempo }; },
      alFallar: async e => { if (e.codigo !== 'sesion' && e.codigo !== 'entrar') return false; fallo(e); return true; }, alCerrar: () => juego.enfocar(),
      alEnviar: () => avisar({ titulo: 'Ticket enviado', texto: 'Los administradores ya pueden verlo.', tipo: 'bien' }) });
  }
  /** La partida que hay ahora en el chip, o null. Lo que pase de su tamaño lo añade el emulador. */
  const chip = () => { const s = juego.partida(); return s?.length >= maquina.partida ? s.slice(0, maquina.partida) : null; };
  let conBloque = !!cargada?.conBloque;   // el de la última partida guardada (escaner.js)
  let leida = cargada?.valida ? cargada : null;   // mientras el juego guarda no se puede leer: vale la anterior
  function misPokemon() {
    if (tactil) abrir(false);
    const s = chip(), a = s && analizarPartida(s, p.perfil); if (a?.valida) { leida = a; if (gba && datosRom) ponerHabilidades(datosRom, [...a.equipo, ...a.cajas]); }
    abrirMisPokemon(mesa, { equipo: rastro.ultimo?.equipo ?? null, guardada: leida, datos: datosRom, nCajas: PERFILES[p.perfil].nCajas || 24, alCerrar: () => juego.enfocar() });
  }
  async function latir() {
    if (enviando || subiendo || fin) return;
    const equipo = p.overlay && rastro.ultimo ? rastro.ultimo.equipo.map(({ clave, especie, nivel, ps, variocolor, esHuevo }) => ({ clave, especie, nivel, ps, variocolor, esHuevo })) : null, visto = equipo && JSON.stringify(equipo.map(m => ({ ...m, ps: m.ps === 0 })));
    if (!cola.length && visto === enOverlay && Date.now() - ultimoEnvio < 60000) return;
    enviando = true; const lote = cola.slice(0, 100);
    try { const r = await llamar('latido', { sesion: p.sesion, tiempo: jugado(), eventos: lote, ...(visto !== enOverlay && { equipo }) }); cola.splice(0, lote.length); enOverlay = visto; ultimoEnvio = Date.now(); red.hidden = true; if (!cola.length) ponerVidas(r); }
    catch (e) { ultimoEnvio = Date.now(); fallo(e); } finally { enviando = false; }
  }

  /* ── Memoria de la consola ── */
  const hilo = new Worker(import.meta.resolve('./generado/trabajador.js'), { type: 'module' });
  let ocupado = false, bufer = null;
  hilo.onmessage = ({ data }) => { ocupado = false; bufer = data.ram; if (data.error) console.error(data.error); else if (!fin) { if (gba && datosRom) ponerHabilidades(datosRom, [...data.r.mons, ...(data.r.general?.equipo || [])]); rastro.leer(data.r); pintarTope(rastro.tope); } };
  hilo.onerror = e => { ocupado = false; console.error(e.message); };
  const mirar = () => { if (ocupado || fin || juego.emu.paused) return; const r = juego.ram(bufer); if (!r) return; ocupado = true; bufer = null; hilo.postMessage({ ram: r.buffer, perfil: p.perfil, conBloque }, [r.buffer]); };

  /* ── Partida: se sube cuando cambia y lleva dos lecturas quieta ── */
  // Mientras el juego escribe un guardado, el chip pasa segundos quieto y válido con la partida de antes: se nota en que el tiempo jugado no
  // ha cambiado. No se sube, salvo que siga así mucho rato (el juego también guarda ahí cosas que no son la partida).
  let enServidor = inicial ? resumen(inicial) : null, anterior = null, quietas = 0, tiempoServidor = cargada ? cargada.tiempo : null;
  const LARGO = 24;   // lecturas de 2,5 s: un minuto
  const escribiendo = a => a.motivo === 'a medio guardar' || (a.valida && a.tiempo === tiempoServidor && quietas < LARGO);
  function mirarChip() {
    if (subiendo || fin) return;
    const s = chip(); if (!s || resumen(s) === enServidor) return;
    const a = analizarPartida(s, p.perfil); aMedias = escribiendo(a); pendiente = a.valida && !aMedias; pintarEstado();
  }
  async function revisar() {
    if (subiendo || fin) return;
    const s = chip(); if (!s) return;
    const r = resumen(s);
    if (r === enServidor) { quietas = 0; pendiente = aMedias = false; return pintarEstado(); }
    const a = analizarPartida(s, p.perfil); quietas = r === anterior ? quietas + 1 : 0;
    anterior = r; aMedias = escribiendo(a); pendiente = a.valida && !aMedias; pintarEstado();
    if (!pendiente || !quietas) return;
    conBloque = a.conBloque;
    subiendo = true; pintarEstado(); rastro.guardado(a.tiempo);
    while (enviando) await new Promise(x => setTimeout(x, 100));
    const lote = cola.slice(0, 100);
    try {
      const v = await llamar('guardar', { sesion: p.sesion, tiempo: jugado(), eventos: lote, datos: await cifrar(llave, await flujo(s, new CompressionStream('gzip')), p.sesion, 'subir') });
      cola.splice(0, lote.length); enServidor = r; tiempoServidor = a.tiempo; pendiente = false; guardado = Date.now(); ultimoEnvio = Date.now(); red.hidden = true; ponerVidas(v); recordarIniciales();
    } catch (e) { fallo(e); } finally { subiendo = false; pintarEstado(); }
  }

  for (const e of p.ediciones || []) { const l = e.cambios.slice(0, 5), mas = e.cambios.length - l.length + e.mas; avisar({ titulo: 'Un administrador ha cambiado tu partida', texto: `${l.join('. ')}.${mas ? ` Y ${plural(mas, 'cambio', 'cambios')} más.` : ''}${e.motivo ? ` Motivo: ${e.motivo}` : ''}`, dura: 0 }); }
  if (p.iniciales?.dados) avisar({ titulo: 'Ya tienes tus objetos iniciales', texto: p.iniciales.dados.join(', ') + '.', tipo: 'bien', dura: 15000 });
  // Se escriben en una partida guardada y el juego solo la lee al arrancar: hay que volver a entrar
  let esperan = p.iniciales?.esperan;
  const recordarIniciales = () => { if (!esperan) return; avisar({ titulo: 'Tienes objetos esperando', texto: `${esperan.join(', ')}. Cierra el juego y vuelve a entrar para recibirlos.`, dura: 0 }); esperan = null; };

  const relojes = [setInterval(mirar, 1000), setInterval(revisar, 2500), setInterval(latir, 2000), setInterval(pintarEstado, 30000)];
  // Se mira el chip en ese momento: puede haber guardado hace un segundo y no haber dado tiempo a verlo
  const antes = e => { mirarChip(); if (pendiente || subiendo || aMedias) { e.preventDefault(); e.returnValue = ''; } };
  const adios = () => { if (fin) return; rastro.terminar(); despedir('cerrar', { sesion: p.sesion, tiempo: jugado(), eventos: cola.slice(0, 60), sin_guardar: pendiente }); };
  const vuelve = e => { if (e.persisted) location.reload(); };
  // Las teclas del juego no mueven la página; si el foco se ha quedado fuera, vuelve al juego
  const teclas = e => {
    if (!/^(Arrow|Page|Home$|End$| $)/.test(e.key) || e.target.closest?.('input, select, textarea, button, a')) return;
    e.preventDefault(); if (e.target === document.body) juego.enfocar();
  };
  addEventListener('keydown', teclas);
  // Un botón no puede quedarse pulsado si se cambia de aplicación con el dedo puesto
  const oculta = () => { if (document.hidden) mandos.soltar(); };
  const fuera = e => { if (opciones.classList.contains('abiertas') && !e.target.closest('.mando')) abrir(false); };
  if (tactil) { document.addEventListener('visibilitychange', oculta); document.addEventListener('pointerdown', fuera); }
  addEventListener('beforeunload', antes); addEventListener('pagehide', adios); addEventListener('pageshow', vuelve);

  function parar() { fin = true; ajustes.disabled = true; if (document.fullscreenElement) document.exitFullscreen(); if (tactil) { abrir(false); document.removeEventListener('visibilitychange', oculta); document.removeEventListener('pointerdown', fuera); } removeEventListener('keydown', teclas); relojes.forEach(clearInterval); hilo.terminate(); try { juego.pausar(true); } catch {} removeEventListener('beforeunload', antes); removeEventListener('pagehide', adios); }
  function cartel(titulo, texto, boton) {
    const volver = h('button', { onclick: () => location.reload() }, boton), dentro = [h('h2', {}, titulo), h('p', {}, texto), volver];
    if (!tactil) return consola.append(h('div', { class: 'telon' }, dentro));
    // En móvil el juego ocupa toda la pantalla: se quita para que vuelva la cabecera, con el enlace al panel y «Salir»
    document.body.classList.remove('jugando', 'tactil'); volver.classList.add('principal');
    app.replaceChildren(h('section', { class: 'panel', style: 'max-width:620px;margin:2rem auto' }, dentro)); scrollTo(0, 0); volver.focus();
  }
  function expulsado(m) { parar(); cartel('Partida detenida', m, 'Volver a entrar'); }
  async function terminar() {
    if (fin) return;
    await revisar(); await revisar();
    if (!confirm(aMedias ? 'El juego todavía está guardando. Si cierras ahora, perderás ese guardado. ¿Cerrar?' : pendiente ? 'La última partida todavía no ha llegado al servidor. Si cierras ahora, la perderás. ¿Cerrar?' : '¿Cerrar el juego? Lo que no hayas guardado dentro del juego se perderá.')) return;
    rastro.terminar();
    try { await llamar('cerrar', { sesion: p.sesion, tiempo: jugado(), eventos: cola.slice(0, 100), sin_guardar: pendiente }); } catch (e) { console.error(e); }
    parar(); cartel('Juego cerrado', guardado ? `Tu última partida está en el servidor.` : 'No has guardado durante esta sesión.', 'Volver a jugar');
  }
  window.__xd = { avisar, estado: () => ({ cola: cola.length, pendiente, subiendo, enServidor }) };
}
