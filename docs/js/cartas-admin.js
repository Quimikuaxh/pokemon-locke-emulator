// Pestaña «Premios» del panel: dar cofres, tiradas e intercambios, crear cartas y premios de la ruleta, y la dirección para OBS.
import { sb, todo } from './api.js';
import { h, plural, fecha, tabla, fila } from './util.js';
import { dibujarRuleta } from './ruleta.js';
import { hacerCarta, queDa, RAREZAS } from './carta.js';
import { faltanDatos, completarDatos } from './randomizado.js';
import { leerRom } from './almacen.js';
import { sabeLeerRom } from './nucleo/rom.js';
import { bolsilloDe } from './nucleo/premios.js';
import { nombreObjeto } from './nucleo/pk.js';
import { ESPECIES, NATURALEZAS } from './nucleo/datos.js';
import { PERFILES } from './nucleo/partida.js';

const TIPOS = { objetos: 'Objetos y dinero', pokemon: 'Un Pokémon', variocolor: 'Convertir un Pokémon en variocolor', vida: 'Recuperar vidas', ruta: 'Repetir la captura de una ruta' };
const COSAS = { cofres: ['cofre', 'cofres'], tiradas: ['tirada', 'tiradas'], intercambios: ['wondertrade', 'wondertrades'] };
const COLORES = ['#d9573f', '#d98a2b', '#4b9a5b', '#2f8f8f', '#3f7fc4', '#8a5cc0', '#c0568f', '#5b6675'];
const opciones = (l, v) => Object.entries(l).map(([k, t]) => h('option', { value: k, selected: String(v) === k }, t));
const lista = async t => { const { data, error } = await t; if (error) throw new Error(error.message); return data; };

/** Lo que tiene un jugador, para su ficha. */
export async function premiosDe({ id, tiradas, intercambios }) {
  const [cof, car] = await Promise.all([lista(sb.from('cofres').select('id').eq('jugador', id).is('abierto', null)), todo(() => sb.from('cartas_jugador').select('*').eq('jugador', id).order('id', { ascending: false }))]);
  const tiene = car.filter(c => !c.usada), usadas = car.filter(c => c.usada);
  return h('section', { class: 'panel' }, h('h2', {}, 'Premios'), h('p', {}, `${plural(cof.length, 'cofre', 'cofres')} sin abrir, ${plural(tiradas, 'tirada', 'tiradas')} de ruleta y ${plural(intercambios, 'wondertrade', 'wondertrades')} sin usar.`),
    h('p', {}, tiene.length ? 'Cartas sin usar: ' + tiene.map(c => c.carta.nombre).join(', ') + '.' : 'No tiene cartas sin usar.'),
    usadas.length > 0 && h('details', {}, h('summary', {}, plural(usadas.length, 'carta usada', 'cartas usadas')), h('ul', {}, usadas.map(c => h('li', {}, `${c.carta.nombre}, el ${fecha(c.usada)}`)))));
}

export async function panelCartas(cuerpo, { cfg, jugadores, hacer, avisar }) {
  const marca = h('p', {}, 'Cargando…'); cuerpo.replaceChildren(marca);
  let cartas, ruleta, faltan, rom;
  try { [cartas, ruleta, faltan, rom] = await Promise.all([todo(() => sb.from('cartas').select('*').order('id')), todo(() => sb.from('ruleta').select('*').order('id')), faltanDatos(cfg), leerRom()]); }
  catch (e) { marca.textContent = 'No se han podido leer los premios: ' + e.message; return; }
  if (!marca.isConnected) return;   // ya ha cambiado de pestaña

  // Para ofrecer solo lo que existe en el juego
  const objetos = new Map(), especies = new Map();
  if (cfg.perfil) for (let n = 1; n <= 638; n++) if (bolsilloDe(cfg.perfil, n) !== null && !/n\.º/.test(nombreObjeto(n))) objetos.set(nombreObjeto(n).toLowerCase(), n);
  for (let n = 1; n <= (PERFILES[cfg.perfil]?.gen === 5 ? 649 : 493); n++) especies.set(ESPECIES[n].toLowerCase(), n);

  /* ── Dar premios ── */
  const marcas = jugadores.filter(j => j.activo).map(j => h('label', { class: 'marca' }, h('input', { type: 'checkbox', name: 'j', value: j.id }), h('span', {}, j.nick)));
  const todos = h('button', { type: 'button', class: 'chico', onclick: () => { const c = marcas.map(m => m.firstChild), si = c.some(x => !x.checked); c.forEach(x => { x.checked = si; }); } }, 'Marcar o quitar todos');
  const dar = h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault(); const ids = marcas.map(m => m.firstChild).filter(x => x.checked).map(x => x.value), n = +e.target.cantidad.value;
    if (!ids.length) return avisar('Marca a algún jugador.', true);
    const que = e.target.que.value; hacer('admin_dar', { que, jugadores: ids, cantidad: n }, `${plural(n, ...COSAS[que])} para ${plural(ids.length, 'jugador', 'jugadores')}.`);
  } }, h('h2', {}, 'Dar premios'), !cartas.some(c => c.activa) && h('div', { class: 'aviso' }, 'Todavía no hay cartas que puedan salir: crea alguna antes de que abran cofres.'),
  marcas.length ? [h('fieldset', { class: 'quien' }, h('legend', {}, 'Para quién'), marcas), todos, h('div', { class: 'campos' }, h('label', {}, 'Qué', h('select', { name: 'que' }, opciones({ cofres: 'Cofres', tiradas: 'Tiradas de ruleta', intercambios: 'Wondertrades' }))), h('label', {}, 'Cuántos a cada uno', h('input', { name: 'cantidad', type: 'number', min: 1, max: 20, value: 1, required: true })), h('button', { class: 'principal' }, 'Dar'))] : h('p', { class: 'suave' }, 'No hay jugadores activos.'));

  /* ── Datos de la ROM ── */
  const falta = faltan.locke || faltan.randomizados.length > 0, est = h('p', { class: 'suave', role: 'status' }), archivo = rom?.sha === cfg.rom_sha256 ? null : h('input', { type: 'file', accept: '.nds', required: true });
  const leer = h('button', { class: 'principal' }, 'Leer');
  const datos = !cfg.rom_sha256 ? null : !sabeLeerRom(cfg.perfil) ? h('div', { class: 'aviso' }, `En ${PERFILES[cfg.perfil]?.nombre || 'este juego'} solo funcionan los premios de vidas y de rutas, y no hay wondertrade.`)
    : falta && h('form', { class: 'panel', onsubmit: async e => {
      e.preventDefault(); leer.disabled = true; est.className = 'suave';
      try { await completarDatos(cfg, archivo?.files[0], t => { est.textContent = t; }); avisar('ROM leída.'); await panelCartas(cuerpo, { cfg, jugadores, hacer, avisar }); }
      catch (x) { console.error(x); est.className = 'aviso mal'; est.textContent = x.message; leer.disabled = false; }
    } }, h('h2', {}, 'Leer los ataques y habilidades'), h('p', {}, 'Salen de la ROM con la que se juega. Hacen falta para el wondertrade y para los premios que dan o cambian un Pokémon.'), h('div', { class: 'campos' }, archivo && h('label', {}, 'ROM del locke', archivo), leer), est);

  /* ── Qué da una carta o un premio ── */
  /** { tipo: el desplegable, especial: lo que pide cada tipo, lee(firme) }. Con firme, falla si falta algo. */
  function elegirEfecto(e0, pintar, tipos = TIPOS) {
    const tipo = h('select', { name: 'tipo' }, opciones(tipos, e0.tipo)), especial = h('div');
    let leerEfecto;
    const numero = (t, v, max, min = 1) => h('input', { type: 'number', min, max, value: v, required: true, 'aria-label': t });
    const PARTES = {
      objetos() {
        const filas = h('div', { class: 'objetos' }), dinero = numero('Dinero', e0.dinero || 0, 999999, 0);
        const poner = (o = { n: 0, c: 1 }) => { const q = h('input', { list: 'lista-objetos', placeholder: 'Nombre del objeto', value: o.n ? nombreObjeto(o.n) : '', 'aria-label': 'Objeto', autocomplete: 'off' }), n = numero('Cantidad', o.c, 99), f = h('div', { class: 'fila' }, q, n, h('button', { type: 'button', class: 'chico', 'aria-label': 'Quitar este objeto', onclick: () => { f.remove(); mas.disabled = false; pintar(); } }, 'Quitar')); f.lee = () => q.value.trim() && { nombre: q.value.trim(), n: objetos.get(q.value.trim().toLowerCase()) || 0, c: +n.value }; filas.append(f); mas.disabled = filas.children.length >= 6; };
        const mas = h('button', { type: 'button', class: 'chico', onclick: () => { poner(); filas.lastChild.firstChild.focus(); } }, 'Añadir otro objeto');
        (e0.objetos?.length ? e0.objetos : [undefined]).forEach(o => poner(o));
        leerEfecto = firme => { const l = [...filas.children].map(f => f.lee()).filter(Boolean), mal = l.find(o => !o.n); if (firme && mal) throw new Error(`«${mal.nombre}» no es un objeto que se pueda dar en este juego. Elígelo de la lista.`); return { objetos: l.filter(o => o.n).map(({ n, c }) => ({ n, c })), dinero: +dinero.value }; };
        return [filas, mas, h('div', { class: 'campos' }, h('label', {}, 'Dinero', dinero))];
      },
      pokemon() {
        const quien = h('input', { list: 'lista-pokemon', required: true, value: e0.especie ? ESPECIES[e0.especie] : '', autocomplete: 'off' }), nivel = numero('Nivel', e0.nivel || 5, 100), nat = h('select', {}, h('option', { value: '' }, 'Al azar'), NATURALEZAS.map((n, i) => h('option', { value: i, selected: e0.naturaleza === i }, n))),
          sexo = h('select', {}, opciones({ '': 'Al azar', m: 'Macho', h: 'Hembra' }, e0.sexo || '')), obj = h('input', { list: 'lista-objetos', value: e0.objeto ? nombreObjeto(e0.objeto) : '', placeholder: 'Ninguno', autocomplete: 'off' }), vario = h('input', { type: 'checkbox', checked: !!e0.variocolor }), perfecto = h('input', { type: 'checkbox', checked: !!e0.perfecto });
        leerEfecto = firme => {
          const especie = especies.get(quien.value.trim().toLowerCase()) || 0, objeto = objetos.get(obj.value.trim().toLowerCase()) || 0;
          if (firme && !especie) throw new Error('Elige un Pokémon de la lista.'); if (firme && obj.value.trim() && !objeto) throw new Error('El objeto que lleva no está en la lista.');
          return { especie, nivel: +nivel.value, ...(nat.value && { naturaleza: +nat.value }), ...(sexo.value && { sexo: sexo.value }), ...(objeto && { objeto }), variocolor: vario.checked, perfecto: perfecto.checked };
        };
        return [h('div', { class: 'campos' }, h('label', {}, 'Pokémon', quien), h('label', {}, 'Nivel', nivel), h('label', {}, 'Naturaleza', nat), h('label', {}, 'Sexo', sexo), h('label', {}, 'Objeto que lleva', obj)),
          h('label', { class: 'marca' }, vario, h('span', {}, 'Variocolor')), h('label', { class: 'marca' }, perfecto, h('span', {}, 'IV perfectos (31 en todo)')), h('p', { class: 'suave' }, 'Llega al PC con los 4 primeros ataques y la primera habilidad que tenga en la ROM del jugador.')];
      },
      vida() { const n = numero('Vidas', e0.cantidad || 1, 99); leerEfecto = () => ({ cantidad: +n.value }); return h('div', { class: 'campos' }, h('label', {}, 'Vidas que recupera', n)); },
      ruta() { leerEfecto = () => ({}); return h('p', { class: 'suave' }, 'El jugador elige una de las rutas donde ya gastó la captura.'); },
      nada() { leerEfecto = () => ({}); return h('p', { class: 'suave' }, 'Gasta la tirada y no se lleva nada.'); },
      variocolor() { leerEfecto = () => ({}); return h('p', { class: 'suave' }, 'El jugador elige uno de sus Pokémon vivos. Conserva sexo, naturaleza, habilidad, nivel y ataques.'); }
    };
    const cambiar = () => especial.replaceChildren(...[PARTES[tipo.value]()].flat()); tipo.onchange = cambiar; cambiar();
    return { tipo, especial, lee: firme => ({ tipo: tipo.value, ...leerEfecto(firme) }) };
  }
  const paletaDe = (color, pintar) => h('div', { class: 'paleta' }, COLORES.map(x => { const b = h('button', { type: 'button', 'aria-label': 'Color ' + x, onclick: () => { color.value = x; pintar(); } }); b.style.background = x; return b; }));

  /* ── Editor de cartas ── */
  const editor = h('div');
  function editar(c = { nombre: '', texto: '', color: COLORES[4], rareza: 'comun', activa: true, efecto: { tipo: 'objetos', objetos: [{ n: 0, c: 1 }] } }, foco = true) {
    const e0 = c.efecto, muestra = h('div', { class: 'muestra' });
    const nombre = h('input', { name: 'nombre', required: true, maxLength: 40, value: c.nombre, autocomplete: 'off' }), texto = h('textarea', { name: 'texto', maxLength: 160, rows: 2, value: c.texto, placeholder: 'Si lo dejas vacío, dice lo que da' });
    const rareza = h('select', { name: 'rareza' }, opciones(RAREZAS, c.rareza)), color = h('input', { name: 'color', type: 'color', value: c.color });
    const activa = h('input', { type: 'checkbox', checked: c.activa });
    const efecto = elegirEfecto(e0, () => pintar());
    const lee = firme => ({ nombre: nombre.value.trim(), texto: texto.value.trim(), color: color.value, rareza: rareza.value, activa: activa.checked, efecto: efecto.lee(firme) });
    const pintar = () => { const x = lee(); if (x.efecto.tipo === 'pokemon' && !x.efecto.especie) x.texto ||= 'Elige un Pokémon'; if (x.efecto.tipo === 'objetos' && !x.efecto.objetos.length && !x.efecto.dinero) x.texto ||= 'Elige lo que da'; muestra.replaceChildren(hacerCarta({ ...x, nombre: x.nombre || 'Sin nombre' })); };
    editor.replaceChildren(h('form', { class: 'panel', oninput: pintar, onchange: pintar, onsubmit: async e => {
      e.preventDefault(); let x; try { x = lee(true); } catch (y) { return avisar(y.message, true); }
      await hacer('admin_carta', { ...x, ...(c.id && { id: c.id }) }, c.id ? 'Carta cambiada.' : 'Carta creada.');
    } }, h('h2', { tabIndex: -1 }, c.id ? 'Cambiar carta' : 'Nueva carta'), h('div', { class: 'editor' }, h('div', {},
      h('div', { class: 'campos' }, h('label', {}, 'Nombre', nombre), h('label', {}, 'Rareza', rareza)), h('label', {}, 'Texto', texto),
      h('div', { class: 'campos arriba' }, h('label', {}, 'Qué da', efecto.tipo), h('div', {}, h('label', {}, 'Color', color), paletaDe(color, () => pintar()))), efecto.especial,
      h('label', { class: 'marca' }, activa, h('span', {}, 'Puede salir en los cofres')),
      h('div', { class: 'fila' }, h('button', { class: 'principal' }, c.id ? 'Guardar cambios' : 'Crear carta'), c.id && h('button', { type: 'button', onclick: () => editar(undefined) }, 'Cancelar'))), muestra)));
    pintar(); if (foco) { editor.scrollIntoView({ block: 'start' }); editor.querySelector('h2').focus({ preventScroll: true }); }
  }
  editar(undefined, false);

  /* ── Mazo ── */
  const peso = { comun: 10, rara: 5, epica: 2, legendaria: 1 }, total = cartas.filter(c => c.activa).reduce((s, c) => s + peso[c.rareza], 0);
  const mazo = h('section', { class: 'panel' }, h('h2', {}, cartas.length ? plural(cartas.length, 'carta', 'cartas') : 'Cartas'),
    h('form', { onsubmit: e => { e.preventDefault(); hacer('admin_config', { cofre_cartas: e.target.n.value }, 'Guardado.'); } }, h('div', { class: 'campos' }, h('label', {}, 'Cartas que salen de cada cofre', h('input', { name: 'n', type: 'number', min: 1, max: 10, value: cfg.cofre_cartas ?? 3, required: true })), h('button', {}, 'Guardar'))),
    cartas.length ? h('div', { class: 'mano' }, cartas.map(c => h('div', { class: 'enmano' + (c.activa ? '' : ' apagada') }, hacerCarta(c), h('p', { class: 'suave' }, c.activa ? `Probabilidad: ${Math.round(peso[c.rareza] / total * 100) || '<1'} %` : 'No sale'), c.texto && h('p', { class: 'suave' }, queDa(c.efecto)),
      h('div', { class: 'fila' }, h('button', { class: 'chico', 'aria-label': 'Cambiar ' + c.nombre, onclick: () => editar(c) }, 'Cambiar'), h('button', { class: 'chico peligro', 'aria-label': 'Borrar ' + c.nombre, onclick: () => { if (confirm(`Se borrará «${c.nombre}» y dejará de salir en los cofres. Quien ya la tenga la conserva. ¿Borrarla?`)) hacer('admin_borrar_carta', { id: c.id }, 'Carta borrada.'); } }, 'Borrar')))))
      : h('p', { class: 'suave' }, 'Todavía no hay ninguna.'));

  /* ── Ruleta ── */
  const pesoRuleta = ruleta.filter(p => p.activa).reduce((s, p) => s + p.peso, 0), porciento = p => { const x = p.peso / pesoRuleta * 100; return x < 1 ? 'menos del 1 %' : x > 99 && x < 100 ? 'más del 99 %' : Math.round(x) + ' %'; };
  const editorRuleta = h('div');
  function editarPremio(p = { nombre: '', color: COLORES[ruleta.length % COLORES.length], peso: 10, activa: true, efecto: { tipo: 'objetos' } }, foco = true) {
    const color = h('input', { type: 'color', value: p.color }), activa = h('input', { type: 'checkbox', checked: p.activa }), efecto = elegirEfecto(p.efecto, () => {}, { ...TIPOS, nada: 'Nada' });
    const nombre = h('input', { required: true, maxLength: 24, value: p.nombre, autocomplete: 'off' }), peso = h('input', { type: 'number', min: 1, max: 1000, value: p.peso, required: true });
    editorRuleta.replaceChildren(h('form', { onsubmit: async e => {
      e.preventDefault(); let x; try { x = efecto.lee(true); } catch (y) { return avisar(y.message, true); }
      await hacer('admin_ruleta', { ...(p.id && { id: p.id }), nombre: nombre.value, color: color.value, peso: +peso.value, activa: activa.checked, efecto: x }, p.id ? 'Premio cambiado.' : 'Premio añadido.');
    } }, h('h3', { tabIndex: -1 }, p.id ? 'Cambiar premio' : 'Nuevo premio'), h('div', { class: 'campos arriba' }, h('label', {}, 'Nombre', nombre), h('label', {}, 'Peso (cuanto más, más sale)', peso), h('div', {}, h('label', {}, 'Color', color), paletaDe(color, () => {})), h('label', {}, 'Qué da', efecto.tipo)), efecto.especial,
      h('label', { class: 'marca' }, activa, h('span', {}, 'Está en la ruleta')), h('div', { class: 'fila' }, h('button', { class: 'principal' }, p.id ? 'Guardar cambios' : 'Añadir premio'), p.id && h('button', { type: 'button', onclick: () => editarPremio(undefined) }, 'Cancelar'))));
    if (foco) { editorRuleta.scrollIntoView({ block: 'start' }); editorRuleta.querySelector('h3').focus({ preventScroll: true }); }
  }
  editarPremio(undefined, false);
  const CAB = ['Premio', 'Qué da', 'Probabilidad', ''];
  const girable = h('section', { class: 'panel' }, h('h2', {}, 'Ruleta'), h('p', { class: 'suave' }, 'Cada tirada da un premio de esta lista. Le llega al jugador como una carta, para usarla cuando quiera.'),
    ruleta.length > 0 && h('div', { class: 'ruleta-lista' }, ruleta.some(p => p.activa) && dibujarRuleta(ruleta.filter(p => p.activa)).nodo, tabla(CAB, ruleta.map(p => fila(CAB, [p.nombre, p.efecto.tipo === 'nada' ? 'Nada' : queDa(p.efecto), p.activa ? porciento(p) : 'No está en la ruleta',
      h('div', { class: 'fila' }, h('button', { class: 'chico', 'aria-label': 'Cambiar ' + p.nombre, onclick: () => editarPremio(p) }, 'Cambiar'), h('button', { class: 'chico peligro', 'aria-label': 'Borrar ' + p.nombre, onclick: () => { if (confirm(`Se quitará «${p.nombre}» de la ruleta. Quien ya lo tenga lo conserva. ¿Borrarlo?`)) hacer('admin_borrar_ruleta', { id: p.id }, 'Premio borrado.'); } }, 'Borrar'))]))) ), editorRuleta);

  /* ── Medallas y wondertrade ── */
  const reglas = h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); const f = e.target; hacer('admin_config', { medalla_tiradas: f.t.value, medalla_intercambios: f.i.value, wonder_legendarios: f.l.checked }, 'Guardado.'); } }, h('h2', {}, 'Premios por medalla y wondertrade'),
    h('p', { class: 'suave' }, 'Los reciben solos al guardar con una medalla nueva. Las que ya tenían antes de cambiar esto no cuentan.'),
    h('div', { class: 'campos' }, h('label', {}, 'Tiradas de ruleta por medalla', h('input', { name: 't', type: 'number', min: 0, max: 10, value: cfg.medalla_tiradas ?? 0, required: true })), h('label', {}, 'Wondertrades por medalla', h('input', { name: 'i', type: 'number', min: 0, max: 10, value: cfg.medalla_intercambios ?? 0, required: true }))),
    h('p', { class: 'suave' }, 'En el wondertrade, el jugador da un Pokémon vivo y recibe otro al azar, con naturaleza al azar y el mismo nivel.'),
    h('label', { class: 'marca' }, h('input', { type: 'checkbox', name: 'l', checked: cfg.wonder_legendarios !== false }), h('span', {}, 'Pueden tocar legendarios')), h('button', { class: 'principal' }, 'Guardar'));

  /* ── OBS ── */
  const dir = cfg.obs_clave && new URL('obs.html#' + cfg.obs_clave, location.href).href;
  const obs = h('section', { class: 'panel' }, h('h2', {}, 'Cofres en el directo'), h('p', {}, 'Añade esta dirección en OBS como fuente de navegador, de 1920×1080. Enseña cada cofre cuando un jugador lo abre, con su nombre y sus cartas.'),
    dir ? h('p', { class: 'suave' }, 'Quien tenga la dirección puede verlo. Si se te escapa en pantalla, cámbiala.') : h('p', { class: 'suave' }, 'Todavía no hay ninguna dirección.'),
    h('div', { class: 'fila' }, dir && h('button', { onclick: async e => { try { await navigator.clipboard.writeText(dir); e.target.textContent = 'Copiada'; } catch { prompt('Copia la dirección:', dir); } } }, 'Copiar la dirección'),
      h('button', { class: dir ? 'peligro' : 'principal', onclick: () => { if (!dir || confirm('La dirección actual dejará de funcionar y habrá que poner la nueva en OBS. ¿Cambiarla?')) hacer('admin_obs_clave', {}, dir ? 'Dirección cambiada.' : 'Dirección creada.'); } }, dir ? 'Cambiar la dirección' : 'Crear la dirección')));

  const datalist = (id, l) => h('datalist', { id }, l.map(t => h('option', { value: t })));
  cuerpo.replaceChildren(...[datos, dar, reglas, editor, mazo, girable, obs, datalist('lista-objetos', [...objetos.values()].map(nombreObjeto)), datalist('lista-pokemon', [...especies.values()].map(n => ESPECIES[n]))].filter(Boolean));
}
