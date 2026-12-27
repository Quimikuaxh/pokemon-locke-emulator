// Archivo con las cartas, la ruleta y los ajustes, para guardarlos o llevarlos a otro locke. No lleva la ROM ni nada de los jugadores.
import { sb, llamar, todo } from './api.js';
import { h, plural } from './util.js';
import { bajarArchivo } from './exportar.js';
import { porAdaptar } from './nucleo/adaptar.js';
import { DE_AJUSTES, DE_COFRE, DE_PREMIOS } from './nucleo/configuracion.js';

const FORMATO = 'xdeseros-configuracion', MAX = 5e7;
const PARTES = { cartas: 'Cartas, con sus imágenes y las probabilidades del cofre', ruleta: 'Ruleta', premios: 'Premios por medalla y por entrenador', ajustes: 'Vidas, reglas, turbo y objetos iniciales' };
const de = (o, claves) => Object.fromEntries(claves.map(k => [k, o[k]])), trozos = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
const filas = async (t, cfg) => (await todo(() => sb.from(t).select('*').order('id'))).map(({ id: _, ...x }) => ({ ...x, juego: x.juego ?? cfg.perfil }));

async function reunir(cuales, cfg) {
  const r = { formato: FORMATO, version: 1, juego: cfg.perfil };
  if (cuales.includes('cartas')) {
    r.cartas = await filas('cartas', cfg); r.cofre = de(cfg, DE_COFRE); r.dibujos = {};
    for (const ids of trozos([...new Set(r.cartas.map(c => c.dibujo).filter(Boolean))], 20)) { const { data, error } = await sb.from('dibujos').select('id, datos').in('id', ids); if (error) throw new Error(error.message); for (const d of data) r.dibujos[d.id] = d.datos; }
  }
  if (cuales.includes('ruleta')) r.ruleta = await filas('ruleta', cfg);
  if (cuales.includes('premios')) r.premios = de(cfg, DE_PREMIOS);
  if (cuales.includes('ajustes')) r.ajustes = de(cfg, DE_AJUSTES);
  return r;
}
async function leer(archivo) {
  let d; try { d = archivo.size <= MAX && JSON.parse(await archivo.text()); } catch { /* se dice abajo */ }
  if (d?.formato !== FORMATO) throw new Error('Ese archivo no es una configuración descargada de aquí.');
  if (d.version !== 1) throw new Error('Ese archivo es de una versión más nueva de la web.');
  return d;
}
/** Cuántas cartas y premios de la ruleta hay que adaptar al juego de ahora. */
export async function cuantosAdaptar(cfg) {
  const [c, r] = await Promise.all(['cartas', 'ruleta'].map(t => todo(() => sb.from(t).select('*').order('id')))), n = l => l.filter(x => porAdaptar(x.efecto, cfg.perfil, x.juego)).length;
  return { cartas: n(c), ruleta: n(r) };
}
/** «2 cartas y 1 premio de la ruleta», o vacío. */
export const enFrase = ({ cartas, ruleta }) => [cartas && plural(cartas, 'carta', 'cartas'), ruleta && plural(ruleta, 'premio de la ruleta', 'premios de la ruleta')].filter(Boolean).join(' y ');

/** El panel de «Ajustes del locke». alCargar: vuelve a leer los ajustes y repinta, y avisa con el texto. */
export function panelConfiguracion(cfg, titulo, alCargar) {
  const est = h('p', { class: 'suave', role: 'status' }), marcas = Object.entries(PARTES).map(([k, t]) => h('label', { class: 'marca' }, h('input', { type: 'checkbox', value: k, checked: true }), h('span', {}, t)));
  const archivo = h('input', { type: 'file', accept: '.json,application/json' }), modo = h('select', {}, h('option', { value: '' }, 'Añadirlas a las que hay'), h('option', { value: 'si' }, 'Sustituir las que hay'));
  const hacer = f => async e => {
    const b = e.currentTarget, cuales = marcas.map(m => m.firstChild).filter(x => x.checked).map(x => x.value); est.className = 'suave';
    b.disabled = true; try { if (!cuales.length) throw new Error('Marca al menos una parte.'); await f(cuales); } catch (x) { est.className = 'aviso mal'; est.textContent = x.message; } finally { b.disabled = false; }
  };
  const descargar = hacer(async cuales => {
    est.textContent = 'Preparando el archivo…'; bajarArchivo(new Blob([JSON.stringify(await reunir(cuales, cfg))], { type: 'application/json' }), titulo, 'configuracion', 'json'); est.textContent = 'Descarga lista.';
  });
  const cargar = hacer(async cuales => {
    if (!archivo.files[0]) throw new Error('Elige antes el archivo.');
    const d = await leer(archivo.files[0]), van = cuales.filter(k => (Array.isArray(d[k]) ? d[k].length : d[k])); if (!van.length) throw new Error('El archivo no lleva nada de lo marcado.');
    const sustituir = modo.value === 'si', pisa = van.filter(k => k === 'premios' || k === 'ajustes' || sustituir);
    if (pisa.length && !confirm(`Se sustituirá lo que hay ahora en: ${pisa.map(k => PARTES[k].toLowerCase()).join('; ')}. No se puede deshacer. ¿Cargar el archivo?`)) { est.textContent = ''; return; }
    if (van.includes('cartas')) { const l = Object.values(d.dibujos || {}); let n = 0; for (const t of trozos(l, 5)) { est.textContent = `Subiendo imágenes: ${n} de ${l.length}…`; await llamar('admin_importar_dibujos', { imagenes: t }); n += t.length; } }
    est.textContent = 'Guardando…';
    const r = await llamar('admin_importar', { juego: d.juego, sustituir, ...Object.fromEntries(van.map(k => [k, d[k]])), ...(van.includes('cartas') && { cofre: d.cofre }) });
    const nuevas = [r.cartas !== undefined && plural(r.cartas, 'carta nueva', 'cartas nuevas'), r.ruleta !== undefined && plural(r.ruleta, 'premio nuevo en la ruleta', 'premios nuevos en la ruleta')].filter(Boolean).join(' y '), faltan = enFrase(await cuantosAdaptar(cfg));
    await alCargar(`Archivo cargado${nuevas ? ': ' + nuevas : ''}.${faltan ? ` Hay que adaptar al juego ${faltan}: están en «Premios».` : ''}`);
  });
  return h('section', { class: 'panel' }, h('h3', {}, 'Guardar o cargar la configuración'), h('p', { class: 'suave' }, 'Un archivo para llevarla a otro locke. No lleva la ROM ni datos de los jugadores. Lo que no valga en el juego nuevo se carga igual, y queda marcado en «Premios» para adaptarlo.'),
    h('fieldset', { class: 'partes' }, h('legend', {}, 'Qué incluir, al descargar y al cargar'), marcas),
    h('div', { class: 'fila' }, h('button', { type: 'button', class: 'principal', onclick: descargar }, 'Descargar configuración')),
    h('div', { class: 'campos' }, h('label', {}, 'Archivo para cargar', archivo), h('label', {}, 'Las cartas y la ruleta del archivo', modo), h('button', { type: 'button', onclick: cargar }, 'Cargar archivo')), est);
}
