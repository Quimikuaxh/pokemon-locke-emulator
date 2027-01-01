// XDESEROS · función de servidor. Única puerta a las partidas guardadas.
// El archivo que se despliega es ../2-funcion-locke.ts (generado con `npm run construir`).
// deno-lint-ignore-file
import { createClient } from 'npm:@supabase/supabase-js@2';
import { analizarPartida, PERFILES } from '../../docs/js/nucleo/partida.js';
import { comparar } from '../../docs/js/nucleo/comparar.js';
import { aB64, cifrar, deB64, descifrar, entregarLlave, llaveDeSesion } from '../../docs/js/nucleo/cifrado.js';
import { crearCartas, PONEN_PARTIDA, deArchivo, enAlgunJuego, limpiarObjetos, limpiarRarezas, limpiarPorEntrenador, TODOS_PREMIABLES } from './cartas.ts';
import { abrirPartida, seEdita } from '../../docs/js/nucleo/premios.js';
import { diferencias, emparejar } from '../../docs/js/nucleo/diferencias.js';
import { VERSION } from '../../docs/js/nucleo/rom.js';
import { ponerHabilidades } from '../../docs/js/nucleo/gen3.js';
import { DE_AJUSTES, DE_COFRE, DE_PREMIOS } from '../../docs/js/nucleo/configuracion.js';
import { crearOverlay } from './overlay.ts';
import { noCuenta, reglasMuertes } from '../../docs/js/nucleo/muertes.js';
import { insigniasDibujables, CUANTAS_MEDALLAS, nombreEntrenador, cargoEntrenador, nombreMedalla } from '../../docs/js/nucleo/entrenadores.js';
import { ESPECIES } from '../../docs/js/nucleo/datos.js';
import { nombreEspecie, nombreHabilidad, nombreNaturaleza, nombreLugar, nombreObjeto } from '../../docs/js/nucleo/pk.js';

declare const Deno: any;
const secretas = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
const SECRETA = secretas.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db: any = createClient(Deno.env.get('SUPABASE_URL')!, SECRETA,
  { auth: { persistSession: false, autoRefreshToken: false } });

const MAX_PARTIDAS = 3;            // copias que se conservan por jugador
const MAX_PARCHE = 17e6;           // con 30 jugadores, caben junto a las partidas en 1 GB
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

class Fallo extends Error { constructor(public estado: number, m: string, public codigo = '') { super(m); } }
const responder = (d: unknown, estado = 200) => new Response(JSON.stringify(d), { status: estado, headers: { ...CORS, 'Content-Type': 'application/json' } });
async function q(p: any) { const { data, error } = await p; if (error) throw new Error(error.message || String(error)); return data; }

async function descomprimir(gz: Uint8Array, max = 0x100000) {
  const l = new Blob([gz as any]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  const trozos: Uint8Array[] = []; let n = 0;
  for (;;) {
    const { done, value } = await l.read(); if (done) break;
    n += value.length; if (n > max) { await l.cancel(); throw new Fallo(413, 'La partida es demasiado grande'); }
    trozos.push(value);
  }
  const b = new Uint8Array(n); let o = 0; for (const t of trozos) { b.set(t, o); o += t.length; }
  return b;
}
const trozos = <T,>(l: T[], n = 100) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
const sha256 = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b as any))].map(x => x.toString(16).padStart(2, '0')).join('');

const entero = (v: unknown, min: number, max: number) => {
  const n = Number(v); if (v === '' || v === null || !Number.isInteger(n) || n < min || n > max) throw new Fallo(400, `El valor debe ser un número entre ${min} y ${max}`); return n;
};
const uuid = (v: unknown) => { if (typeof v !== 'string' || !/^[0-9a-f-]{36}$/i.test(v)) throw new Fallo(400, 'Identificador no válido'); return v; };

const suceso = (jugador: string, sesion: string | null, tipo: string, datos: unknown = {}) =>
  q(db.from('eventos').insert({ jugador, sesion, tipo, datos }));

async function vidasDe(j: any) {
  const m = await q(db.from('muertes').select('clave').eq('jugador', j.id).eq('anulada', false));
  return { vidas_max: j.vidas, muertes: m.length, vidas: Math.max(j.vidas - m.length, 0) };
}

/* ─────────────── Jugador ─────────────── */

async function sesionViva(jug: any, c: any) {
  const s = await q(db.from('sesiones').select('*').eq('id', uuid(c.sesion)).eq('jugador', jug.id).maybeSingle());
  if (!s) throw new Fallo(409, 'Esta sesión ya no existe', 'sesion');
  if (s.fin) {
    if (s.motivo !== 'sin_senal') throw new Fallo(409, 'El juego se ha abierto en otro sitio o la sesión se ha cerrado. Vuelve a entrar.', 'sesion');
    const otra = await q(db.from('sesiones').select('id').eq('jugador', jug.id).gt('inicio', s.inicio).limit(1));
    if (otra.length) throw new Fallo(409, 'El juego se ha abierto en otro sitio. Vuelve a entrar.', 'sesion');
    await q(db.from('sesiones').update({ fin: null, motivo: null }).eq('id', s.id));
    await suceso(jug.id, s.id, 'sesion_reanudada', { sin_senal_desde: s.latido });
  }
  await q(db.from('sesiones').update({ latido: new Date().toISOString(), ...(c.tiempo !== undefined && { tiempo: num(c.tiempo, 4e6) }) }).eq('id', s.id));
  return s;
}

async function ultimaPartida(jugador: string) {
  return (await q(db.from('partidas').select('*').eq('jugador', jugador).order('orden', { ascending: false }).limit(1)))[0] || null;
}
async function bajar(archivo: string) {
  const { data, error } = await db.storage.from('partidas').download(archivo);
  if (error || !data) throw new Error('No se ha podido leer la partida guardada: ' + (error?.message || ''));
  return new Uint8Array(await data.arrayBuffer());
}

const AVANCE = ['inicial', 'salvaje', 'captura', 'muerte', 'combate', 'medalla', 'objeto'];
const MARGEN = 120;                // segundos de juego sin guardar que no merecen aviso si no pasó nada

/** Si en la última sesión se avanzó sin guardar, lo apunta para los administradores. Es un aviso: también pasa con un corte de luz. */
async function avisarSinGuardar(jug: any, previa: any) {
  const s = (await q(db.from('sesiones').select('*').eq('jugador', jug.id).order('inicio', { ascending: false }).limit(1)))[0];
  if (!s) return;
  const base = (await q(db.from('eventos').select('id, momento').eq('jugador', jug.id).in('tipo', PONEN_PARTIDA).order('id', { ascending: false }).limit(1)))[0];
  if (base && Date.parse(s.latido) <= Date.parse(base.momento)) return;
  // Lo perdido en un reinicio de la consola ya quedó apuntado entonces
  const reinicio = (await q(db.from('eventos').select('id').eq('sesion', s.id).eq('tipo', 'reinicio').order('id', { ascending: false }).limit(1)))[0];
  const ev = await q(db.from('eventos').select('tipo').eq('sesion', s.id).in('tipo', AVANCE).gt('id', Math.max(base?.id ?? 0, reinicio?.id ?? 0)));
  const tiempo = s.tiempo == null ? 0 : Math.max(0, s.tiempo - (previa?.tiempo ?? 0));
  if (!ev.length && tiempo < MARGEN) return;
  const hubo: Record<string, number> = {};
  for (const e of ev) hubo[e.tipo] = (hubo[e.tipo] || 0) + 1;
  await suceso(jug.id, s.id, 'sin_guardar', { tiempo, hubo, motivo: s.motivo || 'reemplazada' });
}

/** Rutas donde ya ha salido el primer salvaje que cuenta para la captura, o donde se ha capturado un repetido. Siguen gastadas aunque borre la partida.
    Una carta puede volver a abrir una: se mira qué pasó después.
    fallidas: de esas rutas, el salvaje que contaba y se escapó o cayó. segundas: las que una carta deja repetir solo con esa misma especie, y aún no ha vuelto a salir. */
async function estadoRutas(jugador: string): Promise<{ gastadas: string[]; fallidas: any[]; segundas: any[] }> {
  const desde = (await q(db.from('eventos').select('id').eq('jugador', jugador).eq('tipo', 'jugador_reiniciado').order('id', { ascending: false }).limit(1)))[0]?.id ?? 0;
  const [gasta, abre] = await Promise.all([
    q(db.from('eventos').select('id, tipo, ruta:datos->>ruta, clave:datos->>clave, especie:datos->>especie').eq('jugador', jugador).in('tipo', ['salvaje', 'captura']).eq('datos->>primero', 'true').gt('id', desde)),
    q(db.from('eventos').select('id, ruta:datos->>ruta_libre, repite:datos->>ruta_repite, especie:datos->>especie').eq('jugador', jugador).eq('tipo', 'carta_usada').gt('id', desde))
  ]);
  const libre = new Map<string, number>(); for (const e of abre) if (e.ruta) libre.set(e.ruta, Math.max(libre.get(e.ruta) ?? 0, e.id));
  const ultima = new Map<string, any>(); for (const e of gasta) if (e.id > (libre.get(e.ruta) ?? 0) && e.id > (ultima.get(e.ruta)?.id ?? 0)) ultima.set(e.ruta, e);
  const segundas = abre.filter((e: any) => e.repite && !gasta.some((g: any) => g.ruta === e.repite && g.id > e.id)).map((e: any) => ({ ruta: e.repite, especie: Number(e.especie) }));
  const l = [...ultima.values()].filter((e: any) => e.tipo === 'salvaje' && !segundas.some((s: any) => s.ruta === e.ruta)), claves = l.map((e: any) => e.clave), tiene = new Set<string>();
  if (l.length) for (const x of (await Promise.all([q(db.from('eventos').select('clave:datos->>clave').eq('jugador', jugador).eq('tipo', 'captura').in('datos->>clave', claves)), q(db.from('capturas').select('clave').eq('jugador', jugador).in('clave', claves))])).flat()) tiene.add(x.clave);
  return { gastadas: [...ultima.keys()], fallidas: l.filter((e: any) => !tiene.has(e.clave)).map((e: any) => ({ ruta: e.ruta, especie: Number(e.especie) })), segundas };
}

async function iniciar(jug: any, c: any) {
  if (typeof c.publica !== 'string' || c.publica.length !== 88) throw new Fallo(400, 'La página está anticuada. Recárgala para jugar.');
  await q(db.rpc('cerrar_caducadas'));
  const cfg = await q(db.from('config').select('*').single());
  if (!cfg.abierto) throw new Fallo(403, 'El locke está cerrado por los administradores.');
  if (!cfg.rom_sha256 || !cfg.perfil) throw new Fallo(403, 'Los administradores todavía no han elegido la ROM del locke.');
  if (c.rom !== cfg.rom_sha256) throw new Fallo(403, `Esa ROM no es la del locke${cfg.rom_nombre ? ` (se juega con «${cfg.rom_nombre}»)` : ''}.`, 'rom');
  const ran = await q(db.from('randomizados').select('*').eq('jugador', jug.id).maybeSingle());
  if (ran && !ran.archivo) throw new Fallo(403, 'Falta cargar tu ROM randomizada. Avisa a un administrador.');
  if (ran && ran.base !== cfg.rom_sha256) throw new Fallo(403, 'Tu ROM randomizada se hizo con otra ROM del locke. Avisa a un administrador.');
  const v = await vidasDe(jug);
  if (cfg.bloquear_sin_vidas && v.vidas <= 0) throw new Fallo(403, 'Te has quedado sin vidas.');

  let previa = await ultimaPartida(jug.id);
  let gz = previa ? await bajar(previa.archivo) : null;   // si falla, NO se empieza una partida nueva

  let url = '';
  if (ran) {
    const { data, error } = await db.storage.from('partidas').createSignedUrl(ran.archivo, 600);
    if (error) throw new Error('No se ha podido leer el randomizado: ' + error.message);
    url = data.signedUrl;
  }

  await avisarSinGuardar(jug, previa);
  const ahora = new Date().toISOString();
  const abiertas = await q(db.from('sesiones').update({ fin: ahora, motivo: 'reemplazada' }).eq('jugador', jug.id).is('fin', null).select('id, inicio'));
  for (const s of abiertas) await suceso(jug.id, s.id, 'sesion_cierre', { motivo: 'reemplazada', duracion: Math.round((Date.now() - Date.parse(s.inicio)) / 1000) });
  const iniciales = await CARTAS.objetosIniciales(jug, cfg, previa);
  if (iniciales?.dados) { previa = await ultimaPartida(jug.id); gz = await bajar(previa.archivo); }
  const ediciones = await edicionesSinVer(jug);
  const ses = await q(db.from('sesiones').insert({ jugador: jug.id }).select().single());
  await suceso(jug.id, ses.id, 'sesion_inicio', { navegador: String(c.navegador || '').slice(0, 200), partida: previa ? 'continua' : 'nueva', tiempo: previa?.tiempo ?? 0 });

  const [caps, mue, balls, desde] = await Promise.all([
    q(db.from('capturas').select('clave, especie').eq('jugador', jug.id)),
    q(db.from('muertes').select('clave, especie_nombre').eq('jugador', jug.id)),
    // Si después se borró la partida o se reinició al jugador, vuelve a empezar sin Poké Balls
    q(db.from('eventos').select('tipo').eq('jugador', jug.id).in('tipo', ['poke_balls', 'partida_borrada', 'jugador_reiniciado']).order('id', { ascending: false }).limit(1)),
    q(db.from('eventos').select('id').eq('jugador', jug.id).eq('tipo', 'jugador_reiniciado').order('id', { ascending: false }).limit(1))
  ]);
  // Los que cayeron cuando no contaba: si siguen a 0 PS al entrar, es la misma caída
  const perdonados = await q(db.from('eventos').select('clave:datos->>clave').eq('jugador', jug.id).eq('tipo', 'muerte').in('datos->>no_cuenta', ['inicio', 'liga']).gt('id', desde[0]?.id ?? 0));
  const { gastadas: rutas, segundas } = await estadoRutas(jug.id);
  // La partida solo sale cifrada, con una llave que cambia en cada sesión
  const llave = await llaveDeSesion(SECRETA, ses.id);
  return { sesion: ses.id, entrega: await entregarLlave(llave, c.publica, ses.id), partida: gz && await cifrar(llave, gz, ses.id, 'bajar'), perfil: cfg.perfil, turbo: cfg.turbo, ver_pokemon: cfg.ver_pokemon, medallas: previa ? jug.medallas : null, balls: balls[0]?.tipo === 'poke_balls', rutas, segundas,
    randomizado: ran && { id: ran.id, url, sha256: ran.sha256, clave: await cifrar(llave, deB64(ran.clave), ses.id, 'randomizado') },
    especies: [...new Set([...caps.map((x: any) => x.especie), ...mue.map((x: any) => ESPECIES.indexOf(x.especie_nombre))])].filter(n => n > 0),
    propios: caps.map((x: any) => x.clave), muertos: mue.map((x: any) => x.clave), perdonados: [...new Set(perdonados.map((x: any) => x.clave))], reglas: reglasMuertes(cfg), iniciales, ediciones, nick: jug.nick, overlay: await OVERLAY.tiene(jug.id), ...v };
}

const TIPOS = new Set(['salvaje', 'captura', 'no_capturado', 'muerte', 'muerto_pelea', 'sobrenivel', 'medalla', 'reinicio', 'inicial', 'combate', 'combate_fin', 'objeto', 'poke_balls']);
const FINALES = ['ganado', 'perdido', 'terminado', 'reinicio', 'cierre'];
const num = (v: any, max = 1e6) => (Number.isInteger(v) && v >= 0 && v <= max ? v : null);

/** Los sucesos de 4.ª generación no la dicen. */
const generacion = (g: any) => (g === 3 || g === 5 ? g : 4);
const entrenadores = (d: any): number[] => (Array.isArray(d.entrenadores) ? d.entrenadores : []).map((n: any) => num(n, 2000)).filter((n: any) => n).slice(0, 2);
async function registrar(jug: any, ses: any, lista: any) {
  if (!Array.isArray(lista) || !lista.length) return;
  let filas: any[] = [];
  const muertes: any[] = [];
  const cfg = await q(db.from('config').select('*').single()), perfil = cfg.perfil, reglas = reglasMuertes(cfg);   // los números de entrenador y de lugar son los del juego del locke
  for (const e of lista.slice(0, 100)) {
    if (!e || !TIPOS.has(e.tipo) || !/^[0-9a-f-]{36}$/i.test(e.uid || '')) continue;
    const d = e.datos || {}, gen = generacion(d.gen);
    const ruta = nombreLugar(num(d.lugar, 65535) || 0, gen, perfil);
    let datos: any;
    if (d.clave !== undefined) {
      if (!/^[0-9a-f]{8}-[0-9a-f]{8}$/.test(d.clave)) continue;
      // Los nombres los pone el servidor a partir de los números, nunca el navegador
      datos = { clave: d.clave, especie: num(d.especie, 2000), pokemon: nombreEspecie(num(d.especie, 2000) ?? 0), nivel: num(d.nivel, 100),
        naturaleza: nombreNaturaleza(num(d.naturaleza, 24) ?? 99), habilidad: nombreHabilidad(num(d.habilidad, 400) ?? 0), ruta,
        ...(d.variocolor === true && { variocolor: true }) };
      if ((e.tipo === 'salvaje' || e.tipo === 'captura') && ruta) for (const k of ['primero', 'repetido', 'fuera', 'segunda']) if (d[k] === true) datos[k] = true;
      if (e.tipo === 'muerte' || e.tipo === 'muerto_pelea') {
        const motivo = noCuenta({ medallas: num(d.medallas, 24) ?? jug.medallas, liga: d.liga === true }, reglas);
        if (motivo && e.tipo === 'muerto_pelea') continue;
        if (motivo) datos.no_cuenta = motivo;
      }
      if (e.tipo === 'sobrenivel') { datos.tope = num(d.tope, 100); datos.lider = nombreEntrenador(num(d.de, 2000) ?? 0, perfil); }
      if (e.tipo === 'no_capturado') datos.resultado = ['debilitado', 'escapado', 'reinicio', 'cierre'].includes(d.resultado) ? d.resultado : 'escapado';
    } else if (e.tipo === 'medalla') {
      const nuevas = (Array.isArray(d.nuevas) ? d.nuevas : []).filter((n: any) => num(n, CUANTAS_MEDALLAS - 1) !== null).slice(0, 16);
      datos = { total: num(d.total, 16), ruta, ...(nuevas.length && { nuevas, nombres: nuevas.map(nombreMedalla) }) };
    }
    else if (e.tipo === 'combate') {
      if (!Array.isArray(d.rivales) || !d.rivales.length) continue;
      const quienes = entrenadores(d);
      datos = { ...(quienes.length && { entrenadores: quienes.map(n => nombreEntrenador(n, perfil)), lider: quienes.some(n => cargoEntrenador(n, perfil) === 'Líder') }), equipo: d.rivales.slice(0, 12).map((m: any) => `${nombreEspecie(num(m?.especie, 2000) ?? 0)} ${num(m?.nivel, 100) ?? '?'}`), ruta };
    } else if (e.tipo === 'combate_fin') {
      const ids = entrenadores(d);
      datos = { resultado: FINALES.includes(d.resultado) ? d.resultado : 'terminado', ruta,
        ...(ids.length && { numeros: ids, entrenadores: ids.map(n => nombreEntrenador(n, perfil)), lider: ids.some(n => cargoEntrenador(n, perfil) === 'Líder') }) };
    } else if (e.tipo === 'objeto') {
      if (!num(d.objeto, 2000) || !num(d.cantidad, 999)) continue;
      datos = { objeto: d.objeto, nombre: nombreObjeto(d.objeto), cantidad: d.cantidad, comprado: d.comprado === true, ruta };
    } else if (e.tipo === 'poke_balls') datos = { cantidad: num(d.cantidad, 9999), ruta };
    else if (e.tipo === 'reinicio') datos = { tiempo_antes: num(d.tiempo_antes, 4e6), tiempo_ahora: num(d.tiempo_ahora, 4e6) };
    else continue;
    const t = Date.parse(e.momento), momento = new Date(t > Date.now() - 864e5 && t <= Date.now() ? t : Date.now()).toISOString();
    filas.push({ uid: e.uid, jugador: jug.id, sesion: ses.id, tipo: e.tipo, datos, momento });
    if (e.tipo === 'muerte' && !datos.no_cuenta) muertes.push({ jugador: jug.id, clave: datos.clave, especie_nombre: datos.pokemon, nivel: datos.nivel, ruta, momento });
  }
  if (muertes.length) await q(db.from('muertes').upsert(muertes, { onConflict: 'jugador,clave', ignoreDuplicates: true }));
  // Solo se avisa de los que están muertos de verdad: puede que un administrador haya anulado esa muerte
  const pelean = filas.filter(f => f.tipo === 'muerto_pelea').map(f => f.datos.clave);
  if (pelean.length) {
    const cuentan = new Set((await q(db.from('muertes').select('clave').eq('jugador', jug.id).eq('anulada', false).in('clave', pelean))).map((x: any) => x.clave));
    filas = filas.filter(f => f.tipo !== 'muerto_pelea' || cuentan.has(f.datos.clave));
  }
  if (filas.length) await q(db.from('eventos').upsert(filas, { onConflict: 'uid', ignoreDuplicates: true }));
}

async function latido(jug: any, c: any) {
  const s = await sesionViva(jug, c);
  await registrar(jug, s, c.eventos);
  if (Array.isArray(c.equipo)) await OVERLAY.ponerEquipo(jug.id, c.equipo).catch((e: any) => console.error(e));
  return vidasDe(jug);
}

const MAX_TICKETS = 5;             // sin resolver a la vez, por jugador
/** El jugador escribe a los administradores. Jugando, con cómo va su partida en ese momento; si no, con la última guardada. */
async function ticket(jug: any, c: any) {
  const texto = String(c.texto ?? '').normalize('NFC').trim();
  if (texto.length < 5) throw new Fallo(400, 'Escribe qué ha pasado.');
  if (texto.length > 1000) throw new Fallo(400, 'El texto es demasiado largo: el máximo son 1000 letras.');
  const abiertos = await q(db.from('tickets').select('id').eq('jugador', jug.id).is('resuelto', null).limit(MAX_TICKETS));
  if (abiertos.length >= MAX_TICKETS) throw new Fallo(429, `Ya tienes ${MAX_TICKETS} tickets sin resolver. Espera a que los administradores los miren.`);
  const g = c.juego && typeof c.juego === 'object' ? c.juego : null, navegador = String(c.navegador || '').slice(0, 200);
  let datos: any;
  if (g) datos = { jugando: true, ruta: nombreLugar(num(g.lugar, 65535) || 0, generacion(g.gen), (await q(db.from('config').select('perfil').single())).perfil), medallas: num(g.medallas, 24), tiempo: num(g.tiempo, 4e6), navegador };
  else {
    const p = (await q(db.from('eventos').select('datos').eq('jugador', jug.id).eq('tipo', 'partida_guardada').order('id', { ascending: false }).limit(1)))[0];
    datos = { jugando: false, ruta: jug.ultimo_guardado ? p?.datos.ruta ?? null : null, medallas: jug.medallas, tiempo: jug.tiempo, navegador };
  }
  await q(db.from('tickets').insert({ jugador: jug.id, texto, datos }));
  await suceso(jug.id, null, 'ticket', { texto });
  return { ok: true };
}

async function cerrar(jug: any, c: any) {
  const s = await sesionViva(jug, c);
  await registrar(jug, s, c.eventos);
  await q(db.from('sesiones').update({ fin: new Date().toISOString(), motivo: 'jugador' }).eq('id', s.id));
  await suceso(jug.id, s.id, 'sesion_cierre', { motivo: 'jugador', duracion: Math.round((Date.now() - Date.parse(s.inicio)) / 1000), sin_guardar: c.sin_guardar === true });
  return { ok: true };
}

/** Lo que se leyó de la ROM con la que juega, o null si falta o es de otra versión. */
async function datosRomDe(jug: any, cfg: any) {
  const ran = await q(db.from('randomizados').select('sha256').eq('jugador', jug.id).maybeSingle()), datos = (await q(db.from('datos_rom').select('datos').eq('sha256', ran?.sha256 ?? cfg.rom_sha256).maybeSingle()))?.datos;
  return datos?.v === VERSION ? datos : null;
}

/** Pone medallas, capturas y muertes públicas al día con lo que hay de verdad en la partida. */
async function sincronizar(jug: any, sesion: string | null, a: any, { restaurar = false, regalos = [] as string[], origen = 'premio', caidas = !restaurar } = {}) {
  if (a.gen === 3) ponerHabilidades(await datosRomDe(jug, await q(db.from('config').select('rom_sha256').single())), [...a.equipo, ...a.cajas]);
  const todos = new Map<string, any>();
  for (const m of [...a.equipo, ...a.cajas]) if (!m.esHuevo && !todos.has(m.clave)) todos.set(m.clave, m);
  const previas = new Map<string, any>((await q(db.from('capturas').select('*').eq('jugador', jug.id))).map((x: any) => [x.clave, x]));
  if (restaurar) {
    const sobran = [...previas.keys()].filter(k => !todos.has(k));
    for (const t of trozos(sobran)) await q(db.from('capturas').delete().eq('jugador', jug.id).in('clave', t));
  }
  const nuevas = [...todos.values()].filter(m => !previas.has(m.clave));
  const vistos = new Set<string>(), avisados = new Set<string>();
  if (nuevas.length) {
    const ev: any[] = [];
    for (const t of trozos(nuevas.map(m => m.clave))) ev.push(...await q(db.from('eventos').select('tipo, clave:datos->>clave').eq('jugador', jug.id)
      .in('tipo', ['salvaje', 'captura', 'inicial']).in('datos->>clave', t)));
    for (const e of ev) (e.tipo === 'salvaje' ? vistos : avisados).add(e.clave);
    const filas = nuevas.map(m => ({
      jugador: jug.id, clave: m.clave, especie: m.especie, especie_nombre: nombreEspecie(m.especie), especie_actual: nombreEspecie(m.especie),
      nivel: m.nivelCaptura || m.nivel, nivel_actual: m.nivel, naturaleza: nombreNaturaleza(m.naturaleza), habilidad: nombreHabilidad(m.habilidad),
      lugar: m.lugar, ruta: nombreLugar(m.lugar, m.gen) || 'Lugar desconocido', variocolor: m.variocolor,
      origen: regalos.includes(m.clave) ? origen : m.tid !== a.tid || m.sid !== a.sid ? 'intercambio' : m.deHuevo ? 'huevo' : vistos.has(m.clave) ? 'salvaje' : 'otro'
    }));
    await q(db.from('capturas').upsert(filas, { onConflict: 'jugador,clave', ignoreDuplicates: true }));
    if (!restaurar) for (const f of filas) if (!avisados.has(f.clave) && !regalos.includes(f.clave)) await suceso(jug.id, sesion, 'obtenido',
      { clave: f.clave, especie: f.especie, pokemon: f.especie_nombre, nivel: f.nivel, naturaleza: f.naturaleza, habilidad: f.habilidad, ruta: f.ruta, origen: f.origen });
  }
  await Promise.all([...todos.values()].map(m => {
    const p = previas.get(m.clave); if (!p) return null;
    const x: any = {}, esp = nombreEspecie(m.especie), hab = nombreHabilidad(m.habilidad);
    if (p.especie_actual !== esp) x.especie_actual = esp;
    if (p.habilidad !== hab) x.habilidad = hab;
    if (m.nivel && p.nivel_actual !== m.nivel) x.nivel_actual = m.nivel;
    return Object.keys(x).length ? q(db.from('capturas').update(x).eq('id', p.id)) : null;
  }));
  // Por si alguna muerte se escapó en directo: un miembro del equipo guardado con 0 PS
  const caidos = !caidas ? [] : a.equipo.filter((m: any) => m.ps === 0 && !m.esHuevo);
  const motivo = caidos.length ? noCuenta(a, reglasMuertes(await q(db.from('config').select('*').single()))) : null;
  for (const m of caidos) {
    const datos = { clave: m.clave, especie: m.especie, pokemon: nombreEspecie(m.especie), nivel: m.nivel, ruta: nombreLugar(a.lugar, a.gen, a.perfil), fuente: 'partida' };
    // Si ya cayó cuando no contaba, es la misma caída o la nueva la ha visto el navegador
    const libre = (await q(db.from('eventos').select('id').eq('jugador', jug.id).eq('tipo', 'muerte').eq('datos->>clave', m.clave).in('datos->>no_cuenta', ['inicio', 'liga']).limit(1))).length;
    if (libre) continue;
    if (motivo) { if (!(await q(db.from('muertes').select('id').eq('jugador', jug.id).eq('clave', m.clave))).length) await suceso(jug.id, sesion, 'muerte', { ...datos, no_cuenta: motivo }); continue; }
    const ins = await q(db.from('muertes').upsert({ jugador: jug.id, clave: m.clave, especie_nombre: nombreEspecie(m.especie), nivel: m.nivel, ruta: nombreLugar(a.lugar, a.gen, a.perfil) },
      { onConflict: 'jugador,clave', ignoreDuplicates: true }).select('id'));
    if (ins.length) await suceso(jug.id, sesion, 'muerte', datos);
  }
  await q(db.from('jugadores').update({ medallas: a.medallas, medallas_max: a.medallasMax, insignias: insigniasDibujables(a), tiempo: a.tiempo, ultimo_guardado: new Date().toISOString() }).eq('id', jug.id));
  await OVERLAY.ponerEquipo(jug.id, a.equipo).catch((e: any) => console.error(e));
}

/** sustituye: la partida a la que reemplaza, para que varias cartas seguidas no echen a las que guardó el jugador. */
async function archivar(jug: any, sesion: string | null, gz: Uint8Array, sha: string, a: any, avisos: string[], sustituye: any = null) {
  const id = crypto.randomUUID(), archivo = `${jug.id}/${id}.sav.gz`;
  const { error } = await db.storage.from('partidas').upload(archivo, gz, { contentType: 'application/gzip' });
  if (error) throw new Error('No se ha podido guardar: ' + error.message);
  await q(db.from('partidas').insert({ id, jugador: jug.id, sesion, archivo, sha256: sha, tiempo: a.tiempo, medallas: a.medallas, avisos }));
  const viejas = [...(sustituye ? [sustituye] : []), ...await q(db.from('partidas').select('id, archivo').eq('jugador', jug.id).order('orden', { ascending: false }).range(MAX_PARTIDAS + (sustituye ? 1 : 0), MAX_PARTIDAS + 50))];
  if (viejas.length) {
    await db.storage.from('partidas').remove(viejas.map((v: any) => v.archivo));
    await q(db.from('partidas').delete().in('id', viejas.map((v: any) => v.id)));
  }
}

const leerPartida = async (p: any, perfil: string) => {
  const sav = await descomprimir(await bajar(p.archivo)), a: any = analizarPartida(sav, perfil);
  if (!a.valida) throw new Fallo(422, 'Tu partida guardada no se puede leer. Avisa a un administrador.');
  return { sav, a };
};
/** Guarda la partida con el premio ya escrito. claves: { regalo, origen } de un Pokémon recibido, o { antes, ahora, cambio } de uno que cambia de clave, con lo que hay que corregir en su captura. */
async function archivarPremio(jug: any, previa: any, sav: Uint8Array, perfil: string, claves: any) {
  const a: any = analizarPartida(sav, perfil); if (!a.valida) throw new Error('La partida con el premio no es válida: ' + a.motivo);
  const gz = await comprimir(sav);
  // Una sesión que perdió la señal podría volver y guardar encima: se le cierra la puerta
  await q(db.from('sesiones').update({ motivo: 'premio' }).eq('jugador', jug.id).eq('motivo', 'sin_senal'));
  if ((await ultimaPartida(jug.id))?.id !== previa.id) throw new Fallo(409, 'Tu partida acaba de cambiar. Vuelve a intentarlo.');
  await archivar(jug, null, gz, await sha256(sav), a, ['premio'], previa.avisos.includes('premio') ? previa : null);
  // El premio ya está dado: si falla lo que queda, la carta no se devuelve. La lista de capturas se pone al día sola en el siguiente guardado
  try {
    await expulsar(jug, 'premio');   // por si ha abierto el juego mientras tanto, con la partida de antes
    if (claves?.antes) await cambiarClave(jug, claves.antes, claves.ahora, claves.cambio);
    await sincronizar(jug, null, a, { regalos: claves?.regalo ? [claves.regalo] : [], origen: claves?.origen });
  } catch (e) { console.error(e); }
}

const comprimir = async (b: Uint8Array) => new Uint8Array(await new Response(new Blob([b as any]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
/** Un Pokémon que ha cambiado de clave sigue siendo el mismo en sus capturas y muertes. cambio: qué corregir además en su captura. */
async function cambiarClave(jug: any, antes: string, ahora: string, cambio: any = {}) {
  for (const t of ['capturas', 'muertes']) await q(db.from(t).update({ clave: ahora, ...(t === 'capturas' && cambio) }).eq('jugador', jug.id).eq('clave', antes));
}

/** Pone la partida que ha cambiado un administrador, en el editor o con PKHeX. Llega entera y se comprueba igual venga de donde venga. */
async function editarPartida(jug: any, c: any) {
  const mal = (m: string, estado = 400, codigo?: string): never => { throw new Fallo(estado, m, codigo); };
  if (typeof c.datos !== 'string' || c.datos.length > 1.5e6) mal('Partida no válida', 413);
  let sav!: Uint8Array; try { sav = await descomprimir(deB64(c.datos)); } catch (e) { if (e instanceof Fallo) throw e; mal('El archivo ha llegado dañado', 422); }
  const cfg = await q(db.from('config').select('perfil, rom_sha256').single()), previa = await ultimaPartida(jug.id), motivo = String(c.motivo || '').trim().slice(0, 300);
  const cambiada = (): never => mal(`${jug.nick} ha guardado mientras tanto. Vuelve a abrir su partida para no pisar lo nuevo.`, 409);
  if ((previa?.id ?? null) !== (c.base ?? null)) cambiada();
  if (previa?.sha256 === await sha256(sav)) mal('No hay ningún cambio que guardar');
  let a: any = analizarPartida(sav, cfg.perfil); if (!a.valida) mal('Esa partida no se puede leer con el juego del locke', 422);

  let lineas: string[] = [], claves: string[][] = [], nuevos: string[] = [], quitados: string[] = [];
  if (previa) {
    const vieja = await descomprimir(await bajar(previa.archivo)), v: any = analizarPartida(vieja, cfg.perfil);
    if (v.valida && (v.tid !== a.tid || v.sid !== a.sid)) mal('Esa partida es de otro entrenador, no de este jugador', 422);
    if (v.valida && seEdita(cfg.perfil)) {
      const p = abrirPartida(sav, cfg.perfil, undefined, vieja), usa = await datosRomDe(jug, cfg), antes = abrirPartida(vieja, cfg.perfil).foto(usa), ahora = p.foto(usa);
      if (ahora.lista.rotos.length > antes.lista.rotos.length) { const r = ahora.lista.rotos.at(-1); mal(`Hay un Pokémon dañado en ${r.caja ? `la caja ${r.caja}` : 'el equipo'}, hueco ${r.hueco}`, 422); }
      const de = new Set(antes.lista.map((m: any) => m.clave)), a_ = new Set(ahora.lista.map((m: any) => m.clave));
      claves = (Array.isArray(c.claves) ? c.claves : emparejar(antes.lista, ahora.lista)).filter((x: any) => Array.isArray(x) && de.has(x[0]) && !a_.has(x[0]) && a_.has(x[1]) && !de.has(x[1]));
      const siguen = new Set(claves.flat()); nuevos = [...a_].filter(k => !de.has(k) && !siguen.has(k)) as string[]; quitados = [...de].filter(k => !a_.has(k) && !siguen.has(k)) as string[];
      lineas = diferencias(antes, ahora, claves); sav = p.cerrar(); a = analizarPartida(sav, cfg.perfil); if (!a.valida) throw new Error('La partida editada no es válida: ' + a.motivo);
    }
    if (v.valida && v.medallas !== a.medallas) lineas.push(`Medallas: ${v.medallas} → ${a.medallas}`);
  }
  const sha = await sha256(sav);
  if (c.archivo === true) lineas.push(previa ? 'Partida cambiada con un archivo' : 'Partida puesta desde un archivo');

  await q(db.rpc('cerrar_caducadas'));
  if ((await q(db.from('sesiones').select('id').eq('jugador', jug.id).is('fin', null).limit(1))).length) { if (c.cerrar !== true) mal(`${jug.nick} está jugando`, 409, 'jugando'); await expulsar(jug, 'edicion'); }
  await q(db.from('sesiones').update({ motivo: 'edicion' }).eq('jugador', jug.id).eq('motivo', 'sin_senal'));   // si volviera la señal, guardaría encima
  if (((await ultimaPartida(jug.id))?.id ?? null) !== (previa?.id ?? null)) cambiada();
  await archivar(jug, null, await comprimir(sav), sha, a, ['editada']);
  await expulsar(jug, 'edicion');   // por si ha entrado en este momento, con la de antes
  await suceso(jug.id, null, 'partida_editada', { cambios: lineas.slice(0, 80), ...(lineas.length > 80 && { mas: lineas.length - 80 }), motivo, tiempo: a.tiempo, medallas: a.medallas });
  for (const [x, y] of claves) await cambiarClave(jug, x, y);
  for (const t of trozos(quitados)) await q(db.from('capturas').delete().eq('jugador', jug.id).in('clave', t));
  await sincronizar(jug, null, a, { regalos: nuevos, origen: 'administrador', caidas: false });
  // Lo que en la captura no se pone al día solo
  const suyos = new Map([...a.equipo, ...a.cajas].map((m: any) => [m.clave, m]));
  for (const x of await q(db.from('capturas').select('id, clave, naturaleza, variocolor').eq('jugador', jug.id))) { const m: any = suyos.get(x.clave); if (m && (nombreNaturaleza(m.naturaleza) !== x.naturaleza || m.variocolor !== x.variocolor)) await q(db.from('capturas').update({ naturaleza: nombreNaturaleza(m.naturaleza), variocolor: m.variocolor }).eq('id', x.id)); }
  return { ok: true };
}
/** Lo que le ha cambiado la administración desde la última vez que entró. */
async function edicionesSinVer(jug: any) {
  const [ultima] = await q(db.from('eventos').select('id').eq('jugador', jug.id).eq('tipo', 'sesion_inicio').order('id', { ascending: false }).limit(1));
  return (await q(db.from('eventos').select('datos').eq('jugador', jug.id).eq('tipo', 'partida_editada').gt('id', ultima?.id ?? 0).order('id'))).map((e: any) => ({ cambios: e.datos.cambios, mas: e.datos.mas || 0, motivo: e.datos.motivo }));
}

/** Desde cuándo está el jugador en su partida anterior: el suceso (id y momento) que la dejó así. Si llegó varias veces con el mismo tiempo
    jugado es la misma partida (el juego estaba a medio guardar), y cuenta la primera: lo visto desde entonces sigue sin estar en ninguna. */
async function desdeCuando(jug: any) {
  const ev = await q(db.from('eventos').select('id, tipo, momento, tiempo:datos->>tiempo').eq('jugador', jug.id).in('tipo', PONEN_PARTIDA).order('id', { ascending: false }).limit(20));
  let i = 0; while (ev[i]?.tipo === 'partida_guardada' && ev[i + 1]?.tipo === 'partida_guardada' && ev[i].tiempo === ev[i + 1].tiempo) i++;
  return ev[i];
}

/** Compara con la partida anterior. Si no se puede leer, no se avisa de nada: guardar es lo primero. */
async function sospechas(jug: any, previa: any, a: any, perfil: string, base: any): Promise<Record<string, string[]>> {
  try {
    const antes: any = previa ? analizarPartida(await descomprimir(await bajar(previa.archivo)), perfil) : null;
    if (antes && !antes.valida) return {};
    const ev = await q(db.from('eventos').select('tipo, datos').eq('jugador', jug.id).in('tipo', ['objeto', 'medalla']).gt('id', base?.id ?? 0).order('id', { ascending: false }));
    const objetos: Record<number, number> = {};
    for (const e of ev) if (e.tipo === 'objeto') objetos[e.datos.objeto] = (objetos[e.datos.objeto] || 0) + e.datos.cantidad;
    const medallas = ev.filter((e: any) => e.tipo === 'medalla').reduce((t: number, e: any) => t + Math.max(1, e.datos.nuevas?.length || 0), 0);
    return comparar(antes, a, { objetos, medallas });
  } catch (e) { console.error(e); return {}; }
}

async function guardar(jug: any, c: any) {
  const s = await sesionViva(jug, c);
  await registrar(jug, s, c.eventos);
  if (typeof c.datos !== 'string' || c.datos.length > 1.5e6) throw new Fallo(413, 'Partida no válida');
  let gz: Uint8Array, sav: Uint8Array;
  try { gz = await descifrar(await llaveDeSesion(SECRETA, s.id), c.datos, s.id, 'subir'); sav = await descomprimir(gz); }
  catch (e) { if (e instanceof Fallo) throw e; throw new Fallo(422, 'La partida ha llegado dañada', 'invalida'); }
  const cfg = await q(db.from('config').select('perfil').single());
  const a: any = analizarPartida(sav, cfg.perfil);
  if (!a.valida) throw new Fallo(422, 'La partida no es válida (' + a.motivo + ')', 'invalida');
  const sha = await sha256(sav), previa = await ultimaPartida(jug.id);
  if (previa?.sha256 === sha) return { ok: true, repetida: true, ...(await vidasDe(jug)) };
  const avisos: string[] = [];
  if (previa && a.tiempo < previa.tiempo) avisos.push('tiempo_retrocede');
  // Dentro de una misma sesión, el juego no puede avanzar mucho más que el reloj real (salvo turbo ×3)
  const base = await desdeCuando(jug), real = (Date.now() - Math.max(Date.parse(s.inicio), previa && base ? Date.parse(base.momento) : 0)) / 1000;
  if (a.tiempo - (previa?.tiempo ?? 0) > real * 3.5 + 120) avisos.push('tiempo_imposible');
  if (previa && previa.sesion !== s.id && a.medallas < previa.medallas) avisos.push('medallas_bajan');
  const detalle = await sospechas(jug, previa, a, cfg.perfil, base);
  avisos.push(...Object.keys(detalle));
  await archivar(jug, s.id, gz, sha, a, avisos);
  await sincronizar(jug, s.id, a);
  const vistos = await CARTAS.ganadosAhora(jug.id).catch((e: any) => { console.error(e); return []; });   // antes de apuntar este guardado
  await suceso(jug.id, s.id, 'partida_guardada', { tiempo: a.tiempo, medallas: a.medallas, equipo: a.equipo.map((m: any) => `${nombreEspecie(m.especie)} ${m.nivel}`), ruta: nombreLugar(a.lugar, a.gen, a.perfil), avisos, detalle });
  // La partida ya está guardada: si falla un premio, no se le dice que ha fallado el guardado
  await CARTAS.premiarMedallas(jug.id, a.medallas).catch((e: any) => console.error(e));
  await CARTAS.premiarEntrenadores(jug.id, a, vistos).catch((e: any) => console.error(e));
  return { ok: true, ...(await vidasDe(jug)) };
}

/* ─────────────── Administración ─────────────── */

const jugadorDe = async (id: unknown) => { const j = await q(db.from('jugadores').select('*').eq('id', uuid(id)).maybeSingle()); if (!j) throw new Fallo(404, 'Ese jugador no existe'); return j; };
async function expulsar(j: any, motivo: string) {
  const ab = await q(db.from('sesiones').update({ fin: new Date().toISOString(), motivo }).eq('jugador', j.id).is('fin', null).select('id, inicio'));
  for (const s of ab) await suceso(j.id, s.id, 'sesion_cierre', { motivo, duracion: Math.round((Date.now() - Date.parse(s.inicio)) / 1000) });
}
/** Deja la web lista para otro locke: fuera jugadores, cuentas, partidas, ROM randomizadas y registro. Si se corta, se repite y sigue por donde iba. */
async function vaciarTodo() {
  // Sin ROM no se puede entrar a jugar: nadie crea nada mientras se borra
  await q(db.from('config').update({ rom_sha256: null, rom_nombre: null, perfil: null }).eq('id', 1));
  await q(db.from('datos_rom').delete().neq('sha256', ''));
  // Se recorre el almacén, no las tablas, para no dejar restos de cargas a medias ni de cuentas borradas
  const almacen = db.storage.from('partidas');
  const listar = async (c: string) => { const { data, error } = await almacen.list(c, { limit: 1000 }); if (error) throw new Error(error.message); return data; };
  for (;;) {
    const carpetas = await listar(''); let borrados = 0;
    for (const t of trozos(carpetas, 5)) await Promise.all(t.map(async (c: any) => {
      const f = await listar(c.name); if (!f.length) return;
      const { error } = await almacen.remove(f.map((x: any) => `${c.name}/${x.name}`)); if (error) throw new Error(error.message);
      borrados += f.length;
    }));
    if (!borrados) break;
  }
  const admins = new Set((await q(db.from('admins').select('user_id'))).map((a: any) => a.user_id)), js = await q(db.from('jugadores').select('id'));
  for (const t of trozos(js, 5)) await Promise.all(t.map(async (j: any) => {
    if (admins.has(j.id)) return q(db.from('jugadores').delete().eq('id', j.id));   // conserva su cuenta de administrador
    const { error } = await db.auth.admin.deleteUser(j.id); if (error) throw new Error(error.message);
  }));
  return js.length;
}
/** Borra los parches de un jugador, menos el que se diga. Se mira el almacén y no la tabla, por si alguna carga se quedó a medias. */
async function quitarParches(id: string, salvo = '') {
  const { data, error } = await db.storage.from('partidas').list(id, { limit: 1000 });
  if (error) throw new Error(error.message);
  const sobran = data.filter((f: any) => f.name.endsWith('.parche') && `${id}/${f.name}` !== salvo).map((f: any) => `${id}/${f.name}`);
  if (sobran.length) { const r = await db.storage.from('partidas').remove(sobran); if (r.error) throw new Error(r.error.message); }
}
/** Cambiar la ROM con la partida empezada dejaría un save de otro juego. */
async function sinEmpezar(id: string) {
  if (await ultimaPartida(id)) throw new Fallo(409, 'Este jugador ya tiene una partida guardada. Para cambiar su ROM hay que borrársela antes.');
}
/** El que tiene ahora. Con la partida empezada solo se puede volver a cargar el mismo, que hace falta tras restaurar una copia de seguridad. */
async function randomizadoDe(id: string, sha: unknown) {
  const r = await q(db.from('randomizados').select('archivo, sha256').eq('jugador', id).maybeSingle());
  if (!r || r.sha256 !== sha) await sinEmpezar(id);
  return r;
}
async function vaciarAlmacen(id: string) {
  const f = await q(db.from('partidas').select('archivo').eq('jugador', id));
  if (f.length) { const { error } = await db.storage.from('partidas').remove(f.map((x: any) => x.archivo)); if (error) throw new Error(error.message); }
}

const esAdmin = async (id: string) => !!await q(db.from('admins').select('user_id').eq('user_id', id).maybeSingle());
const nombreDe = (v: unknown) => {
  const n = String(v || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{N} _.-]{2,20}$/u.test(n)) throw new Fallo(400, 'El nombre debe tener de 2 a 20 letras, números, espacios, puntos o guiones');
  return n;
};
const correoDe = (v: unknown) => {
  const c = String(v || '').trim().toLowerCase();
  if (c.length > 254 || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(c)) throw new Fallo(400, 'El correo no es válido');
  return c;
};
async function sinRepetir(nick: string | null, correo: string) {
  const js = await q(db.from('jugadores').select('nick, correo'));
  if (nick && js.some((j: any) => j.nick.toLowerCase() === nick.toLowerCase())) throw new Fallo(400, 'Ya hay un jugador con ese nombre');
  const otro = js.find((j: any) => j.correo === correo);
  if (otro) throw new Fallo(400, `Ese correo ya es de ${otro.nick}`);
}

/** Los ajustes que vienen, comprobados. archivo: vienen de uno descargado, quizá con otro juego, así que lo que depende de él vale si vale en alguno. */
async function limpiarAjustes(c: any, archivo?: { juego: any }) {
  const x: any = {}, mal = (m: string): never => { throw new Fallo(400, m); };
  if (c.titulo !== undefined) { x.titulo = String(c.titulo).trim().slice(0, 60); if (!x.titulo) throw new Fallo(400, 'Falta el título'); }
  if (c.vidas_iniciales !== undefined) x.vidas_iniciales = entero(c.vidas_iniciales, 0, 999);
  if (c.perfil !== undefined) { if (!(PERFILES as any)[c.perfil]) throw new Fallo(400, 'Juego no compatible'); x.perfil = c.perfil; }
  if (c.rom_sha256 !== undefined) { if (!/^[0-9a-f]{64}$/.test(c.rom_sha256)) throw new Fallo(400, 'Huella no válida'); x.rom_sha256 = c.rom_sha256; x.rom_nombre = String(c.rom_nombre || '').slice(0, 120); }
  if (c.objetos_iniciales !== undefined) {
    const limpia = (p: string) => limpiarObjetos(c.objetos_iniciales, p, mal, 20, 999), perfil = x.perfil ?? (await q(db.from('config').select('perfil').single())).perfil;
    if (!archivo && !perfil) mal('Antes hay que elegir la ROM del locke');
    x.objetos_iniciales = archivo ? enAlgunJuego(archivo.juego, limpia) : limpia(perfil);
  }
  if (c.premios_entrenadores !== undefined) {
    const cfg = await q(db.from('config').select('perfil, premios_entrenadores').single());
    x.premios_entrenadores = limpiarPorEntrenador(c.premios_entrenadores, x.perfil ?? cfg.perfil, mal, archivo ? TODOS_PREMIABLES : (cfg.premios_entrenadores || []).map((r: any) => r.e));
  }
  if (c.cofre_cartas !== undefined) x.cofre_cartas = entero(c.cofre_cartas, 1, 10);
  if (c.cofre_rarezas !== undefined) x.cofre_rarezas = limpiarRarezas(c.cofre_rarezas, mal);
  for (const k of ['medalla_tiradas', 'medalla_intercambios']) if (c[k] !== undefined) x[k] = entero(c[k], 0, 10);
  if (c.muertes_desde !== undefined) x.muertes_desde = entero(c.muertes_desde, 0, 8);
  for (const k of ['turbo', 'ver_pokemon', 'bloquear_sin_vidas', 'abierto', 'muertes_hasta_liga', 'wonder_legendarios']) if (c[k] !== undefined) x[k] = c[k] === true;
  return x;
}

const ADMIN: Record<string, (c: any, quien: string) => Promise<unknown>> = {
  async admin_leidas(c, quien) {
    const ids = (Array.isArray(c.eventos) ? c.eventos : []).slice(0, 500).filter((n: any) => Number.isSafeInteger(n) && n > 0);
    for (const t of trozos(ids)) {
      const hay = await q(db.from('eventos').select('id').in('id', t));   // puede haberse borrado mientras tanto
      if (hay.length) await q(db.from('notificaciones_leidas').upsert(hay.map((e: any) => ({ admin: quien, evento: e.id })), { onConflict: 'admin,evento', ignoreDuplicates: true }));
    }
    return { ok: true };
  },
  async admin_ticket(c) {
    const t = await q(db.from('tickets').update({ resuelto: c.resuelto === true ? new Date().toISOString() : null }).eq('id', entero(c.ticket, 1, Number.MAX_SAFE_INTEGER)).select('id'));
    if (!t.length) throw new Fallo(404, 'Ese ticket ya no existe');
    return { ok: true };
  },
  async admin_refrescar() { await q(db.rpc('cerrar_caducadas')); return { ok: true }; },
  async admin_config(c) {
    const x = await limpiarAjustes(c);
    if (Object.keys(x).length) await q(db.from('config').update(x).eq('id', 1));
    return { ok: true };
  },
  /** Carga un archivo de configuración. Se comprueba entero antes de guardar nada. */
  async admin_importar(c) {
    const mal = (m: string): never => { throw new Fallo(400, m); }, de = (o: any, claves: string[]) => Object.fromEntries(claves.filter(k => o?.[k] !== undefined).map(k => [k, o[k]]));
    const cartas = c.cartas && deArchivo(c.cartas, 'cartas', mal), ruleta = c.ruleta && deArchivo(c.ruleta, 'ruleta', mal);
    const x = await limpiarAjustes({ ...de(c.cofre, DE_COFRE), ...de(c.premios, DE_PREMIOS), ...de(c.ajustes, DE_AJUSTES) }, { juego: c.juego });
    const n: any = {};
    if (cartas?.length) n.cartas = await CARTAS.importar('cartas', cartas, c.sustituir === true);
    if (ruleta?.length) n.ruleta = await CARTAS.importar('ruleta', ruleta, c.sustituir === true);
    if (Object.keys(x).length) await q(db.from('config').update(x).eq('id', 1));
    return n;
  },
  async admin_crear_jugador(c) {
    const nick = nombreDe(c.nick), correo = correoDe(c.correo);
    const cfg = await q(db.from('config').select('vidas_iniciales').single());
    const vidas = c.vidas === undefined || c.vidas === '' ? cfg.vidas_iniciales : entero(c.vidas, 0, 999);
    await sinRepetir(nick, correo);
    // Puede tener ya cuenta si es administrador: juega con la misma
    let id = await q(db.rpc('cuenta_de', { correo })); const nueva = !id;
    if (nueva) {
      // Sin contraseña: solo se entra con Google, que se une a esta cuenta por el correo
      const { data, error } = await db.auth.admin.createUser({ email: correo, email_confirm: true });
      if (error) throw new Error(error.message);
      id = data.user.id;
    }
    try { await q(db.from('jugadores').insert({ id, nick, correo, vidas })); }
    catch (e) { if (nueva) await db.auth.admin.deleteUser(id); throw e; }
    return { nick, correo };
  },
  async admin_correo(c) {
    const j = await jugadorDe(c.jugador), correo = correoDe(c.correo);
    if (correo === j.correo) return { nick: j.nick, correo };
    if (await esAdmin(j.id)) throw new Fallo(400, 'También es administrador: su correo se cambia en Supabase.');
    await sinRepetir(null, correo);
    if (await q(db.rpc('cuenta_de', { correo }))) throw new Fallo(400, 'Ese correo ya es de otra cuenta');
    await expulsar(j, 'correo');
    const { error } = await db.auth.admin.updateUserById(j.id, { email: correo, email_confirm: true });
    if (error) throw new Error(error.message);
    await q(db.rpc('olvidar_google', { cuenta: j.id }));
    await q(db.from('jugadores').update({ correo }).eq('id', j.id));
    return { nick: j.nick, correo };
  },
  async admin_vidas(c) {
    const j = await jugadorDe(c.jugador), v = entero(c.vidas, 0, 999);
    await q(db.from('jugadores').update({ vidas: v }).eq('id', j.id));
    await suceso(j.id, null, 'vidas_cambiadas', { antes: j.vidas, ahora: v });
    return { ok: true };
  },
  async admin_vidas_todos(c) {
    const v = entero(c.vidas, 0, 999), js = await q(db.from('jugadores').select('id, vidas'));
    await q(db.from('jugadores').update({ vidas: v }).gte('vidas', 0));
    if (js.length) await q(db.from('eventos').insert(js.filter((j: any) => j.vidas !== v).map((j: any) => ({ jugador: j.id, tipo: 'vidas_cambiadas', datos: { antes: j.vidas, ahora: v } }))));
    return { ok: true };
  },
  async admin_activar(c) {
    const j = await jugadorDe(c.jugador);
    await q(db.from('jugadores').update({ activo: c.activo === true }).eq('id', j.id));
    if (c.activo !== true) await expulsar(j, 'desactivado');
    return { ok: true };
  },
  async admin_muerte(c) {
    const m = await q(db.from('muertes').update({ anulada: c.anulada === true }).eq('id', entero(c.muerte, 1, 1e15)).select().maybeSingle());
    if (!m) throw new Fallo(404, 'Esa muerte no existe');
    await suceso(m.jugador, null, m.anulada ? 'muerte_anulada' : 'muerte_restaurada', { pokemon: m.especie_nombre, clave: m.clave });
    return { ok: true };
  },
  async admin_descargar(c) {
    const p = await q(db.from('partidas').select('archivo').eq('id', uuid(c.partida)).maybeSingle());
    if (!p) throw new Fallo(404, 'Esa partida no existe');
    return { datos: aB64(await bajar(p.archivo)) };
  },
  async admin_restaurar(c) {
    const p = await q(db.from('partidas').select('*').eq('id', uuid(c.partida)).maybeSingle());
    if (!p) throw new Fallo(404, 'Esa partida no existe');
    const j = await jugadorDe(p.jugador), gz = await bajar(p.archivo);
    const cfg = await q(db.from('config').select('perfil').single());
    const a: any = analizarPartida(await descomprimir(gz), cfg.perfil);
    if (!a.valida) throw new Fallo(422, 'Esa copia no se puede leer con el juego configurado');
    await expulsar(j, 'restauracion');            // para que una sesión abierta no la pise
    await archivar(j, null, gz, p.sha256, a, ['restaurada']);
    await sincronizar(j, null, a, { restaurar: true });
    await suceso(j.id, null, 'partida_restaurada', { de: p.momento, tiempo: a.tiempo, medallas: a.medallas });
    return { ok: true };
  },
  /** Primer paso: dónde subir el parche. Va directo al almacén porque no cabe en una llamada a la función. */
  async admin_randomizado_subir(c) {
    const j = await jugadorDe(c.jugador), actual = await randomizadoDe(j.id, c.sha256);
    await quitarParches(j.id, actual?.archivo || '');
    const id = crypto.randomUUID(), { data, error } = await db.storage.from('partidas').createSignedUploadUrl(`${j.id}/${id}.parche`);
    if (error) throw new Error(error.message);
    return { id, ruta: data.path, token: data.token, max: MAX_PARCHE };
  },
  /** Segundo paso, con el parche ya subido. */
  async admin_randomizado(c) {
    const j = await jugadorDe(c.jugador), id = uuid(c.id), archivo = `${j.id}/${id}.parche`, actual = await randomizadoDe(j.id, c.sha256);
    const cfg = await q(db.from('config').select('rom_sha256').single());
    if (!cfg.rom_sha256 || c.base !== cfg.rom_sha256) throw new Fallo(400, 'La ROM base no es la del locke');
    if (!/^[0-9a-f]{64}$/.test(c.sha256) || !/^[A-Za-z0-9+/]{43}=$/.test(c.clave)) throw new Fallo(400, 'Datos del randomizado no válidos');
    const { data, error } = await db.storage.from('partidas').list(j.id, { limit: 1000 });
    if (error) throw new Error(error.message);
    const bytes = data.find((f: any) => f.name === id + '.parche')?.metadata?.size;
    if (!bytes) throw new Fallo(400, 'El randomizado no ha llegado al servidor. Vuelve a intentarlo.');
    if (bytes > MAX_PARCHE) { await quitarParches(j.id, actual?.archivo || ''); throw new Fallo(413, 'El randomizado es demasiado grande'); }
    const nombre = String(c.nombre || 'ROM').trim().slice(0, 120);
    await expulsar(j, 'randomizado');             // por si está dentro sin haber guardado
    await q(db.from('randomizados').delete().eq('jugador', j.id));
    await q(db.from('randomizados').insert({ jugador: j.id, id, archivo, clave: c.clave, base: c.base, sha256: c.sha256, bytes, nombre }));
    await quitarParches(j.id, archivo);
    await suceso(j.id, null, 'randomizado', { nombre });
    return { ok: true };
  },
  async admin_quitar_randomizado(c) {
    const j = await jugadorDe(c.jugador); await sinEmpezar(j.id);
    await expulsar(j, 'randomizado');
    await q(db.from('randomizados').delete().eq('jugador', j.id)); await quitarParches(j.id);
    await suceso(j.id, null, 'randomizado', {});
    return { ok: true };
  },
  /** Enlace temporal para exportar el parche de un jugador. */
  async admin_parche(c) {
    const r = await q(db.from('randomizados').select('archivo').eq('jugador', uuid(c.jugador)).maybeSingle());
    if (!r?.archivo) throw new Fallo(404, 'No tiene ROM randomizada');
    const { data, error } = await db.storage.from('partidas').createSignedUrl(r.archivo, 600);
    if (error) throw new Error(error.message);
    return { url: data.signedUrl };
  },
  async admin_nuevo_locke(c) {
    const cfg = await q(db.from('config').select('titulo').single());
    if (c.confirmar !== cfg.titulo) throw new Fallo(400, 'El título escrito no coincide. No se ha borrado nada.');
    return { jugadores: await vaciarTodo() };
  },
  async admin_editar_partida(c) { return editarPartida(await jugadorDe(c.jugador), c); },
  async admin_borrar_partida(c) { return borrarPartida(await jugadorDe(c.jugador), 'administrador'); },
  async admin_reiniciar(c) {
    const j = await jugadorDe(c.jugador);
    await expulsar(j, 'reiniciado'); await vaciarAlmacen(j.id);
    for (const t of ['partidas', 'capturas', 'muertes', 'cartas_jugador', 'cofres']) await q(db.from(t).delete().eq('jugador', j.id));
    await q(db.from('jugadores').update({ tiradas: 0, intercambios: 0, medallas_premiadas: 0, entrenadores_ganados: '', iniciales_dados: false, medallas: 0, insignias: null, tiempo: 0, ultimo_guardado: null }).eq('id', j.id));
    await OVERLAY.ponerEquipo(j.id, []);
    await suceso(j.id, null, 'jugador_reiniciado');
    return { ok: true };
  },
  async admin_borrar(c) {
    const j = await jugadorDe(c.jugador);
    await vaciarAlmacen(j.id); await quitarParches(j.id);
    if (await esAdmin(j.id)) { await q(db.from('jugadores').delete().eq('id', j.id)); return { ok: true }; }   // conserva su cuenta de administrador
    const { error } = await db.auth.admin.deleteUser(j.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  }
};

/** Vuelve a empezar el juego. Las muertes, las rutas gastadas y el registro se quedan. */
async function borrarPartida(j: any, quien: string) {
  const p = await ultimaPartida(j.id);
  if (!p) throw new Fallo(404, 'No hay ninguna partida guardada.');
  await expulsar(j, 'borrada'); await vaciarAlmacen(j.id);
  for (const t of ['partidas', 'capturas']) await q(db.from(t).delete().eq('jugador', j.id));
  await q(db.from('jugadores').update({ iniciales_dados: false, medallas: 0, insignias: null, tiempo: 0, ultimo_guardado: null }).eq('id', j.id));
  await OVERLAY.ponerEquipo(j.id, []);
  await suceso(j.id, null, 'partida_borrada', { quien, tiempo: p.tiempo, medallas: p.medallas });
  return { ok: true };
}
async function borrar_partida(jug: any) {
  const cfg = await q(db.from('config').select('abierto').single());
  if (!cfg.abierto) throw new Fallo(403, 'El locke está cerrado por los administradores.');   // no se borra un resultado final
  return borrarPartida(jug, 'jugador');
}

const CARTAS = crearCartas({ db, q, Fallo, suceso, uuid, entero, trozos, ultimaPartida, leerPartida, archivarPremio, estadoRutas });
const OVERLAY = crearOverlay({ db, q, Fallo, ultimaPartida, leerPartida });
Object.assign(ADMIN, CARTAS.ADMIN, OVERLAY.ADMIN);
const JUGADOR: Record<string, (j: any, c: any) => Promise<unknown>> = { iniciar, latido, guardar, cerrar, borrar_partida, ticket, ...CARTAS.JUGADOR, ...OVERLAY.JUGADOR };

export async function atender(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const c = await req.json().catch(() => null); if (!c || typeof c !== 'object') throw new Fallo(400, 'Petición no válida');
    const ficha = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data, error } = await db.auth.getUser(ficha);
    if (error || !data?.user) throw new Fallo(401, 'Tu sesión ha caducado. Vuelve a entrar.', 'entrar');
    const uid = data.user.id;
    if (ADMIN[c.accion]) {
      if (!await esAdmin(uid)) throw new Fallo(403, 'Solo para administradores');
      return responder(await ADMIN[c.accion](c, uid));
    }
    if (JUGADOR[c.accion]) {
      const j = await q(db.from('jugadores').select('*').eq('id', uid).maybeSingle());
      if (!j) throw new Fallo(403, 'Esa cuenta de Google no está dada de alta como jugador. Pídeselo a un administrador.', 'entrar');
      if (!j.activo) throw new Fallo(403, 'Tu cuenta está desactivada', 'sesion');
      return responder(await JUGADOR[c.accion](j, c));
    }
    throw new Fallo(400, 'Acción desconocida');
  } catch (e: any) {
    if (e instanceof Fallo) return responder({ error: e.message, codigo: e.codigo }, e.estado);
    console.error(e);
    return responder({ error: 'Error del servidor. Inténtalo de nuevo.' }, 500);
  }
}
Deno.serve(atender);
