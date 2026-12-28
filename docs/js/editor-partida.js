// Editor de la partida de un jugador para los administradores, y subir una cambiada con PKHeX. Se trabaja sobre una copia en el navegador: no se guarda nada hasta el final, y el servidor lo comprueba.
import { sb, llamar } from './api.js';
import { h, plural, flujo, fecha } from './util.js';
import { iconoObjeto, iconoPokemon } from './iconos.js';
import { deB64, aB64 } from './nucleo/cifrado.js';
import { abrirPartida, bolsilloEditable, maximoEditable, seEdita, MAX_DINERO } from './nucleo/premios.js';
import { diferencias, nombreAtaque } from './nucleo/diferencias.js';
import { analizarPartida, PERFILES } from './nucleo/partida.js';
import { nombreEspecie, nombreHabilidad, nombreObjeto } from './nucleo/pk.js';
import { ultimaEspecie } from './nucleo/adaptar.js';
import { ESPECIES, NATURALEZAS } from './nucleo/datos.js';
import { ATAQUES } from './nucleo/datos-editor.js';
import { VERSION } from './nucleo/rom.js';

const CARACT = ['PS', 'Ataque', 'Defensa', 'Velocidad', 'At. esp.', 'Def. esp.'];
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
const lista = (id, l) => h('datalist', { id }, l.map(t => h('option', { value: t })));
const opciones = (l, v) => l.map(([k, t]) => h('option', { value: k, selected: String(k) === String(v) }, t));
/** Los cuatro últimos que habría aprendido a ese nivel. */
function ataquesA(datos, especie, nivel) { const n = datos.especies[especie].n, l = []; for (let i = 0; i < n.length; i += 2) if (n[i] <= nivel && !l.includes(n[i + 1])) l.push(n[i + 1]); return l.slice(-4); }

/** Pinta el editor en `cuerpo`. volver: a la ficha. hecho(aviso): se ha guardado. */
export async function abrirEditor(cuerpo, j, actual, cfg, { volver, hecho }) {
  const salir = h('p', {}, h('button', { class: 'chico', onclick: () => { if (dejarEditor()) volver(); } }, 'Volver a la ficha')), carga = h('p', { role: 'status' }, 'Abriendo la partida…');
  cuerpo.replaceChildren(salir, carga);
  let original, datos;
  try {
    const { data: ran } = await sb.from('randomizados').select('sha256').eq('jugador', j.id).maybeSingle();
    const [s, d] = await Promise.all([bajarSav(actual), sb.from('datos_rom').select('datos').eq('sha256', ran?.sha256 ?? cfg.rom_sha256).maybeSingle()]);
    original = s; datos = d.data?.datos?.v === VERSION ? d.data.datos : null; abrirPartida(original, cfg.perfil);
  } catch (e) { carga.className = 'aviso mal'; carga.textContent = 'No se ha podido abrir la partida: ' + e.message; return; }
  if (!carga.isConnected) return;

  const { perfil } = cfg, p = abrirPartida(original, perfil), antes = p.foto(datos), lugar = analizarPartida(original, perfil).lugar || 0, claves = new Map();   // clave de ahora → la que tenía
  const nCajas = PERFILES[perfil].nCajas || 24, objetos = new Map(), ataques = new Map(), especies = new Map();
  for (let n = 1; n <= 638; n++) if (bolsilloEditable(perfil, n) !== null && !/n\.º|\(\?\)/.test(nombreObjeto(n)) && !objetos.has(nombreObjeto(n).toLowerCase())) objetos.set(nombreObjeto(n).toLowerCase(), n);
  ATAQUES.forEach((t, n) => { if (n && datos?.pp[n]) ataques.set(t.toLowerCase(), n); }); for (let n = 1; n <= ultimaEspecie(perfil); n++) especies.set(ESPECIES[n].toLowerCase(), n);
  const buscar = (mapa, campo, que) => { const t = campo.value.trim(); if (!t) return 0; const n = mapa.get(t.toLowerCase()); if (!n) { campo.focus(); throw new Error(`«${t}» no es ${que} de este juego. Elígelo de la lista.`); } return n; };

  /* ── Lo que se va a guardar ── */
  const cambios = h('ul'), sin = h('p', { class: 'suave' }, 'Todavía no has cambiado nada.'), motivo = campoMotivo(), guarda = h('button', { class: 'principal', onclick: guardar }, 'Guardar en su partida'), estado = h('p', { class: 'suave', role: 'status' });
  const pares = () => [...claves].map(([ahora, tenia]) => [tenia, ahora]).filter(([x, y]) => x !== y);
  function pintarCambios() { const l = diferencias(antes, p.foto(datos), pares()); pendiente = l.length > 0; cambios.replaceChildren(...l.map(t => h('li', {}, t))); sin.hidden = pendiente; guarda.disabled = !pendiente; }
  async function guardar() {
    guarda.disabled = true; estado.className = 'suave'; estado.textContent = 'Guardando…';
    try { if (await enviar(j, actual, p.cerrar(), { motivo: motivo.value, claves: pares() })) { pendiente = false; return await hecho(`Partida de ${j.nick} cambiada.`); } estado.textContent = `Sin guardar: ${j.nick} sigue jugando. Los cambios siguen aquí mientras no salgas.`; }
    catch (e) { estado.className = 'aviso mal'; estado.textContent = e.message; }
    guarda.disabled = false;
  }

  /* ── Pokémon ── */
  let caja = 0; const cual = h('select', { onchange: () => { caja = +cual.value; pintarCaja(); editor.replaceChildren(); } }), casillas = h('div', { class: 'casillas' }), editor = h('div');
  const nivelDe = m => (m.nivel ? ` Nv. ${m.nivel}` : '');
  function pintarCaja() {
    const l = p.lista(datos), n = c => l.filter(m => m.caja === c).length; cual.replaceChildren(...opciones(Array.from({ length: nCajas + 1 }, (_, c) => [c, c ? `Caja ${c} (${n(c)})` : `Equipo (${n(0)})`]), caja));
    const suyos = l.filter(m => m.caja === caja);
    casillas.replaceChildren(...suyos.map(m => h('button', { type: 'button', 'data-clave': m.clave, onclick: () => ficha(m) }, iconoPokemon(m.especie), h('span', {}, m.mote || nombreEspecie(m.especie), h('small', {}, m.huevo ? 'Huevo' : (m.mote ? nombreEspecie(m.especie) : '') + nivelDe(m) + (m.variocolor ? ' ★' : ''))))));
    if (!suyos.length) casillas.append(h('p', { class: 'suave' }, 'Esta caja está vacía.'));
  }
  /** m: uno de la partida, o null para añadir otro. */
  function ficha(m) {
    const est = h('p', { class: 'suave', role: 'status' }), cerrar = () => { editor.replaceChildren(); casillas.querySelector(m ? `[data-clave="${m.clave}"]` : 'button')?.focus(); };
    const hacer = f => e => { e.preventDefault(); try { f(); } catch (x) { est.className = 'aviso mal'; est.textContent = x.message; } };
    const listo = clave => { pintarCaja(); pintarCambios(); editor.replaceChildren(h('p', { class: 'aviso bien', role: 'status' }, 'Hecho. Falta guardarlo, abajo del todo.')); casillas.querySelector(`[data-clave="${clave}"]`)?.focus(); };
    const quitar = m && h('button', { type: 'button', class: 'peligro', onclick: hacer(() => { p.quitar(m.clave); claves.delete(m.clave); listo(); }) }, 'Quitar de la partida'), cancelar = h('button', { type: 'button', onclick: cerrar }, 'Cancelar');
    const titulo = h('h3', { tabIndex: -1 }, m ? `${m.huevo ? 'Huevo de ' : ''}${nombreEspecie(m.especie)}` : 'Añadir un Pokémon');
    const ver = (...x) => { editor.replaceChildren(h('div', { class: 'ficha-pk' }, titulo, ...x)); titulo.focus(); };
    if (m?.huevo || !datos) return ver(h('p', { class: 'suave' }, m?.huevo ? 'Los huevos no se pueden cambiar, solo quitar.' : 'Faltan los datos de su ROM para cambiarlo: se leen en la pestaña «Premios». Sin ellos solo se puede quitar.'), est, h('div', { class: 'fila' }, quitar, cancelar));

    const numero = (v, min, max, nombre) => h('input', { type: 'number', min, max, value: v, required: true, ...(nombre && { 'aria-label': nombre }) }), texto = (v, id, nombre) => h('input', { value: v, autocomplete: 'off', ...(id && { list: id }), ...(nombre && { 'aria-label': nombre }) });
    const especie = m ? null : texto('', 'ed-especies'), nivel = numero(m ? m.nivel : 5, 1, 100), mote = texto(m?.mote || ''), objeto = texto(m?.objeto ? nombreObjeto(m.objeto) : '', 'ed-objetos'); mote.maxLength = 10; if (especie) especie.required = true;
    const naturaleza = h('select', {}, !m && h('option', { value: '' }, 'Al azar'), opciones(NATURALEZAS.map((t, n) => [n, t]), m ? m.naturaleza : '')), habilidad = h('select'), sexo = m ? null : h('select', {}, opciones([['', 'Al azar'], ['m', 'Macho'], ['h', 'Hembra']], ''));
    const vario = h('input', { type: 'checkbox', checked: !!m?.variocolor }), curar = h('input', { type: 'checkbox' }), hacenFalta = m && !m.caja && (m.ps < m.psMax || m.estado);
    const movs = [0, 1, 2, 3].map(i => texto(m?.ataques[i] ? nombreAtaque(m.ataques[i]) : '', 'ed-ataques', `Ataque ${i + 1}`)), ivs = CARACT.map((t, i) => numero(m ? m.ivs[i] : 31, 0, 31, 'IV de ' + t)), evs = CARACT.map((t, i) => numero(m ? m.evs[i] : 0, 0, 255, 'EV de ' + t));
    // Las de su especie en su ROM. Si lleva otra (cambiada fuera de aquí), se deja como está
    const habilidades = () => { const n = m ? m.especie : especies.get(especie.value.trim().toLowerCase()), l = n ? datos.especies[n].h.map((x, i) => [i, x]).filter(([i, x], _, t) => x && t.findIndex(y => y[1] === x) === i) : [], suya = m ? l.find(([, x]) => x === m.habilidad)?.[0] : 0;
      habilidad.replaceChildren(...opciones([...(m && suya === undefined ? [['', nombreHabilidad(m.habilidad)]] : []), ...l.map(([i, x]) => [i, nombreHabilidad(x) + (i === 2 ? ' (oculta)' : '')])], suya ?? '')); }; habilidades(); if (especie) especie.oninput = habilidades;
    const seis = (t, l) => h('fieldset', { class: 'seis' }, h('legend', {}, t), l.map((x, i) => h('label', {}, CARACT[i], x)));

    ver(h('form', { onsubmit: hacer(() => {
      const x = {}, iv = ivs.map(i => +i.value), ev = evs.map(i => +i.value), o = buscar(objetos, objeto, 'un objeto'), a = movs.map(i => buscar(ataques, i, 'un ataque')), distinto = (u, v) => String(u) !== String(v);
      let clave = m?.clave;
      if (!m) {
        const n = buscar(especies, especie, 'un Pokémon'), copia = p.copia(); x.ataques = a.some(Boolean) ? a : ataquesA(datos, n, +nivel.value);
        try {
          clave = p.pokemon(datos, { especie: n, nivel: +nivel.value, ...(naturaleza.value !== '' && { naturaleza: +naturaleza.value }), ...(sexo.value && { sexo: sexo.value }), variocolor: vario.checked }, lugar).clave;
          Object.assign(x, { ivs: iv, evs: ev, objeto: o, ...(mote.value.trim() && { mote: mote.value.trim() }), ...(habilidad.value > 0 && { cual: +habilidad.value }) }); clave = p.editar(datos, clave, x);
        } catch (e) { p.volver(copia); throw e; }
        caja = p.lista(datos).find(y => y.clave === clave).caja; return listo(clave);
      }
      if (+nivel.value !== m.nivel) x.nivel = +nivel.value; if (mote.value.trim() !== m.mote) x.mote = mote.value.trim(); if (o !== m.objeto) x.objeto = o; if (distinto(a, m.ataques)) x.ataques = a;
      if (+naturaleza.value !== m.naturaleza) x.naturaleza = +naturaleza.value; if (habilidad.value !== '' && datos.especies[m.especie].h[habilidad.value] !== m.habilidad) x.cual = +habilidad.value;
      if (distinto(iv, m.ivs)) x.ivs = iv; if (distinto(ev, m.evs)) x.evs = ev; if (vario.checked !== m.variocolor) x.variocolor = vario.checked; if (curar.checked) x.curar = true;
      if (!Object.keys(x).length) throw new Error('No has cambiado nada.');
      const tenia = claves.get(m.clave) ?? m.clave; clave = p.editar(datos, m.clave, x); claves.delete(m.clave); if (antes.lista.some(y => y.clave === tenia)) claves.set(clave, tenia); listo(clave);
    }) },
    h('div', { class: 'campos' }, especie && h('label', {}, 'Pokémon', especie), h('label', {}, 'Nivel', nivel), h('label', {}, 'Mote (vacío, sin mote)', mote), h('label', {}, 'Naturaleza', naturaleza), h('label', {}, 'Habilidad', habilidad), sexo && h('label', {}, 'Sexo', sexo), h('label', {}, 'Objeto que lleva', objeto)),
    h('fieldset', { class: 'seis movs' }, h('legend', {}, m ? 'Ataques' : 'Ataques (vacíos, los que sabría a ese nivel)'), movs), seis('IV (de 0 a 31)', ivs), seis('EV (hasta 255 cada uno y 510 en total)', evs),
    h('label', { class: 'marca' }, vario, h('span', {}, 'Variocolor')), hacenFalta && h('label', { class: 'marca' }, curar, h('span', {}, `Curarlo (${m.ps} de ${m.psMax} PS). Si cuenta como muerto, la muerte se anula aparte, en su ficha.`)), est,
    h('div', { class: 'fila' }, h('button', { class: 'principal' }, m ? 'Aplicar' : 'Añadir'), quitar, cancelar)));
  }
  const anadir = h('button', { type: 'button', disabled: !datos, onclick: () => ficha(null) }, 'Añadir un Pokémon');

  /* ── Mochila y dinero ── */
  const mochila = h('div'), estM = h('p', { class: 'suave', role: 'status' }), dinero = h('input', { type: 'number', min: 0, max: MAX_DINERO, value: antes.dinero, required: true });
  const nuevo = h('input', { list: 'ed-objetos', autocomplete: 'off', required: true }), cuantos = h('input', { type: 'number', min: 1, max: 999, value: 1, required: true }), abiertos = new Set(p.bolsa().map(o => String(o.bolsillo)));
  const conMochila = (f, est = estM) => { try { f(); est.className = 'suave'; est.textContent = ''; pintarCambios(); return true; } catch (x) { est.className = 'aviso mal'; est.textContent = x.message; return false; } };
  const deBolsillo = Object.fromEntries(Object.keys(BOLSILLOS[perfil]).map(b => [b, new Map([...objetos].filter(([, n]) => bolsilloEditable(perfil, n) === +b))]));
  const sumar = (n, c) => p.ponObjeto(n, (p.bolsa().find(o => o.n === n)?.c || 0) + c);
  /** Añadir a un bolsillo, solo con lo que va en él. est: donde se dicen sus fallos. */
  function meterEn(b, t, est) {
    const mapa = deBolsillo[b], cual = h('input', { list: 'ed-bolsillo-' + b, autocomplete: 'off', required: true, placeholder: 'Nombre del objeto…', 'aria-label': 'Nuevo en ' + t }), c = h('input', { type: 'number', min: 1, max: Math.max(...[...mapa.values()].map(n => maximoEditable(perfil, n))), value: 1, required: true, 'aria-label': 'Cuántos en ' + t });
    return h('form', { class: 'meter', onsubmit: e => { e.preventDefault(); if (conMochila(() => sumar(buscar(mapa, cual, `un objeto de «${t}»`), +c.value), est)) { pintarMochila(); mochila.querySelector(`[list="ed-bolsillo-${b}"]`).focus(); } } }, cual, c, h('button', { class: 'chico', 'aria-label': 'Añadir a ' + t }, 'Añadir'));
  }
  function pintarMochila() {
    const l = p.bolsa();
    mochila.replaceChildren(...Object.entries(BOLSILLOS[perfil]).map(([b, t]) => { const suyos = l.filter(o => o.bolsillo === +b), est = h('p', { class: 'suave', role: 'status' });
      return h('details', { open: abiertos.has(b), ontoggle: e => { if (e.target.open) abiertos.add(b); else abiertos.delete(b); } }, h('summary', {}, `${t} (${suyos.length})`), h('div', { class: 'bolsillo nuevo' }, meterEn(b, t, est)), est, h('div', { class: 'bolsillo' }, suyos.map(o => {
        const c = h('input', { type: 'number', min: 0, max: Math.max(o.c, maximoEditable(perfil, o.n)), value: o.c, 'aria-label': 'Cantidad de ' + nombreObjeto(o.n), onchange: () => { if (c.value === '' || !conMochila(() => p.ponObjeto(o.n, +c.value), est)) c.value = o.c; else { o.c = +c.value; if (!o.c) pintarMochila(); } } });
        return h('div', {}, iconoObjeto(o.n), h('span', {}, nombreObjeto(o.n)), c, h('button', { type: 'button', class: 'chico', 'aria-label': 'Quitar ' + nombreObjeto(o.n), onclick: () => { conMochila(() => p.ponObjeto(o.n, 0)); pintarMochila(); } }, 'Quitar')); }), !suyos.length && h('p', { class: 'suave' }, 'Vacío.'))); }));
  }
  dinero.onchange = () => { if (dinero.value === '' || !conMochila(() => p.ponDinero(+dinero.value))) dinero.value = p.foto().dinero; };
  const meter = h('form', { class: 'campos', onsubmit: e => { e.preventDefault(); if (conMochila(() => { const n = buscar(objetos, nuevo, 'un objeto'); sumar(n, +cuantos.value); abiertos.add(String(bolsilloEditable(perfil, n))); })) { nuevo.value = ''; cuantos.value = 1; pintarMochila(); nuevo.focus(); } } },
    h('label', {}, 'Objeto para añadir', nuevo), h('label', {}, 'Cantidad', cuantos), h('button', {}, 'Añadir a la mochila'));

  pintarCaja(); pintarMochila(); pintarCambios();
  cuerpo.replaceChildren(salir,
    h('section', { class: 'panel cambiar' }, h('h2', {}, `Partida de ${j.nick}`), h('p', { class: 'suave' }, `La guardada el ${fecha(actual.momento)}. No cambia nada hasta que lo guardes al final.`), !datos && h('div', { class: 'aviso mal' }, 'Faltan los datos de su ROM. Se leen en la pestaña «Premios»; sin ellos solo se puede quitar Pokémon y cambiar la mochila y el dinero.'),
      antes.lista.rotos.length > 0 && h('div', { class: 'aviso mal' }, `Hay ${plural(antes.lista.rotos.length, 'Pokémon dañado', 'Pokémon dañados')} en la partida, que aquí no se ven.`),
      h('h3', {}, 'Pokémon'), h('div', { class: 'campos' }, h('label', {}, 'Dónde', cual), anadir), casillas, editor),
    h('section', { class: 'panel' }, h('h2', {}, 'Mochila y dinero'), h('div', { class: 'campos uno' }, h('label', {}, 'Dinero', dinero)), meter, estM, mochila),
    h('section', { class: 'panel' }, h('h2', {}, 'Cambios sin guardar'), sin, cambios, h('div', { class: 'campos' }, h('label', {}, 'Motivo (opcional, lo ve el jugador)', motivo)), guarda, estado),
    lista('ed-objetos', [...objetos.values()].map(nombreObjeto)), ...Object.entries(deBolsillo).map(([b, m]) => lista('ed-bolsillo-' + b, [...m.values()].map(nombreObjeto))), lista('ed-ataques', [...ataques.values()].map(nombreAtaque)), lista('ed-especies', [...especies.values()].map(n => ESPECIES[n])));
}
