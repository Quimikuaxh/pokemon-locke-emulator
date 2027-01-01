// Pestaña «Premios» del panel: dar cofres, tiradas e intercambios, y crear cartas y premios de la ruleta.
import { sb, todo } from './api.js';
import { h, plural, fecha, tabla, fila } from './util.js';
import { dibujarRuleta } from './ruleta.js';
import { editorObjetos, listaObjetos, objetosDe } from './objetos.js';
import { hacerCarta, queDa, RAREZAS } from './carta.js';
import { leerDibujosCon, prepararDibujo } from './dibujos.js';
import { faltanDatos, completarDatos } from './randomizado.js';
import { leerRom } from './almacen.js';
import { EXTENSIONES } from './nucleo/juegos/index.js';
import { nombreEspecie, nombreObjeto } from './nucleo/pk.js';
import { premiables } from './nucleo/entrenadores.js';
import { seEdita } from './nucleo/premios.js';
import { NATURALEZAS } from './nucleo/datos.js';
import { PERFILES } from './nucleo/partida.js';
import { especiesDe, porAdaptar } from './nucleo/adaptar.js';
import { enFrase } from './configuracion.js';

leerDibujosCon(async ids => { const { data, error } = await sb.from('dibujos').select('id, datos').in('id', ids); if (error) throw error; return data; });
const TIPOS = { objetos: 'Objetos y dinero', pokemon: 'Un Pokémon', variocolor: 'Convertir un Pokémon en variocolor', naturaleza: 'Cambiar la naturaleza de un Pokémon', habilidad: 'Cambiar la habilidad de un Pokémon', revivir: 'Revivir a un Pokémon', vida: 'Ganar o perder vidas', dar_vida: 'Dar una vida a otro jugador', ruta: 'Repetir la captura de una ruta', premios: 'Cofres, tiradas o wondertrades', sorteo: 'Una cosa al azar entre varias', manual: 'Lo aplica la administración' };
const EN_SORTEO = { objetos: TIPOS.objetos, vida: TIPOS.vida, premios: TIPOS.premios, nada: 'Nada' };
const COSAS = { cofres: ['cofre', 'cofres'], tiradas: ['tirada', 'tiradas'], intercambios: ['wondertrade', 'wondertrades'] };
// De la 1.ª a la 5.ª generación
const INICIALES = [[1, 4, 7], [152, 155, 158], [252, 255, 258], [387, 390, 393], [495, 498, 501]];
const LEGENDARIOS = { true: 'Pueden tocar', false: 'No tocan', solo: 'Solo legendarios' };   // los de portada, nunca: no son legales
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
  const objetos = objetosDe(cfg.perfil), especies = new Map();
  for (const n of especiesDe(cfg.perfil)) especies.set(nombreEspecie(n).toLowerCase(), n);

  const pct = cfg.cofre_rarezas || { comun: 60, rara: 25, epica: 10, legendaria: 5 }, falla = x => porAdaptar(x.efecto, cfg.perfil, x.juego), activas = cartas.filter(c => c.activa && pct[c.rareza] > 0 && !falla(c)), cuantas = k => activas.filter(c => c.rareza === k).length;

  /* ── Lo que viene de otro juego ── */
  const pendientes = enFrase({ cartas: cartas.filter(falla).length, ruleta: ruleta.filter(falla).length });
  const adaptar = pendientes && h('div', { class: 'aviso mal' }, `Hay que adaptar a este juego ${pendientes}. No salen hasta entonces. Más abajo se ve cuáles y por qué.`);
  /** El motivo por el que no sale, y si solo es por revisar (una MT), un botón para darlo por bueno. */
  const motivo = x => { const m = falla(x); return m && h('p', { class: 'adaptar' }, h('strong', {}, 'Sin adaptar: '), m + '.'); };
  const valeAsi = (x, accion, bien) => falla(x) && !porAdaptar(x.efecto, cfg.perfil, cfg.perfil) && h('button', { class: 'chico asi', 'aria-label': 'Dejar así ' + x.nombre, onclick: () => hacer(accion, x, bien) }, 'Dejar así');

  /* ── Dar premios ── */
  const marcas = jugadores.filter(j => j.activo).map(j => h('label', { class: 'marca' }, h('input', { type: 'checkbox', name: 'j', value: j.id }), h('span', {}, j.nick)));
  const todos = h('button', { type: 'button', class: 'chico', onclick: () => { const c = marcas.map(m => m.firstChild), si = c.some(x => !x.checked); c.forEach(x => { x.checked = si; }); } }, 'Marcar o quitar todos');
  const dar = h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault(); const ids = marcas.map(m => m.firstChild).filter(x => x.checked).map(x => x.value), n = +e.target.cantidad.value;
    if (!ids.length) return avisar('Marca a algún jugador.', true);
    const que = e.target.que.value; hacer('admin_dar', { que, jugadores: ids, cantidad: n }, `${plural(n, ...COSAS[que])} para ${plural(ids.length, 'jugador', 'jugadores')}.`);
  } }, h('h2', {}, 'Dar premios'), !activas.length && h('div', { class: 'aviso' }, 'Todavía no hay cartas que puedan salir: crea alguna antes de que abran cofres.'),
  marcas.length ? [h('fieldset', { class: 'quien' }, h('legend', {}, 'Para quién'), marcas), todos, h('div', { class: 'campos' }, h('label', {}, 'Qué', h('select', { name: 'que' }, opciones({ cofres: 'Cofres', tiradas: 'Tiradas de ruleta', intercambios: 'Wondertrades' }))), h('label', {}, 'Cuántos a cada uno', h('input', { name: 'cantidad', type: 'number', min: 1, max: 20, value: 1, required: true })), h('button', { class: 'principal' }, 'Dar'))] : h('p', { class: 'suave' }, 'No hay jugadores activos.'));

  /* ── Datos de la ROM ── */
  const falta = faltan.locke || faltan.randomizados.length > 0, est = h('p', { class: 'suave', role: 'status' }), archivo = rom?.sha === cfg.rom_sha256 ? null : h('input', { type: 'file', accept: EXTENSIONES, required: true });
  const leer = h('button', { class: 'principal' }, 'Leer');
  const datos = !cfg.rom_sha256 ? null : !seEdita(cfg.perfil) ? h('div', { class: 'aviso' }, `En ${PERFILES[cfg.perfil]?.nombre || 'este juego'} solo funcionan los premios de vidas y de rutas, y no hay wondertrade.`)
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
        const lista = editorObjetos(objetos, e0.objetos, { alCambiar: () => pintar() }), dinero = numero('Dinero', e0.dinero || 0, 999999, 0);
        const modo = h('select', {}, opciones({ '': 'Todo lo de la lista', ...(tipos !== EN_SORTEO && { elige: 'El jugador elige uno' }), azar: 'Uno al azar' }, e0.modo || '')), reparto = tipos !== EN_SORTEO && h('select', {}, opciones({ '': 'Quien la usa', elige: 'Quien la usa u otro jugador', ambos: 'Quien la usa y otro jugador' }, e0.reparto || ''));
        const ver = () => { if (reparto) { reparto.disabled = modo.value === 'elige'; if (reparto.disabled) reparto.value = ''; } }; modo.onchange = () => { ver(); pintar(); }; ver();
        leerEfecto = firme => ({ objetos: lista.lee(firme), dinero: +dinero.value, ...(modo.value && { modo: modo.value }), ...(reparto?.value && { reparto: reparto.value }) });
        return [...lista.nodos, h('p', { class: 'suave' }, 'Escribe «Lista» para añadir de golpe bayas, MT, objetos evolutivos, competitivos y demás.'), h('div', { class: 'campos' }, h('label', {}, 'Cuáles se lleva', modo), reparto && h('label', {}, 'Para quién', reparto), h('label', {}, 'Dinero', dinero))];
      },
      pokemon() {
        const cual = h('select', {}, opciones({ uno: 'Uno concreto', azar: 'Uno al azar', lista: 'El jugador elige entre varios', sorteo: 'Uno al azar entre varios' }, e0.azar ? 'azar' : e0.especies ? (e0.sorteo ? 'sorteo' : 'lista') : 'uno'));
        const quien = h('input', { list: 'lista-pokemon', value: e0.especie ? nombreEspecie(e0.especie) : '', autocomplete: 'off' }), leg = h('select', {}, opciones(LEGENDARIOS, e0.legendarios ?? true));
        const varios = h('textarea', { rows: 2, placeholder: 'Nombres separados por comas', autocomplete: 'off' }, (e0.especies || []).map(n => nombreEspecie(n)).join(', '));
        const nombres = () => varios.value.split(/[,\n]/).map(x => x.trim()).filter(Boolean);
        const iniciales = h('div', { class: 'fila iniciales' }, INICIALES.map((l, i) => l.every(n => especies.get(nombreEspecie(n).toLowerCase())) && h('button', { type: 'button', class: 'chico', onclick: () => { varios.value = [...new Set([...nombres(), ...l.map(n => nombreEspecie(n))])].join(', '); pintar(); } }, `Iniciales de ${i + 1}.ª`)));
        const enUno = h('label', {}, 'Pokémon', quien), enAzar = h('label', {}, 'Legendarios', leg), enLista = h('div', {}, h('label', {}, 'Pokémon entre los que elige', varios), iniciales), conLista = () => ['lista', 'sorteo'].includes(cual.value);
        const ver = () => { enUno.hidden = cual.value !== 'uno'; enAzar.hidden = cual.value !== 'azar'; enLista.hidden = !conLista(); enLista.querySelector('label').firstChild.data = cual.value === 'sorteo' ? 'Pokémon que pueden tocar' : 'Pokémon entre los que elige'; quien.required = !enUno.hidden; varios.required = !enLista.hidden; }; cual.onchange = () => { ver(); pintar(); }; ver();
        const nat = h('select', {}, h('option', { value: '' }, 'Al azar'), NATURALEZAS.map((n, i) => h('option', { value: i, selected: e0.naturaleza === i }, n))),
          sexo = h('select', {}, opciones({ '': 'Al azar', m: 'Macho', h: 'Hembra' }, e0.sexo || '')), obj = h('input', { list: 'lista-objetos', value: e0.objeto ? nombreObjeto(e0.objeto) : '', placeholder: 'Ninguno', autocomplete: 'off' }), vario = h('input', { type: 'checkbox', checked: !!e0.variocolor }), perfecto = h('input', { type: 'checkbox', checked: !!e0.perfecto });
        leerEfecto = firme => {
          const especie = especies.get(quien.value.trim().toLowerCase()) || 0, lista = conLista() && nombres().map(x => ({ x, n: especies.get(x.toLowerCase()) })), falta = lista && lista.find(y => !y.n), objeto = objetos.get(obj.value.trim().toLowerCase()) || 0;
          if (firme && falta) throw new Error(`«${falta.x}» no es un Pokémon de este juego.`); if (firme && cual.value === 'uno' && !especie) throw new Error('Elige un Pokémon de la lista.'); if (firme && obj.value.trim() && !objeto) throw new Error('El objeto que lleva no está en la lista.');
          return { ...(lista ? { especies: [...new Set(lista.map(y => y.n).filter(Boolean))], ...(cual.value === 'sorteo' && { sorteo: true }) } : cual.value === 'azar' ? { azar: true, legendarios: leg.value === 'solo' ? 'solo' : leg.value === 'true' } : { especie }), ...(nat.value && { naturaleza: +nat.value }), ...(sexo.value && { sexo: sexo.value }), ...(objeto && { objeto }), variocolor: vario.checked, perfecto: perfecto.checked };
        };
        return [h('div', { class: 'campos' }, h('label', {}, 'Cuál', cual), enUno, enAzar, h('label', {}, 'Naturaleza', nat), h('label', {}, 'Sexo', sexo), h('label', {}, 'Objeto que lleva', obj)), enLista,
          h('label', { class: 'marca' }, vario, h('span', {}, 'Variocolor')), h('label', { class: 'marca' }, perfecto, h('span', {}, 'IV perfectos (31 en todo)')), h('p', { class: 'suave' }, 'Llega al PC a nivel 1, con los 4 primeros ataques y la primera habilidad que tenga en la ROM del jugador.')];
      },
      vida() { const n = numero('Vidas', e0.cantidad || 1, 99, -99); leerEfecto = () => ({ cantidad: +n.value }); return h('div', { class: 'campos' }, h('label', {}, 'Vidas (con un menos, las pierde)', n)); },
      ruta() { const v = h('input', { type: 'checkbox', checked: !!e0.mismo }); leerEfecto = () => ({ mismo: v.checked }); return [h('p', { class: 'suave' }, 'El jugador elige una de las rutas donde ya gastó la captura.'), h('label', { class: 'marca' }, v, h('span', {}, 'Solo si falló la captura, y con el mismo Pokémon'))]; },
      naturaleza() {
        const cual = h('select', {}, opciones({ '': 'La que elija el jugador', azar: 'Una al azar' }, e0.azar ? 'azar' : ''), NATURALEZAS.map((n, i) => h('option', { value: i, selected: e0.naturaleza === i }, n)));
        leerEfecto = () => (cual.value === 'azar' ? { azar: true } : cual.value ? { naturaleza: +cual.value } : {});
        return [h('div', { class: 'campos' }, h('label', {}, 'Qué naturaleza', cual)), h('p', { class: 'suave' }, 'El jugador elige uno de sus Pokémon vivos. Conserva lo demás.')];
      },
      habilidad() { leerEfecto = () => ({}); return h('p', { class: 'suave' }, 'El jugador elige uno de sus Pokémon vivos y ve cuál sería la nueva: la otra que tiene su especie en su ROM.'); },
      revivir() { const v = h('input', { type: 'checkbox', checked: !!e0.vida }); leerEfecto = () => ({ vida: v.checked }); return [h('p', { class: 'suave' }, 'El jugador elige uno de sus muertos que siga en su partida guardada. Vuelve a contar como vivo.'), h('label', { class: 'marca' }, v, h('span', {}, 'Recupera también la vida que costó'))]; },
      dar_vida() { leerEfecto = () => ({}); return h('p', { class: 'suave' }, 'El jugador elige a quién. Tiene que quedarle al menos una.'); },
      premios() {
        const que = h('select', {}, opciones({ cofres: 'Cofres', tiradas: 'Tiradas de ruleta', intercambios: 'Wondertrades' }, e0.que || 'cofres')), n = numero('Cantidad', e0.n || 1, 20), c = h('input', { type: 'number', min: 1, max: 10, value: e0.cartas || '', placeholder: 'Las de siempre' }), enC = h('label', {}, 'Cartas de cada cofre', c);
        const ver = () => { enC.hidden = que.value !== 'cofres'; }; que.onchange = () => { ver(); pintar(); }; ver();
        leerEfecto = () => ({ que: que.value, n: +n.value, ...(que.value === 'cofres' && c.value && { cartas: +c.value }) }); return h('div', { class: 'campos' }, h('label', {}, 'Qué recibe', que), h('label', {}, 'Cuántos', n), enC);
      },
      manual() { const v = h('input', { type: 'checkbox', checked: !!e0.jugador }); leerEfecto = () => ({ jugador: v.checked }); return [h('p', { class: 'suave' }, 'Para lo que la web no puede hacer sola. Al usarla os llega una notificación. Explica en el texto en qué consiste.'), h('label', { class: 'marca' }, v, h('span', {}, 'El jugador elige a otro jugador'))]; },
      sorteo() {
        const filas = h('div', { class: 'sorteo' }), mas = h('button', { type: 'button', class: 'chico', onclick: () => { poner(); pintar(); filas.lastChild.querySelector('select').focus(); } }, 'Añadir resultado');
        const numerar = () => { [...filas.children].forEach((f, i) => { f.firstChild.textContent = `Resultado ${i + 1}`; }); mas.disabled = filas.children.length >= 10; };
        const poner = (x = { tipo: 'vida' }) => { const ef = elegirEfecto(x, () => pintar(), EN_SORTEO), f = h('fieldset', {}, h('legend', {}), h('div', { class: 'fila' }, h('label', {}, 'Qué da este', ef.tipo), h('button', { type: 'button', class: 'chico', onclick: () => { f.remove(); numerar(); pintar(); mas.focus(); } }, 'Quitar')), ef.especial); f.lee = ef.lee; filas.append(f); numerar(); };
        (e0.efectos?.length ? e0.efectos : [{ tipo: 'vida' }, { tipo: 'nada' }]).forEach(x => poner(x));
        leerEfecto = firme => ({ efectos: [...filas.children].map(f => f.lee(firme)) }); return [h('p', { class: 'suave' }, 'Sale uno, todos con la misma probabilidad.'), filas, mas];
      },
      nada() { leerEfecto = () => ({}); return h('p', { class: 'suave' }, 'Se gasta y no se lleva nada.'); },
      variocolor() { leerEfecto = () => ({}); return h('p', { class: 'suave' }, 'El jugador elige uno de sus Pokémon vivos. Conserva sexo, naturaleza, habilidad, nivel y ataques.'); }
    };
    const cambiar = () => especial.replaceChildren(...[PARTES[tipo.value]()].flat().filter(Boolean)); tipo.onchange = cambiar; cambiar();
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
    // Sin tocar, la que tuviera; elegida, sus datos; quitada, null
    let imagen; const archivo = h('input', { type: 'file', accept: 'image/png,image/webp,image/jpeg', onchange: async () => { const a = archivo.files[0]; if (!a) return; guarda.disabled = true; try { imagen = await prepararDibujo(a, color.value); } catch (e) { avisar(e.message, true); archivo.value = ''; } guarda.disabled = false; pintar(); } });
    const quitar = h('button', { type: 'button', class: 'peligro', onclick: () => { imagen = null; archivo.value = ''; pintar(); archivo.focus(); } }, 'Quitar imagen'), guarda = h('button', { class: 'principal' }, c.id ? 'Guardar cambios' : 'Crear carta');
    const lee = firme => ({ nombre: nombre.value.trim(), texto: texto.value.trim(), color: color.value, rareza: rareza.value, activa: activa.checked, efecto: efecto.lee(firme) });
    const pintar = () => { const x = lee(); if (x.efecto.tipo === 'pokemon' && !x.efecto.especie && !x.efecto.azar && !x.efecto.especies?.length) x.texto ||= 'Elige un Pokémon'; if (x.efecto.tipo === 'objetos' && !x.efecto.objetos.length && !x.efecto.dinero) x.texto ||= 'Elige lo que da'; muestra.replaceChildren(hacerCarta({ ...x, nombre: x.nombre || 'Sin nombre', ...(imagen ? { imagen } : imagen === undefined && { dibujo: c.dibujo }) })); quitar.hidden = !(imagen || (imagen === undefined && c.dibujo)); };
    editor.replaceChildren(h('form', { class: 'panel', oninput: pintar, onchange: pintar, onsubmit: async e => {
      e.preventDefault(); let x; try { x = lee(true); } catch (y) { return avisar(y.message, true); }
      await hacer('admin_carta', { ...x, ...(c.id && { id: c.id }), ...(imagen !== undefined && { imagen }) }, c.id ? 'Carta cambiada.' : 'Carta creada.');
    } }, h('h2', { tabIndex: -1 }, c.id ? 'Cambiar carta' : 'Nueva carta'), h('div', { class: 'editor' }, h('div', {},
      h('div', { class: 'campos' }, h('label', {}, 'Nombre', nombre), h('label', {}, 'Rareza', rareza)), h('label', {}, 'Texto', texto),
      h('div', { class: 'imagen-carta' }, h('label', {}, 'Imagen (opcional)', archivo), quitar), h('p', { class: 'suave' }, 'Llena el hueco del dibujo: se recorta por los bordes si no es casi cuadrada. Sin imagen, sale el icono de lo que da.'),
      h('div', { class: 'campos arriba' }, h('label', {}, 'Qué da', efecto.tipo), h('div', {}, h('label', {}, 'Color', color), paletaDe(color, () => pintar()))), efecto.especial,
      h('label', { class: 'marca' }, activa, h('span', {}, 'Puede salir en los cofres')),
      h('div', { class: 'fila' }, guarda, c.id && h('button', { type: 'button', onclick: () => editar(undefined) }, 'Cancelar'))), muestra)));
    pintar(); if (foco) { editor.scrollIntoView({ block: 'start' }); editor.querySelector('h2').focus({ preventScroll: true }); }
  }
  editar(undefined, false);

  /* ── Mazo ── */
  const total = Object.keys(RAREZAS).filter(cuantas).reduce((s, k) => s + pct[k], 0), prob = c => { const x = pct[c.rareza] / total / cuantas(c.rareza) * 100; return x < 1 ? 'menos del 1 %' : Math.round(x) + ' %'; };
  const suma = h('p', { class: 'suave', role: 'status' }), rarezas = Object.fromEntries(Object.entries(RAREZAS).map(([k]) => [k, h('input', { type: 'number', min: 0, max: 100, value: pct[k], required: true })]));
  const sumar = () => { const n = Object.values(rarezas).reduce((s, x) => s + +x.value, 0); suma.textContent = n === 100 ? 'Suman 100 %.' : `Suman ${n} %, y tienen que sumar 100.`; return n === 100; }; sumar();
  const reparto = h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); if (!sumar()) return avisar('Las cuatro probabilidades tienen que sumar 100.', true); hacer('admin_config', { cofre_cartas: e.target.n.value, cofre_rarezas: Object.fromEntries(Object.entries(rarezas).map(([k, x]) => [k, +x.value])) }, 'Guardado.'); } }, h('h2', {}, 'Qué sale de un cofre'),
    h('div', { class: 'campos' }, h('label', {}, 'Cartas que salen de cada cofre', h('input', { name: 'n', type: 'number', min: 1, max: 10, value: cfg.cofre_cartas ?? 3, required: true }))),
    h('div', { class: 'campos rarezas', oninput: sumar }, Object.entries(RAREZAS).map(([k, t]) => h('label', {}, t + ' (%)', rarezas[k]))), suma,
    h('p', { class: 'suave' }, 'Para cada carta se sortea primero la rareza y luego una de las suyas. Si una rareza no tiene cartas, su parte se reparte entre las demás. Con 0 no sale nunca.'), h('button', { class: 'principal' }, 'Guardar'));
  const mazo = h('section', { class: 'panel' }, h('h2', {}, cartas.length ? plural(cartas.length, 'carta', 'cartas') : 'Cartas'),
    cartas.length ? h('div', { class: 'mano' }, cartas.map(c => h('div', { class: 'enmano' + (c.activa && !falla(c) ? '' : ' apagada') }, hacerCarta(c), motivo(c) || h('p', { class: 'suave' }, activas.includes(c) ? `Probabilidad: ${prob(c)}` : 'No sale'), c.texto && h('p', { class: 'suave' }, queDa(c.efecto)),
      h('div', { class: 'fila' }, valeAsi(c, 'admin_carta', 'Carta revisada.'), h('button', { class: 'chico', 'aria-label': 'Cambiar ' + c.nombre, onclick: () => editar(c) }, 'Cambiar'), h('button', { class: 'chico peligro', 'aria-label': 'Borrar ' + c.nombre, onclick: () => { if (confirm(`Se borrará «${c.nombre}» y dejará de salir en los cofres. Quien ya la tenga la conserva. ¿Borrarla?`)) hacer('admin_borrar_carta', { id: c.id }, 'Carta borrada.'); } }, 'Borrar')))))
      : h('p', { class: 'suave' }, 'Todavía no hay ninguna.'));

  /* ── Ruleta ── */
  const enRueda = ruleta.filter(p => p.activa && !falla(p)), pesoRuleta = enRueda.reduce((s, p) => s + p.peso, 0), porciento = p => { const x = p.peso / pesoRuleta * 100; return x < 1 ? 'menos del 1 %' : x > 99 && x < 100 ? 'más del 99 %' : Math.round(x) + ' %'; };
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
    ruleta.length > 0 && h('div', { class: 'ruleta-lista' }, enRueda.length > 0 && dibujarRuleta(enRueda).nodo, tabla(CAB, ruleta.map(p => fila(CAB, [p.nombre, p.efecto.tipo === 'nada' ? 'Nada' : queDa(p.efecto), motivo(p) || (p.activa ? porciento(p) : 'No está en la ruleta'),
      h('div', { class: 'fila' }, valeAsi(p, 'admin_ruleta', 'Premio revisado.'), h('button', { class: 'chico', 'aria-label': 'Cambiar ' + p.nombre, onclick: () => editarPremio(p) }, 'Cambiar'), h('button', { class: 'chico peligro', 'aria-label': 'Borrar ' + p.nombre, onclick: () => { if (confirm(`Se quitará «${p.nombre}» de la ruleta. Quien ya lo tenga lo conserva. ¿Borrarlo?`)) hacer('admin_borrar_ruleta', { id: p.id }, 'Premio borrado.'); } }, 'Borrar'))]))) ), editorRuleta);

  /* ── Medallas y wondertrade ── */
  const reglas = h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); const f = e.target; hacer('admin_config', { medalla_tiradas: f.t.value, medalla_intercambios: f.i.value, wonder_legendarios: f.l.checked }, 'Guardado.'); } }, h('h2', {}, 'Premios por medalla y wondertrade'),
    h('p', { class: 'suave' }, 'Los reciben solos al guardar con una medalla nueva. Las que ya tenían antes de cambiar esto no cuentan.'),
    h('div', { class: 'campos' }, h('label', {}, 'Tiradas de ruleta por medalla', h('input', { name: 't', type: 'number', min: 0, max: 10, value: cfg.medalla_tiradas ?? 0, required: true })), h('label', {}, 'Wondertrades por medalla', h('input', { name: 'i', type: 'number', min: 0, max: 10, value: cfg.medalla_intercambios ?? 0, required: true }))),
    h('p', { class: 'suave' }, 'En el wondertrade, el jugador da un Pokémon vivo y recibe otro al azar, con naturaleza al azar y el mismo nivel.'),
    h('label', { class: 'marca' }, h('input', { type: 'checkbox', name: 'l', checked: cfg.wonder_legendarios !== false }), h('span', {}, 'Pueden tocar legendarios')), h('p', { class: 'suave' }, 'Los de portada (Mewtwo, Lugia, Ho-Oh, Groudon…) no salen nunca.'), h('button', { class: 'principal' }, 'Guardar'));

  /* ── Premios por ganar a alguien concreto ── */
  const rivales = premiables(cfg.perfil), grupoDe = c => (c === 'Líder' ? 'Líderes de gimnasio' : c === 'Rival' ? 'Rivales' : /^(Alto Mando|Campe)/.test(c) ? 'Alto Mando y campeones' : 'Otros'), grupos = ['Líderes de gimnasio', 'Rivales', 'Alto Mando y campeones', 'Otros'];
  const posibles = new Set(rivales.map(x => x.nombre)), filasE = h('div', { class: 'por-entrenador' }), masE = h('button', { type: 'button', class: 'chico', onclick: () => { ponerE(); filasE.lastChild.querySelector('select').focus(); } }, 'Añadir premio');
  function ponerE(r = { e: '', que: 'cofres', n: 1, cada: false }) {
    const quien = h('select', { required: true, 'aria-label': 'Entrenador' }, h('option', { value: '' }, 'Elige a quién'), r.e && !posibles.has(r.e) && h('option', { value: r.e, selected: true }, `${r.e} (de otro juego)`), grupos.map(g => h('optgroup', { label: g }, rivales.filter(x => grupoDe(x.cargo) === g).map(x => h('option', { value: x.nombre, selected: x.nombre === r.e }, x.nombre)))));
    const n = h('input', { type: 'number', min: 1, max: 20, value: r.n, required: true, 'aria-label': 'Cantidad' }), que = h('select', { 'aria-label': 'Qué da' }, opciones({ cofres: 'Cofres', tiradas: 'Tiradas de ruleta', intercambios: 'Wondertrades' }, r.que)), cada = h('select', { 'aria-label': 'Cuándo' }, opciones({ una: 'Solo la primera vez', cada: 'En cada combate distinto' }, r.cada ? 'cada' : 'una'));
    const f = h('div', { class: 'fila' }, quien, n, que, cada, h('button', { type: 'button', class: 'chico', 'aria-label': 'Quitar este premio', onclick: () => { f.remove(); masE.focus(); } }, 'Quitar'));
    f.lee = () => ({ e: quien.value, que: que.value, n: +n.value, cada: cada.value === 'cada' }); filasE.append(f);
  }
  const deOtro = (cfg.premios_entrenadores || []).filter(r => !posibles.has(r.e)).length; (cfg.premios_entrenadores || []).forEach(r => ponerE(r));
  const porEntrenador = rivales.length > 0 && h('form', { class: 'panel', onsubmit: e => { e.preventDefault(); hacer('admin_config', { premios_entrenadores: [...filasE.children].map(f => f.lee()) }, 'Premios por entrenador guardados.'); } }, h('h2', {}, 'Premios por ganar a un entrenador'),
    h('p', { class: 'suave' }, 'Los reciben solos al guardar después de ganarle. Se suman a los de la medalla, y lo que ya tenían ganado no cuenta. «En cada combate distinto» sirve para el rival y las revanchas.'),
    deOtro > 0 && h('div', { class: 'aviso mal' }, `Hay ${plural(deOtro, 'premio', 'premios')} por entrenadores de otro juego. No se dan hasta que elijas a alguien de este.`),
    filasE, h('div', { class: 'fila' }, masE, h('button', { class: 'principal' }, 'Guardar premios')));

  const datalist = (id, l) => h('datalist', { id }, l.map(t => h('option', { value: t })));
  cuerpo.replaceChildren(...[datos, adaptar, dar, reglas, porEntrenador, reparto, editor, mazo, girable, ...listaObjetos(objetos, cfg.perfil), datalist('lista-pokemon', [...especies.values()].map(n => nombreEspecie(n)))].filter(Boolean));
}
