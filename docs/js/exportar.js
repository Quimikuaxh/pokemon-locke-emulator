// Descarga de los datos del locke para los administradores: todo junto o por partes, siempre en un .zip.
import { sb, llamar, todo } from './api.js';
import { flujo, tiempo } from './util.js';
import { huella, leerRom } from './almacen.js';
import { deB64, abrirSello } from './nucleo/cifrado.js';
import { hacerZip } from './nucleo/zip.js';
import { abrirHilo } from './randomizado.js';

export const PARTES = { registro: 'Registro', partidas: 'Partidas', jugadores: 'Jugadores', randomizados: 'ROM randomizadas' };

// Con punto y coma y marca UTF-8, que es como Excel en español abre bien un CSV. Lo que empieza como una fórmula se neutraliza
const celda = v => { let t = v === null || v === undefined ? '' : String(v); if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+$/.test(t)) t = "'" + t; return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const csv = (cab, filas) => '\uFEFF' + [cab, ...filas].map(f => f.map(celda).join(';')).join('\r\n') + '\r\n';
const cuando = f => f ? new Date(f).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'medium' }).replace(',', '') : '';
const limpio = t => t.replace(/[^\p{L}\p{N} ._-]/gu, '_').replace(/^\.+/, '_');

async function registro({ nick, describir }) {
  const [ev, ca, mu] = await Promise.all(['eventos', 'capturas', 'muertes'].map(t => todo(() => sb.from(t).select('*').order('id'))));
  return [
    { nombre: 'registro/registro.csv', datos: csv(['Cuándo', 'Jugador', 'Qué', 'Detalle'], ev.map(e => [cuando(e.momento), nick(e.jugador), ...describir(e)])) },
    { nombre: 'registro/capturas.csv', datos: csv(['Cuándo', 'Jugador', 'Pokémon', 'Ahora es', 'Nivel', 'Nivel actual', 'Naturaleza', 'Habilidad', 'Ruta', 'Origen', 'Variocolor'], ca.map(c => [cuando(c.momento), nick(c.jugador), c.especie_nombre, c.especie_actual, c.nivel, c.nivel_actual, c.naturaleza, c.habilidad, c.ruta, c.origen, c.variocolor ? 'Sí' : 'No'])) },
    { nombre: 'registro/muertes.csv', datos: csv(['Cuándo', 'Jugador', 'Pokémon', 'Nivel', 'Ruta', 'Anulada'], mu.map(m => [cuando(m.momento), nick(m.jugador), m.especie_nombre, m.nivel, m.ruta, m.anulada ? 'Sí' : 'No'])) }
  ];
}
async function partidas({ nick, progreso }) {
  const ps = await todo(() => sb.from('partidas').select('*').order('orden')), r = [];
  for (let i = 0; i < ps.length; i += 4) {
    progreso(`Descargando partidas: ${i} de ${ps.length}…`);
    r.push(...await Promise.all(ps.slice(i, i + 4).map(async p => ({ nombre: `partidas/${limpio(nick(p.jugador))}/${p.momento.slice(0, 19).replace(/[:T]/g, '-')}.sav`,
      datos: await flujo(deB64((await llamar('admin_descargar', { partida: p.id })).datos), new DecompressionStream('gzip')) }))));
  }
  return r;
}
async function jugadores({ lista }) {
  const ran = new Map((await todo(() => sb.from('randomizados').select('jugador, nombre').order('jugador'))).map(r => [r.jugador, r.nombre]));
  return [{ nombre: 'jugadores.csv', datos: csv(['Nombre', 'Correo', 'Activo', 'Vidas totales', 'Muertes', 'Medallas', 'Tiempo de juego', 'Último guardado', 'ROM randomizada'],
    lista.map(j => [j.nick, j.correo, j.activo ? 'Sí' : 'No', j.vidas, j.p?.muertes, j.medallas, tiempo(j.tiempo), cuando(j.ultimo_guardado), ran.get(j.id)])) }];
}
/** Cada ROM randomizada, como parche .bps sobre la del locke: enteras serían varios GB. */
async function randomizados({ nick, base, progreso, faltan }) {
  const rs = await todo(() => sb.from('randomizados').select('*').order('jugador')); if (!rs.length) return [];
  const archivo = base || (await leerRom())?.archivo; if (!archivo) throw new Error('Para exportar las ROM randomizadas, elige antes la ROM del locke.');
  progreso('Leyendo la ROM del locke…');
  const b = await archivo.arrayBuffer(), sha = await huella(b), r = [];
  if (!rs.some(x => x.base === sha)) throw new Error('Esa ROM no es la del locke.');
  const hilo = abrirHilo(b);
  try {
    for (const [i, x] of rs.entries()) {
      progreso(`Preparando las ROM randomizadas: ${i + 1} de ${rs.length}…`);
      if (!x.archivo || x.base !== sha) { faltan.push(nick(x.jugador)); continue; }
      const { url } = await llamar('admin_parche', { jugador: x.jugador }), resp = await fetch(url); if (!resp.ok) throw new Error('No se ha podido descargar la ROM randomizada de ' + nick(x.jugador));
      const parche = await flujo(await abrirSello(x.clave, new Uint8Array(await resp.arrayBuffer()), x.id), new DecompressionStream('gzip'));
      r.push({ nombre: `randomizados/${limpio(nick(x.jugador))}.bps`, datos: await hilo.pedir({ parche }) });
    }
  } finally { hilo.cerrar(); }
  return r.length ? [...r, { nombre: 'randomizados/LEEME.txt', datos: 'Cada archivo .bps convierte la ROM del locke en la de ese jugador.\r\nSe aplican sobre la ROM del locke, sin randomizar, con Floating IPS (Flips) o cualquier programa que admita BPS.\r\n' }] : [];
}
const HACER = { registro, partidas, jugadores, randomizados };

/** Descarga un archivo con el título del locke, qué lleva y la fecha. */
export function bajarArchivo(blob, titulo, que, extension) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `${limpio(titulo)}-${que}-${new Date().toISOString().slice(0, 10)}.${extension}`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** cuales: claves de PARTES. lista: jugadores. describir(suceso): [qué, detalle]. Devuelve cuántos archivos lleva y qué ROM no se han podido incluir. */
export async function exportar(cuales, { titulo, lista, describir, base, progreso }) {
  const n = new Map(lista.map(j => [j.id, j.nick])), faltan = [], op = { lista, describir, base, progreso, faltan, nick: id => n.get(id) || 'Desconocido' }, archivos = [];
  for (const k of cuales) { progreso(`Preparando: ${PARTES[k].replace(/^[RPJ](?!OM)/, x => x.toLowerCase())}…`); archivos.push(...await HACER[k](op)); }
  if (!archivos.length) return { archivos: 0, faltan };
  progreso('Creando el archivo…');
  bajarArchivo(await hacerZip(archivos), titulo, cuales.length > 1 ? 'todo' : cuales[0], 'zip');
  return { archivos: archivos.length, faltan };
}
