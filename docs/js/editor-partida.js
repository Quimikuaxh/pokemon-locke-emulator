// Editor de la partida de un jugador para los administradores, y subir una cambiada con PKHeX. Se trabaja sobre una copia en el navegador: no se guarda nada hasta el final, y el servidor lo comprueba.
import { sb, llamar } from './api.js';
import { h, plural, flujo, fecha } from './util.js';
import { buscador } from './buscador.js';
import { iconoObjeto, iconoPokemon } from './iconos.js';
import { deB64, aB64 } from './nucleo/cifrado.js';
import { abrirPartida, bolsilloEditable, caracteristicas, maximoEditable, seEdita, MAX_DINERO } from './nucleo/premios.js';
import { diferencias, nombreAtaque } from './nucleo/diferencias.js';
import { analizarPartida, PERFILES } from './nucleo/partida.js';
import { nombreEspecie, nombreHabilidad, nombreObjeto } from './nucleo/pk.js';
import { ultimaEspecie } from './nucleo/adaptar.js';
import { ESPECIES, NATURALEZAS } from './nucleo/datos.js';
import { ATAQUES } from './nucleo/datos-editor.js';
import { VERSION } from './nucleo/rom.js';

const CARACT = ['PS', 'Ataque', 'Defensa', 'Velocidad', 'At. esp.', 'Def. esp.'], CORTAS = ['Ataque', 'Defensa', 'Velocidad', 'At. esp.', 'Def. esp.'];
const BOLSILLOS = { hgss: { 0: 'Objetos', 1: 'Medicinas', 2: 'Poké Balls', 3: 'MT y MO', 4: 'Bayas', 5: 'Cartas', 6: 'Objetos de combate', 7: 'Objetos clave' }, bw: { 0: 'Objetos', 1: 'Medicinas', 2: 'MT y MO', 3: 'Bayas', 4: 'Objetos clave' } };
const bajarSav = async partida => flujo(deB64((await llamar('admin_descargar', { partida: partida.id })).datos), new DecompressionStream('gzip'));

let pendiente = false;
/** Antes de irse a otro sitio: con cambios sin guardar, pregunta. */
export function dejarEditor() { if (pendiente && !confirm('Hay cambios sin guardar en la partida. ¿Salir y perderlos?')) return false; pendiente = false; return true; }
addEventListener('beforeunload', e => { if (pendiente) { e.preventDefault(); e.returnValue = ''; } });

/** Manda la partida entera. Si el jugador está jugando, pregunta qué hacer. Devuelve false si se decide esperar. */
async function enviar(j, base, sav, resto) {
  const c = { jugador: j.id, base: base?.id ?? null, datos: aB64(await flujo(sav, new CompressionStream('gzip'))), ...resto };
  try { await llamar('admin_editar_partida', c); } catch (e) {
    if (e.codigo !== 'jugando') throw e;
    if (!confirm(`${j.nick} está jugando. Si sigues, se le cerrará el juego y perderá lo que no haya guardado.\n\n¿Cerrárselo y guardar el cambio? Si cancelas, puedes esperar a que termine.`)) return false;
    await llamar('admin_editar_partida', { ...c, cerrar: true });
  }
  return true;
}

/** El panel de la ficha: abrir el editor o subir un archivo. actual: su última partida, o undefined. */
export function panelEditar(j, actual, cfg, { abrir, hecho }) {
  const est = h('p', { class: 'suave', role: 'status' }), archivo = h('input', { type: 'file', accept: '.sav,.dsv', required: true }), motivo = campoMotivo(), boton = h('button', {}, 'Subir partida');
  if (!cfg.perfil) return null;
  return h('section', { class: 'panel cambiar' }, h('h2', {}, 'Cambiar su partida'),
    !seEdita(cfg.perfil) ? h('p', { class: 'suave' }, `En ${PERFILES[cfg.perfil].nombre} no hay editor: descarga la partida, cámbiala con PKHeX y súbela.`)
      : actual ? [h('p', { class: 'suave' }, 'Pokémon, mochila y dinero. Queda en el registro, y al jugador le sale al volver a entrar.'), h('div', { class: 'fila' }, h('button', { class: 'principal', onclick: abrir }, 'Abrir el editor'))]
        : h('p', { class: 'suave' }, 'Todavía no ha guardado: no hay partida que editar.'),
    h('form', { onsubmit: async e => {
      e.preventDefault(); boton.disabled = true; est.className = 'suave'; est.textContent = 'Comprobando el archivo…';
      try {
        const f = archivo.files[0]; if (f.size < 0x80000 || f.size > 0x100000) throw new Error('Eso no es una partida de Nintendo DS.');
        const sav = new Uint8Array(await f.arrayBuffer()).slice(0, 0x80000), a = analizarPartida(sav, cfg.perfil);   // lo que pase de ahí es la ficha de algún emulador
        if (!a.valida) throw new Error(`No se puede leer como partida de ${PERFILES[cfg.perfil].nombre}.`);
        if (!confirm(`Se pondrá esta partida a ${j.nick}, con ${plural(a.medallas, 'medalla', 'medallas')} y ${a.equipo.map(m => nombreEspecie(m.especie)).join(', ') || 'el equipo vacío'}. La de ahora queda en «Partidas guardadas». ¿Seguir?`)) { est.textContent = ''; return; }
        est.textContent = 'Guardando…'; if (await enviar(j, actual, sav, { motivo: motivo.value, archivo: true })) return await hecho(`Partida de ${j.nick} cambiada.`);
        est.textContent = `No se ha cambiado: ${j.nick} sigue jugando.`;
      } catch (x) { est.className = 'aviso mal'; est.textContent = x.message; } finally { boton.disabled = false; }
    } }, h('h3', {}, 'Con PKHeX'), h('p', { class: 'suave' }, 'Descarga la partida actual en «Partidas guardadas», cámbiala, expórtala como .sav y súbela aquí.'),
      h('div', { class: 'campos' }, h('label', {}, 'Archivo .sav', archivo), h('label', {}, 'Motivo (opcional, lo ve el jugador)', motivo), boton), est));
}
const campoMotivo = () => h('input', { maxLength: 300, autocomplete: 'off' });
const opciones = (l, v) => l.map(([k, t]) => h('option', { value: k, selected: String(k) === String(v) }, t));
/** Los cuatro últimos que habría aprendido a ese nivel. */
function ataquesA(datos, especie, nivel) { const n = datos.especies[especie].n, l = []; for (let i = 0; i < n.length; i += 2) if (n[i] <= nivel && !l.includes(n[i + 1])) l.push(n[i + 1]); return l.slice(-4); }

/** Lo que sube y baja una naturaleza, para no tener que saberlo. */
const conEfecto = (t, n) => { const sube = n / 5 | 0, baja = n % 5; return sube === baja ? t : `${t} (+${CORTAS[sube]} −${CORTAS[baja]})`; };

/** Pinta el editor en `cuerpo`. volver: a la ficha. hecho(aviso): se ha guardado. Cada cambio se aplica al momento sobre la copia: lo que se ve es lo que se guardará. */
export async function abrirEditor(cuerpo, j, actual, cfg, { volver, hecho }) {
  const salir = h('button', { class: 'chico', onclick: () => { if (dejarEditor()) volver(); } }, 'Volver a la ficha'), carga = h('p', { role: 'status' }, 'Abriendo la partida…');
  cuerpo.replaceChildren(salir, carga);
  let original, datos;
  try {
    const { data: ran } = await sb.from('randomizados').select('sha256').eq('jugador', j.id).maybeSingle();
    const [s, d] = await Promise.all([bajarSav(actual), sb.from('datos_rom').select('datos').eq('sha256', ran?.sha256 ?? cfg.rom_sha256).maybeSingle()]);
    original = s; datos = d.data?.datos?.v === VERSION ? d.data.datos : null; abrirPartida(original, cfg.perfil);
  } catch (e) { carga.className = 'aviso mal'; carga.textContent = 'No se ha podido abrir la partida: ' + e.message; return; }
  if (!carga.isConnected) return;

  const { perfil } = cfg, p = abrirPartida(original, perfil), antes = p.foto(datos), lugar = analizarPartida(original, perfil).lugar || 0, claves = new Map();   // clave de ahora → la que tenía
  const nCajas = PERFILES[perfil].nCajas || 24, nombres = new Set(), objetos = [];
  for (let n = 1; n <= 638; n++) { const t = nombreObjeto(n), b = bolsilloEditable(perfil, n); if (b !== null && !/n\.º|\(\?\)/.test(t) && !nombres.has(t)) { nombres.add(t); objetos.push({ n, t, nota: BOLSILLOS[perfil][b] }); } }
  const ataques = ATAQUES.map((t, n) => ({ n, t })).filter(o => o.n && datos?.pp[o.n]), especies = Array.from({ length: ultimaEspecie(perfil) }, (_, i) => ({ n: i + 1, t: ESPECIES[i + 1] }));

  /* ── Cambios: aplicarlos, deshacerlos y guardarlos ── */
  const pila = [], cuantosCambios = h('span'), aviso = h('span', { role: 'status' }), deshacer = h('button', { onclick: atras }, 'Deshacer'), revisar = h('button', { class: 'principal', onclick: abrirResumen }, 'Revisar y guardar');
  const decir = (t, mal) => { aviso.className = mal ? 'mal' : ''; aviso.textContent = t; };
  const pares = () => [...claves].map(([ahora, tenia]) => [tenia, ahora]).filter(([x, y]) => x !== y), listaCambios = () => diferencias(antes, p.foto(datos), pares());
  function contar() { const n = listaCambios().length; pendiente = n > 0; cuantosCambios.textContent = n ? plural(n, 'cambio sin guardar', 'cambios sin guardar') : 'Sin cambios'; revisar.disabled = !n; deshacer.disabled = !pila.length; }
  /** Hace un cambio entero o nada. Devuelve false si no se puede, y lo dice en la barra. */
  function hacer(f, dicho = '') {
    const c = { b: p.copia(), claves: [...claves], elegido };
    try { f(); } catch (x) { p.volver(c.b); decir(x.message, true); return false; }
    pila.push(c); if (pila.length > 30) pila.shift(); decir(dicho); contar(); return true;
  }
  function atras() {
    const c = pila.pop(); p.volver(c.b); claves.clear(); c.claves.forEach(([a, b]) => claves.set(a, b)); decir('Deshecho.'); contar();
    pintarPokemon(); pintarMochila(); dinero.value = p.foto().dinero; ficha(p.lista(datos).find(m => m.clave === c.elegido), false); if (deshacer.disabled) cual.focus();
  }
  function abrirResumen() {
    const motivo = campoMotivo(), est = h('p', { role: 'status' }), guarda = h('button', { class: 'principal' }, 'Guardar en su partida'), seguir = h('button', { type: 'button', onclick: () => d.close() }, 'Seguir editando');
    const d = h('dialog', { class: 'ventana resumen', 'aria-label': 'Cambios sin guardar' }, h('h2', {}, 'Cambios sin guardar'), h('ul', {}, listaCambios().map(t => h('li', {}, t))), h('form', { onsubmit: async e => {
      e.preventDefault(); guarda.disabled = seguir.disabled = true; est.className = 'suave'; est.textContent = 'Guardando…';
      try { if (await enviar(j, actual, p.cerrar(), { motivo: motivo.value, claves: pares() })) { pendiente = false; d.close(); return await hecho(`Partida de ${j.nick} cambiada.`); } est.textContent = `Sin guardar: ${j.nick} sigue jugando. Los cambios siguen aquí mientras no salgas.`; }
      catch (x) { est.className = 'aviso mal'; est.textContent = x.message; }
      guarda.disabled = seguir.disabled = false;
    } }, h('label', {}, 'Motivo (opcional, lo ve el jugador)', motivo), est, h('div', { class: 'fila' }, guarda, seguir)));
    d.addEventListener('cancel', e => { if (guarda.disabled) e.preventDefault(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); motivo.focus();
  }

  /* ── Pokémon: equipo y cajas ── */
  let elegido = null, caja = p.lista(datos).find(m => m.caja)?.caja || 1;
  const equipo = h('div', { class: 'huecos', role: 'group', 'aria-label': 'Equipo' }), enCaja = h('div', { class: 'huecos', role: 'group', 'aria-label': 'Caja' }), cual = h('select', { 'aria-label': 'Caja a la vista', onchange: () => irA(+cual.value) }), panel = h('section', { class: 'panel ficha-pk' });
  const flecha = (d, t, dibujo) => h('button', { type: 'button', class: 'chico', 'aria-label': t, onclick: () => irA((caja - 1 + d + nCajas) % nCajas + 1) }, dibujo);
  function irA(c) { caja = c; pintarPokemon(); }
  const casilla = m => { const n = m.mote || nombreEspecie(m.especie); return h('button', { type: 'button', title: n, 'aria-label': `${m.huevo ? 'Huevo de ' : ''}${n}${m.mote ? `, ${nombreEspecie(m.especie)}` : ''}${m.nivel ? `, nivel ${m.nivel}` : ''}${m.variocolor ? ', variocolor' : ''}`, 'aria-pressed': String(m.clave === elegido), onclick: () => ficha(m) }, iconoPokemon(m.especie), h('small', {}, m.huevo ? 'Huevo' : `${m.variocolor ? '★' : ''}${m.nivel ?? ''}`)); };
  function pintarPokemon() {
    const l = p.lista(datos), n = c => l.filter(m => m.caja === c).length, en = (c, h) => l.find(m => m.caja === c && m.hueco === h);
    equipo.replaceChildren(...Array.from({ length: 6 }, (_, i) => { const m = en(0, i + 1); return m ? casilla(m) : h('span'); }));
    let primero = true; const roto = i => l.rotos.some(r => r.caja === caja && r.hueco === i);
    enCaja.replaceChildren(...Array.from({ length: 30 }, (_, i) => { const m = en(caja, i + 1); if (m) return casilla(m); if (!datos || roto(i + 1)) return h('span', {}, roto(i + 1) && '?');
      const b = h('button', { type: 'button', class: 'libre', 'aria-label': `Añadir un Pokémon en el hueco ${i + 1}`, tabIndex: primero ? 0 : -1, onclick: () => nuevo(i) }, '+'); primero = false; return b; }));
    cual.replaceChildren(...opciones(Array.from({ length: nCajas }, (_, c) => [c + 1, `Caja ${c + 1} (${n(c + 1)} de 30)`]), caja));
  }
  const numero = (v, min, max, alCambiar, nombre) => { const c = h('input', { type: 'number', min, max, value: v, ...(nombre && { 'aria-label': nombre }), onchange: () => alCambiar(c.value === '' ? NaN : +c.value) }); return c; };
  const ver = (foco, titulo, ...x) => { panel.replaceChildren(titulo, ...x.flat().filter(Boolean)); if (foco) titulo.focus(); };

  /** Añadir uno en un hueco de la caja a la vista. Lo demás se cambia luego en su ficha. */
  function nuevo(sitio) {
    elegido = null; pintarPokemon();
    const e = buscador({ opciones: especies, etiqueta: 'Pokémon', que: 'un Pokémon', icono: iconoPokemon, hueco: 'Escribe su nombre…', alFallar: t => decir(t, true) }), nivel = h('input', { type: 'number', min: 1, max: 100, value: 5, required: true }), sexo = h('select', {}, opciones([['', 'Al azar'], ['m', 'Macho'], ['h', 'Hembra']], ''));
    ver(false, h('h3', {}, `Añadir a la caja ${caja}`), h('form', { onsubmit: x => {
      x.preventDefault(); if (!e.n) { decir('Elige qué Pokémon añadir.', true); return e.campo.focus(); }
      let clave; if (hacer(() => { clave = p.pokemon(datos, { especie: e.n, nivel: +nivel.value, ...(sexo.value && { sexo: sexo.value }) }, lugar, undefined, (caja - 1) * 30 + sitio).clave; clave = p.editar(datos, clave, { ivs: Array(6).fill(31), ataques: ataquesA(datos, e.n, +nivel.value) }); }, `${ESPECIES[e.n]} añadido.`)) ficha(p.lista(datos).find(m => m.clave === clave));
    } }, h('div', { class: 'campos' }, e.nodo, h('label', {}, 'Nivel', nivel), h('label', {}, 'Sexo', sexo)), h('p', { class: 'suave' }, 'Entra con los ataques de ese nivel, naturaleza al azar y los IV al máximo. Después se puede cambiar.'), h('button', { class: 'principal' }, 'Añadir')));
    e.campo.focus();
  }
  function ficha(m, foco = true) {
    elegido = m?.clave ?? null; pintarPokemon();
    const titulo = h('h3', { tabIndex: -1 }, m ? `${m.huevo ? 'Huevo de ' : ''}${nombreEspecie(m.especie)}` : 'Ninguno elegido');
    if (!m) return ver(foco, titulo, h('p', { class: 'suave' }, datos ? 'Pulsa un Pokémon para cambiarlo, o un hueco con + para añadir uno.' : 'Pulsa un Pokémon para verlo.'));
    const quitar = h('button', { type: 'button', class: 'peligro', onclick: () => { if (hacer(() => { p.quitar(m.clave); claves.delete(m.clave); }, `${nombreEspecie(m.especie)} quitado.`)) ficha(null); } }, 'Quitar de la partida');
    const cabeza = (...x) => h('div', { class: 'cabeza' }, iconoPokemon(m.especie), titulo, ...x), verla = (...x) => { ver(false, ...x); if (foco) titulo.focus(); };
    if (m.huevo || !datos) return verla(cabeza(), h('p', { class: 'suave' }, m.huevo ? 'Los huevos no se pueden cambiar, solo quitar.' : 'Faltan los datos de su ROM para cambiarlo: se leen en la pestaña «Premios». Sin ellos solo se puede quitar.'), quitar);

    const mal = t => decir(t, true), e = datos.especies[m.especie];
    /** Cambia algo y vuelve a leerlo: el juego puede recolocar ataques o cambiar su número interno. */
    const cambia = x => {
      const bien = hacer(() => { const tenia = claves.get(m.clave) ?? m.clave, clave = p.editar(datos, m.clave, x); claves.delete(m.clave); if (antes.lista.some(y => y.clave === tenia)) claves.set(clave, tenia); m = p.lista(datos).find(y => y.clave === clave); elegido = clave; });
      if (bien) pintarPokemon(); poner(); return bien;
    };
    const nivel = numero(0, 1, 100, v => cambia({ nivel: v })), mote = h('input', { maxLength: 10, autocomplete: 'off', placeholder: 'Sin mote', onchange: () => cambia({ mote: mote.value.trim() }) });
    const naturaleza = h('select', { onchange: () => cambia({ naturaleza: +naturaleza.value }) }, opciones(NATURALEZAS.map((t, n) => [n, conEfecto(t, n)]))), habilidad = h('select', { onchange: () => { if (habilidad.value !== '') cambia({ cual: +habilidad.value }); } });
    const objeto = buscador({ opciones: objetos, etiqueta: 'Objeto que lleva', que: 'un objeto', icono: iconoObjeto, hueco: 'Ninguno', alElegir: n => cambia({ objeto: n }), alFallar: mal });
    const movs = [0, 1, 2, 3].map(i => buscador({ opciones: ataques, nombre: `Ataque ${i + 1}`, que: 'un ataque', hueco: 'Vacío', alElegir: n => cambia({ ataques: m.ataques.map((a, k) => (k === i ? n : a)) }), alFallar: mal }));
    const vario = h('button', { type: 'button', class: 'chico', onclick: () => cambia({ variocolor: !m.variocolor }) }, '★ Variocolor'), curar = h('button', { type: 'button', class: 'chico', onclick: () => { if (cambia({ curar: true })) titulo.focus(); } }), muerto = h('p', { class: 'suave' }, 'Curarlo no anula su muerte: eso se hace aparte, en la ficha del jugador.');
    const uno = (que, i, max, t) => numero(0, 0, max, v => cambia({ [que]: m[que].map((x, k) => (k === i ? v : x)) }), t), ivs = CARACT.map((t, i) => uno('ivs', i, 31, 'IV de ' + t)), evs = CARACT.map((t, i) => uno('evs', i, 255, 'EV de ' + t)), barras = CARACT.map(() => h('i')), valores = CARACT.map(() => h('b')), total = h('span');
    function poner() {
      nivel.value = m.nivel; mote.value = m.mote; naturaleza.value = m.naturaleza; objeto.pon(m.objeto, nombreObjeto(m.objeto)); movs.forEach((c, i) => c.pon(m.ataques[i], nombreAtaque(m.ataques[i])));
      // Las de su especie en su ROM. Si lleva otra (cambiada fuera de aquí), se deja como está
      const l = e.h.map((x, i) => [i, x]).filter(([i, x], _, t) => x && t.findIndex(y => y[1] === x) === i), suya = l.find(([, x]) => x === m.habilidad)?.[0];
      habilidad.replaceChildren(...opciones([...(suya === undefined ? [['', nombreHabilidad(m.habilidad)]] : []), ...l.map(([i, x]) => [i, nombreHabilidad(x) + (i === 2 ? ' (oculta)' : '')])], suya ?? ''));
      vario.setAttribute('aria-pressed', String(m.variocolor)); curar.hidden = m.caja > 0 || !(m.ps < m.psMax || m.estado); curar.textContent = `Curar (${m.ps} de ${m.psMax} PS)`; muerto.hidden = curar.hidden || m.ps > 0;
      const v = caracteristicas(e.b, m.ivs.reduce((r, x, i) => (r | x << i * 5) >>> 0, 0), m.nivel, m.naturaleza, m.evs), max = Math.max(...v);
      v.forEach((x, i) => { barras[i].style.width = x / max * 100 + '%'; valores[i].textContent = x; ivs[i].value = m.ivs[i]; evs[i].value = m.evs[i]; }); total.textContent = `EV: ${m.evs.reduce((a, b) => a + b)} de 510`;
    }
    poner();
    verla(cabeza(vario, curar), muerto, h('div', { class: 'pares' }, h('label', {}, 'Nivel', nivel), h('label', {}, 'Mote', mote), h('label', {}, 'Naturaleza', naturaleza), h('label', {}, 'Habilidad', habilidad), objeto.nodo),
      h('h4', {}, 'Ataques'), h('div', { class: 'pares movs' }, movs.map(x => x.nodo)),
      h('h4', {}, 'Características'), h('div', { class: 'caract' }, ['', '', '', 'IV', 'EV'].map(t => h('span', { 'aria-hidden': 'true' }, t)), CARACT.map((t, i) => [h('span', {}, t), h('div', { class: 'barra' }, barras[i]), valores[i], ivs[i], evs[i]])),
      h('div', { class: 'fila fin' }, total, h('button', { type: 'button', class: 'chico', onclick: () => cambia({ ivs: Array(6).fill(31) }) }, 'IV al máximo'), h('button', { type: 'button', class: 'chico', onclick: () => cambia({ evs: Array(6).fill(0) }) }, 'EV a 0')), quitar);
  }

  /* ── Mochila y dinero ── */
  let bolsillo = String(p.bolsa()[0]?.bolsillo ?? 0);
  const bolsillos = h('div', { class: 'bolsillos', role: 'group', 'aria-label': 'Bolsillos' }), enBolsillo = h('div', { class: 'objetos-ed' }), dinero = numero(antes.dinero, 0, MAX_DINERO, v => { hacer(() => p.ponDinero(v)); dinero.value = p.foto().dinero; });
  const meter = buscador({ opciones: objetos, etiqueta: 'Añadir un objeto', que: 'un objeto', icono: iconoObjeto, hueco: 'Escribe su nombre…', alFallar: t => decir(t, true), alElegir: n => {
    // Con uno que ya tiene, solo se va a él: la cantidad se pone ahí
    if (n && (p.bolsa().some(o => o.n === n) || hacer(() => p.ponObjeto(n, 1), `${nombreObjeto(n)} en la mochila. Pon cuántos.`))) { bolsillo = String(p.bolsa().find(o => o.n === n).bolsillo); pintarMochila(); const c = enBolsillo.querySelector(`[data-n="${n}"] input`); c.focus(); c.select(); }
    return false;
  } });
  function pintarMochila() {
    const l = p.bolsa(), suyos = l.filter(o => o.bolsillo === +bolsillo);
    bolsillos.replaceChildren(...Object.entries(BOLSILLOS[perfil]).map(([b, t]) => h('button', { type: 'button', class: 'chico', 'aria-pressed': String(b === bolsillo), onclick: () => { bolsillo = b; pintarMochila(); bolsillos.querySelector('[aria-pressed=true]').focus(); } }, `${t} (${l.filter(o => o.bolsillo === +b).length})`)));
    enBolsillo.replaceChildren(...suyos.map(o => {
      const t = nombreObjeto(o.n), max = Math.max(o.c, maximoEditable(perfil, o.n)), pon = v => { if (hacer(() => p.ponObjeto(o.n, v))) o.c = v; if (!o.c) return pintarMochila(); c.value = o.c; menos.disabled = o.c <= 1; mas.disabled = o.c >= max; };
      const c = numero(o.c, 0, max, pon, 'Cantidad de ' + t), menos = h('button', { type: 'button', disabled: o.c <= 1, 'aria-label': 'Uno menos de ' + t, onclick: () => pon(o.c - 1) }, '−'), mas = h('button', { type: 'button', disabled: o.c >= max, 'aria-label': 'Uno más de ' + t, onclick: () => pon(o.c + 1) }, '+');
      return h('div', { 'data-n': o.n }, iconoObjeto(o.n), h('span', {}, t), menos, c, mas, h('button', { type: 'button', class: 'peligro', 'aria-label': 'Quitar ' + t, title: 'Quitar', onclick: () => { if (hacer(() => p.ponObjeto(o.n, 0), `${t} fuera de la mochila.`)) { pintarMochila(); bolsillos.querySelector('[aria-pressed=true]').focus(); } } }, '✕'));
    }), ...(suyos.length ? [] : [h('p', { class: 'suave' }, 'No lleva nada en este bolsillo.')]));
  }

  /* ── La página ── */
  const partes = [['Pokémon', h('div', { class: 'dos' }, h('section', { class: 'panel' }, h('h3', {}, 'Equipo'), equipo, h('div', { class: 'nav-caja' }, flecha(-1, 'Caja anterior', '◀'), cual, flecha(1, 'Caja siguiente', '▶')), enCaja), panel)],
    ['Mochila y dinero', h('section', { class: 'panel' }, h('div', { class: 'arriba-mochila' }, meter.nodo, h('label', {}, 'Dinero', dinero)), bolsillos, enBolsillo)]];
  const pest = partes.map(([t, nodo], i) => h('button', { type: 'button', role: 'tab', onclick: () => abre(i) }, t)), abre = i => partes.forEach(([, nodo], k) => { nodo.hidden = k !== i; pest[k].setAttribute('aria-selected', String(k === i)); });
  ficha(p.lista(datos)[0], false); pintarMochila(); contar(); abre(0);
  cuerpo.replaceChildren(h('div', { class: 'editor-pk' }, h('div', { class: 'cabeza' }, salir, h('h2', {}, `Partida de ${j.nick}`)), h('p', { class: 'suave' }, `La guardada el ${fecha(actual.momento)}. Nada cambia en su partida hasta que lo guardes.`),
    !datos && h('div', { class: 'aviso mal' }, 'Faltan los datos de su ROM. Se leen en la pestaña «Premios»; sin ellos solo se puede quitar Pokémon y cambiar la mochila y el dinero.'),
    antes.lista.rotos.length > 0 && h('div', { class: 'aviso mal' }, `Hay ${plural(antes.lista.rotos.length, 'Pokémon dañado', 'Pokémon dañados')} en la partida, que aquí no se ${antes.lista.rotos.length === 1 ? 've' : 'ven'}.`),
    h('div', { class: 'pest', role: 'tablist', 'aria-label': 'Partes de la partida' }, pest), partes.map(x => x[1]),
    h('div', { class: 'barra-guardar' }, h('div', {}, cuantosCambios, aviso), deshacer, revisar)));
}
