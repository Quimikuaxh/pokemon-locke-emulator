// La ROM randomizada de cada jugador. Nunca se sube ni se guarda entera: solo el parche sobre la ROM del locke, comprimido y cifrado.
import { sb, llamar, todo } from './api.js';
import { huella, leerRom, recordarRom, leerParche, recordarParche, olvidarParche } from './almacen.js';
import { nuevaClave, sellar, abrirSello, descifrar, aB64 } from './nucleo/cifrado.js';
import { aplicarParche } from './nucleo/parche.js';
import { leerDatosRom, VERSION } from './nucleo/rom.js';
import { seEdita } from './nucleo/premios.js';
import { codigoRom } from './nucleo/juegos/index.js';
import { flujo } from './util.js';

/** Hilo que trabaja sobre una ROM base. `pedir({ nueva })` saca su parche y `pedir({ parche })` lo pasa a .bps. */
export function abrirHilo(base) {
  const hilo = new Worker(import.meta.resolve('./generado/hilo-parche.js'), { type: 'module' });
  hilo.postMessage({ base }, [base]);
  return { cerrar: () => hilo.terminate(), pedir: d => new Promise((bien, mal) => {
    hilo.onmessage = ({ data }) => data.error ? mal(new Error(data.error)) : bien(data.r);
    hilo.onerror = () => mal(new Error('No se han podido leer las ROM. Puede faltar memoria: cierra otras pestañas.'));
    hilo.postMessage(d, d.nueva ? [d.nueva] : []);
  }) };
}
async function sacarParche(base, nueva) { const hilo = abrirHilo(base); try { return await hilo.pedir({ nueva }); } finally { hilo.cerrar(); } }

/** Administración: saca el parche de `nueva` y lo sube. `base`: archivo de la ROM del locke, o nada si este navegador ya la recuerda. */
export async function cargarRandomizado({ jugador, sha, nueva, base, perfil, progreso }) {
  progreso('Leyendo las ROM…');
  const guardada = base ? null : await leerRom(), b = await (base || guardada.archivo).arrayBuffer(), n = await nueva.arrayBuffer();
  if (await huella(b) !== sha) throw new Error('La ROM base no es la del locke. Tiene que ser la misma que elegiste en «Ajustes del locke».');
  if (base) await recordarRom({ archivo: new Blob([b]), nombre: base.name, sha });
  const sha256 = await huella(n);
  if (sha256 === sha) throw new Error('Esa es la ROM del locke sin randomizar.');
  if (n.byteLength < 0x200 || codigoRom(new Uint8Array(n)) !== codigoRom(new Uint8Array(b))) throw new Error('Esa ROM no sale de la del locke: es de otro juego.');
  progreso('Comparando las dos ROM. Tarda unos segundos…');
  const gz = await flujo(await sacarParche(b, n), new CompressionStream('gzip'));
  progreso('Subiendo el parche…');
  const s = await llamar('admin_randomizado_subir', { jugador, sha256 });
  if (gz.length + 28 > s.max) throw new Error(`El parche pesa ${mb(gz.length)} y el máximo son ${mb(s.max)}. ¿Seguro que esa ROM se randomizó a partir de la del locke?`);
  const clave = nuevaClave(), { error } = await sb.storage.from('partidas').uploadToSignedUrl(s.ruta, s.token, new Blob([await sellar(clave, gz, s.id)]), { contentType: 'application/octet-stream' });
  if (error) throw new Error('No se ha podido subir el parche: ' + error.message);
  await llamar('admin_randomizado', { jugador, id: s.id, clave, base: sha, sha256, nombre: nueva.name });
  if (seEdita(perfil)) try { await mandarDatos(new Uint8Array(await nueva.arrayBuffer()), perfil, sha256); } catch (e) { console.error(e); }   // sin ellos se juega igual; «Premios» avisa de que faltan
}
/** Guarda en el servidor las habilidades y ataques de una ROM en uso. Hacen falta para el wondertrade y para los premios que dan un Pokémon o lo cambian. */
export const mandarDatos = async (rom, perfil, sha256) => llamar('admin_datos_rom', { sha256, datos: leerDatosRom(rom, perfil) });
/** Las ROM en uso de las que aún no se han leído: { locke, randomizados: [filas] }. */
export async function faltanDatos(cfg) {
  if (!cfg.rom_sha256 || !seEdita(cfg.perfil)) return { locke: false, randomizados: [] };
  const [d, r] = await Promise.all([todo(() => sb.from('datos_rom').select('sha256:sha256, v:datos->>v').order('sha256')), todo(() => sb.from('randomizados').select('*').order('jugador'))]), hay = new Set(d.filter(x => x.v === String(VERSION)).map(x => x.sha256));
  return { locke: !hay.has(cfg.rom_sha256), randomizados: r.filter(x => x.archivo && x.base === cfg.rom_sha256 && !hay.has(x.sha256)) };
}
/** Lee las que faltan. archivo: la ROM del locke, si este navegador no la recuerda. */
export async function completarDatos(cfg, archivo, progreso) {
  const buf = await (archivo || (await leerRom())?.archivo)?.arrayBuffer(); if (!buf) throw new Error('Elige la ROM del locke.');
  if (await huella(buf) !== cfg.rom_sha256) throw new Error('Esa no es la ROM del locke.');
  if (archivo) await recordarRom({ archivo: new Blob([buf]), nombre: archivo.name, sha: cfg.rom_sha256 });
  const base = new Uint8Array(buf), f = await faltanDatos(cfg);
  if (f.locke) { progreso('Leyendo la ROM del locke…'); await mandarDatos(base, cfg.perfil, cfg.rom_sha256); }
  for (const [i, r] of f.randomizados.entries()) {
    progreso(`Leyendo las ROM randomizadas: ${i + 1} de ${f.randomizados.length}…`);
    const { url } = await llamar('admin_parche', { jugador: r.jugador }), resp = await fetch(url); if (!resp.ok) throw new Error('No se ha podido descargar una ROM randomizada.');
    await mandarDatos(aplicarParche(base, await flujo(await abrirSello(r.clave, new Uint8Array(await resp.arrayBuffer()), r.id), new DecompressionStream('gzip'))), cfg.perfil, r.sha256);
  }
}
export const mb = n => n < 1e5 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1).replace('.', ',')} MB`;

/** Juego: la ROM que toca a este jugador, solo en memoria. `r` es lo que manda el servidor, o nada si juega con la del locke. */
export async function montarRom(base, r, llave, sesion, progreso) {
  if (!r) { await olvidarParche(); return base; }
  const clave = aB64(await descifrar(llave, r.clave, sesion, 'randomizado'));
  const montar = async b => { const rom = aplicarParche(base, await flujo(await abrirSello(clave, b, r.id), new DecompressionStream('gzip'))); if (await huella(rom) !== r.sha256) throw new Error('No coincide'); return rom; };
  const guardado = await leerParche();
  if (guardado?.id === r.id) { progreso('Preparando tu juego…'); try { return await montar(guardado.archivo); } catch (e) { console.error(e); } }   // dañado en el navegador: se baja otra vez
  progreso('Descargando tu juego…');
  const resp = await fetch(r.url).catch(() => null);
  if (!resp?.ok) throw new Error('No se ha podido descargar tu juego. Comprueba la conexión y vuelve a intentarlo.');
  const b = new Uint8Array(await resp.arrayBuffer());
  progreso('Preparando tu juego…');
  let rom; try { rom = await montar(b); } catch (e) { console.error(e); throw new Error('No se ha podido preparar tu juego. Avisa a un administrador.'); }
  await recordarParche({ id: r.id, archivo: b });   // sustituye al anterior. En bytes: una ventana privada de Safari no guarda Blob
  return rom;
}
