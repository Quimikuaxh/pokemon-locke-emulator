// Premios: los cofres dan cartas, la ruleta da otras y el wondertrade cambia un Pokémon. Todo se escribe en la última partida guardada.
// Aquí están las reglas; locke.ts le pasa sus herramientas (base de datos, archivar partidas…) para no duplicarlas.
import { abrirPartida, bolsilloDe, fallaPokemon, otraHabilidad, NoSePuede } from '../../docs/js/nucleo/premios.js';
import { enTexto, expandir, LISTAS } from '../../docs/js/nucleo/listas.js';
import { VERSION } from '../../docs/js/nucleo/rom.js';
import { habilidadCon } from '../../docs/js/nucleo/gen3.js';
import { ganadosEn, importante, nombreEntrenador, premiables } from '../../docs/js/nucleo/entrenadores.js';
import { NATURALEZAS } from '../../docs/js/nucleo/datos.js';
import { esEspecie, nombreEspecie, nombreHabilidad, nombreLugar, nombreNaturaleza, nombreObjeto } from '../../docs/js/nucleo/pk.js';
import { especiesDe, fallaObjeto, porAdaptar } from '../../docs/js/nucleo/adaptar.js';
import { PERFILES } from '../../docs/js/nucleo/partida.js';
import { limpiarImagen } from './overlay.ts';

/** Los sucesos que dejan al jugador con otra partida: lo de antes ya no cuenta como pendiente de guardar. */
export const PONEN_PARTIDA = ['partida_guardada', 'partida_restaurada', 'partida_editada', 'partida_borrada', 'jugador_reiniciado'];
/** Probabilidad de cada rareza en %, si los ajustes no dicen otra cosa. */
export const RAREZAS: Record<string, number> = { comun: 60, rara: 25, epica: 10, legendaria: 5 };
/** Las que pone un administrador: enteros que suman 100. */
export function limpiarRarezas(x: any, falla: (m: string) => never) {
  const r = Object.fromEntries(Object.keys(RAREZAS).map(k => { const v = Number(x?.[k]); if (x?.[k] === '' || x?.[k] == null || !Number.isInteger(v) || v < 0 || v > 100) falla('Cada probabilidad tiene que ser un número entero entre 0 y 100'); return [k, v]; }));
  if (Object.values(r).reduce((a, b) => a + b) !== 100) falla('Las cuatro probabilidades tienen que sumar 100');
  return r;
}
const LEGENDARIOS = new Set([144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251, ...Array.from({ length: 10 }, (_, i) => 377 + i), ...Array.from({ length: 15 }, (_, i) => 480 + i), ...Array.from({ length: 12 }, (_, i) => 638 + i),
  // De Boundless Black 2, con los míticos y los ultraentes
  959, 960, 961, 962, 965, 966, 967, 968, 969, 970, 971, 972, 974, 1000, 1001, 1002, 1003, 1004, 1006, 1007, 1008, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1021, 1029, 1030, 1032, 1037, 1038, 1039, 1040, 1041, 1042, 1043, 1044, 1045, 1046, 1047, 1048, 1051, 1052, 1053, 1054, 1065, 1069, 1070, 1071, 1078, 1081, 1084, 1085]);
/** Los de portada: no son legales en el locke, así que no salen ni se pueden dar (Jose, 25/12/2026). */
export const DE_PORTADA = new Set([150, 249, 250, 382, 383, 384, 483, 484, 487, 643, 644, 646,
  960, 1000, 1001, 1002, 1003, 1004, 1006, 1007, 1054]);   // Yveltal, Xerneas, Solgaleo, Lunala, Zacian, Zamazenta, Koraidon, Miraidon y Necrozma
export const NIVEL_PREMIO = 1;       // los Pokémon de cartas y ruleta, siempre (Jose, 25/12/2026)
export const MAX_LISTA = 24;
const FALTAN_DATOS = 'Faltan los datos de tu ROM para esto. Avisa a un administrador.';

const alAzar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
/** El que sale en la ruleta, según el peso de cada uno. */
export function girarRuleta(premios: any[], azar = alAzar) {
  let x = azar() * premios.reduce((s, p) => s + p.peso, 0);
  return premios.find(p => (x -= p.peso) < 0) || premios.at(-1);
}
/** Un Pokémon cualquiera del juego menos el que se da y los de portada. legendarios: true, false o 'solo'. */
export function especieAlAzar(datos: any, salvo: number, legendarios: boolean | 'solo', azar = alAzar) {
  const l = datos.especies.map((_: any, n: number) => n).filter((n: number) => datos.especies[n] && n !== salvo && !DE_PORTADA.has(n) && (legendarios === true || LEGENDARIOS.has(n) === (legendarios === 'solo')));
  return l[Math.floor(azar() * l.length)];
}

/** Saca n cartas al azar: primero la rareza, según su probabilidad entre las que tienen cartas, y luego una cualquiera de esa rareza.
    No se repite ninguna mientras haya otras; si hay menos que n, se vuelve a barajar. Con un 0, esa rareza no sale nunca. */
export function sacarCartas(mazo: any[], n: number, rarezas: Record<string, number> = RAREZAS, azar = alAzar) {
  const salen = mazo.filter(c => rarezas[c.rareza] > 0), r: any[] = []; let pila: any[] = [];
  while (salen.length && r.length < n) {
    if (!pila.length) pila = [...salen];
    const hay = [...new Set(pila.map(c => c.rareza))]; let x = azar() * hay.reduce((s, k) => s + rarezas[k], 0);
    const rareza = hay.find(k => (x -= rarezas[k]) < 0) ?? hay.at(-1), suyas = pila.filter(c => c.rareza === rareza), c = suyas[Math.floor(azar() * suyas.length)];
    pila.splice(pila.indexOf(c), 1); r.push(c);
  }
  return r;
}

const numero = (falla: (m: string) => never) => (v: any, min: number, max: number, que: string) => { const x = Number(v); if (v === '' || v === null || !Number.isInteger(x) || x < min || x > max) falla(`${que}: tiene que ser un número entre ${min} y ${max}`); return x; };
/** Una lista de objetos que se pueden dar en ese juego. */
export function limpiarObjetos(l: any, perfil: string, falla: (m: string) => never, filas = 6, cantidad = 99) {
  const n = numero(falla), objetos: any[] = (Array.isArray(l) ? l : []).map((o: any) => { if (o?.l === undefined) return { n: n(o?.n, 1, 2000, 'Objeto'), c: n(o?.c, 1, cantidad, 'Cantidad') }; if (typeof o.l !== 'string' || !Object.hasOwn(LISTAS, o.l)) falla('Esa lista de objetos no existe'); return { l: o.l, c: n(o.c, 1, cantidad, 'Cantidad') }; });
  if (objetos.length > filas) falla(`Como mucho, ${filas} objetos distintos`);
  if (new Set(objetos.map((o: any) => o.l || o.n)).size !== objetos.length) falla('Hay un objeto repetido');
  for (const o of objetos) { const m = o.l ? null : fallaObjeto(perfil, o); if (m) falla(m); }
  return objetos;
}
/** Los premios por ganar a alguien concreto: [{ e: nombre completo, que, n, cada }]. */
export const REGALOS = ['cofres', 'tiradas', 'intercambios'];
const NOMBRES: Record<string, string[]> = { cofres: ['cofre', 'cofres'], tiradas: ['tirada de ruleta', 'tiradas de ruleta'], intercambios: ['wondertrade', 'wondertrades'] };
export const MAX_POR_ENTRENADOR = 60;
/** ademas: nombres que también valen aunque no sean de este juego, para no perder lo de un locke anterior mientras no se adapte. */
export function limpiarPorEntrenador(l: any, perfil: string, falla: (m: string) => never, ademas: string[] = []) {
  const n = numero(falla), hay = new Set([...premiables(perfil).map((x: any) => x.nombre), ...ademas]);
  if (!Array.isArray(l) || l.length > MAX_POR_ENTRENADOR) falla(`Como mucho, ${MAX_POR_ENTRENADOR} premios por entrenador`);
  return l.map((x: any) => {
    if (!hay.has(x?.e)) falla('Elige un entrenador de este juego'); if (!REGALOS.includes(x.que)) falla('Elige qué dar');
    return { e: x.e, que: x.que, n: n(x.n, 1, 20, 'Cantidad'), cada: x.cada === true };
  });
}
/** Qué toca al pasar de haber ganado a unos (antes) a ganar también a otros (nuevos), por su número. Como mucho, una vez por entrenador en cada guardado. */
export function premiosPorEntrenador(reglas: any[], antes: number[], nuevos: number[], perfil: string) {
  const ya = new Set(antes.map(n => nombreEntrenador(n, perfil))), ahora = new Set(nuevos.map(n => nombreEntrenador(n, perfil)));
  return reglas.filter(r => ahora.has(r.e) && (r.cada || !ya.has(r.e)));
}

/** Lo que puede salir en un sorteo: lo que se aplica sin preguntar. */
const EN_SORTEO = ['objetos', 'vida', 'premios'];
/** Deja un premio con lo justo y comprobado. datos: los de la ROM del locke. */
export function limpiarEfecto(e: any, perfil: string, datos: any, falla: (m: string) => never): any {
  const n = numero(falla);
  switch (e?.tipo) {
    case 'objetos': {
      const objetos = limpiarObjetos(e.objetos, perfil, falla), dinero = n(e.dinero || 0, 0, 999999, 'Dinero');
      if (!objetos.length && !dinero) falla('Elige algún objeto o pon dinero');
      const modo = ['elige', 'azar'].includes(e.modo) ? e.modo : null, reparto = ['elige', 'ambos'].includes(e.reparto) ? e.reparto : null;
      if (modo && expandir(objetos, perfil).length + (objetos.some((o: any) => o.l) ? 1 : 0) < 2) falla('Pon al menos dos objetos, o una lista, para sacar uno');
      if (!modo && objetos.some((o: any) => o.l === 'todos')) falla('«Cualquier objeto» solo vale para elegir uno o sacarlo al azar');
      if (modo === 'elige' && reparto) falla('Si el jugador elige el objeto, no se puede repartir con otro');
      return { tipo: 'objetos', objetos, ...(dinero && { dinero }), ...(modo && { modo }), ...(reparto && { reparto }) };
    }
    case 'pokemon': {
      if (!datos) falla('Antes hay que leer los datos de la ROM del locke');
      // Uno fijo, uno al azar o el que elija el jugador de una lista
      const lista = Array.isArray(e.especies) ? [...new Set(e.especies.slice(0, MAX_LISTA + 1).map((x: any) => n(x, 1, 1085, 'Pokémon')))] : null;
      if (lista && (lista.length < 2 || lista.length > MAX_LISTA)) falla(`Pon entre 2 y ${MAX_LISTA} Pokémon para elegir`);
      const m: any = { ...(lista ? { especies: lista, ...(e.sorteo === true && { sorteo: true }) } : e.azar === true ? { azar: true, legendarios: e.legendarios === 'solo' ? 'solo' : e.legendarios !== false } : { especie: n(e.especie, 1, 1085, 'Pokémon') }) };
      const ilegal = (lista || [m.especie]).find((x: number) => DE_PORTADA.has(x)); if (ilegal) falla(`${nombreEspecie(ilegal)} es un legendario de portada y no es legal`);
      if (e.naturaleza !== undefined && e.naturaleza !== null && e.naturaleza !== '') m.naturaleza = n(e.naturaleza, 0, 24, 'Naturaleza');
      if (['m', 'h'].includes(e.sexo)) m.sexo = e.sexo;
      if (e.variocolor === true) m.variocolor = true;
      if (e.perfecto === true) m.perfecto = true;
      if (e.objeto) { m.objeto = n(e.objeto, 1, 2000, 'Objeto'); if (bolsilloDe(perfil, m.objeto) === null) falla(`${nombreObjeto(m.objeto)} no se puede dar en este juego`); }
      // El sexo pedido solo se exige si es uno fijo: de varios, el que no pueda tenerlo sale con el suyo
      for (const x of lista || (m.azar ? [] : [m.especie])) { const mal = fallaPokemon(datos, { ...(lista ? {} : m), especie: x, nivel: NIVEL_PREMIO }); if (mal) falla(mal); }
      return { tipo: 'pokemon', ...m };
    }
    case 'vida': { const cantidad = n(e.cantidad, -99, 99, 'Vidas'); if (!cantidad) falla('Vidas: no puede ser 0'); return { tipo: 'vida', cantidad }; }
    case 'ruta': return { tipo: 'ruta', ...(e.mismo === true && { mismo: true }) };
    case 'variocolor': if (!datos) falla('Antes hay que leer los datos de la ROM del locke'); return { tipo: 'variocolor' };
    case 'naturaleza': if (!datos) falla('Antes hay que leer los datos de la ROM del locke');
      return { tipo: 'naturaleza', ...(e.azar === true ? { azar: true } : e.naturaleza === undefined || e.naturaleza === null || e.naturaleza === '' ? {} : { naturaleza: n(e.naturaleza, 0, 24, 'Naturaleza') }) };
    case 'habilidad': if (!datos) falla('Antes hay que leer los datos de la ROM del locke'); return { tipo: 'habilidad' };
    case 'revivir': return { tipo: 'revivir', ...(e.vida === true && { vida: true }) };
    case 'premios': {
      if (!REGALOS.includes(e.que)) falla('Elige qué dar');
      return { tipo: 'premios', que: e.que, n: n(e.n, 1, 20, 'Cantidad'), ...(e.que === 'cofres' && e.cartas && { cartas: n(e.cartas, 1, 10, 'Cartas del cofre') }) };
    }
    case 'dar_vida': return { tipo: 'dar_vida' };
    case 'manual': return { tipo: 'manual', ...(e.jugador === true && { jugador: true }) };
    case 'sorteo': {
      const l = Array.isArray(e.efectos) ? e.efectos : []; if (l.length < 2 || l.length > 10) falla('Pon entre 2 y 10 resultados');
      return { tipo: 'sorteo', efectos: l.map((x: any) => {
        if (x?.tipo === 'nada') return { tipo: 'nada' };
        if (!EN_SORTEO.includes(x?.tipo)) falla('Ese resultado no puede ir en un sorteo');
        const r = limpiarEfecto(x, perfil, datos, falla); if (r.modo === 'elige' || r.reparto) falla('En un sorteo, el resultado no puede pedir nada al jugador'); return r;
      }) };
    }
    default: return falla('Elige qué da la carta');
  }
}

/** Lo que viene de un archivo pudo guardarse en otro juego: vale si vale en alguno, empezando por el suyo. Si encaja en el de ahora lo dice porAdaptar. */
export function enAlgunJuego<T>(juego: any, f: (perfil: string) => T): T {
  let fallo: unknown;
  for (const p of [...Object.keys(PERFILES).filter(p => p === juego), ...Object.keys(PERFILES).filter(p => p !== juego)]) try { return f(p); } catch (e) { fallo ??= e; }
  throw fallo;
}
export const TODOS_PREMIABLES: string[] = Object.keys(PERFILES).flatMap(p => premiables(p).map((x: any) => x.nombre));
/** Los datos justos para comprobar un premio sin la ROM: qué especies hay. */
const sinRom = (perfil: string) => { const especies: any[] = [null]; for (const n of especiesDe(perfil)) especies[n] = { s: 127 }; return { especies }; };
const efectoDeArchivo = (e: any, juego: any, falla: (m: string) => never) => enAlgunJuego(juego, p => limpiarEfecto(e, p, sinRom(p), falla));
const juegoDe = (x: any) => (Object.hasOwn(PERFILES, String(x)) ? x : null);

/** Lo que lleva una carta o un premio de la ruleta además del efecto. */
export function limpiarCarta(c: any, falla: (m: string) => never) {
  const nombre = String(c?.nombre || '').trim().slice(0, 40), texto = String(c?.texto || '').trim().slice(0, 160);
  if (!nombre) falla('Falta el nombre'); if (!Object.hasOwn(RAREZAS, c.rareza)) falla('Rareza no válida'); if (!/^#[0-9a-f]{6}$/i.test(c.color)) falla('Color no válido');
  return { nombre, texto, color: c.color, rareza: c.rareza, activa: c.activa !== false };
}
export function limpiarPremio(c: any, falla: (m: string) => never) {
  const nombre = String(c?.nombre || '').trim().slice(0, 24); if (!nombre) falla('Falta el nombre'); if (!/^#[0-9a-f]{6}$/i.test(c.color)) falla('Color no válido');
  return { nombre, color: c.color, peso: numero(falla)(c.peso, 1, 1000, 'Peso'), activa: c.activa !== false };
}
/** Las cartas o los premios de un archivo, comprobados uno a uno. */
export function deArchivo(l: any, que: 'cartas' | 'ruleta', falla: (m: string) => never) {
  if (!Array.isArray(l) || l.length > 500) falla('El archivo no es válido');
  return l.map((c: any) => {
    const nombre = String(c?.nombre || 'sin nombre').slice(0, 40), mal = (m: string): never => falla(`${que === 'cartas' ? 'Carta' : 'Premio'} «${nombre}»: ${m}`);
    const x = que === 'cartas' ? { ...limpiarCarta(c, mal), dibujo: /^[0-9a-f]{64}$/.test(c.dibujo) ? c.dibujo : null } : limpiarPremio(c, mal);
    return { ...x, juego: juegoDe(c.juego), efecto: que === 'ruleta' && c.efecto?.tipo === 'nada' ? { tipo: 'nada' } : efectoDeArchivo(c.efecto, c.juego, mal) };
  });
}
/** Para reconocer lo repetido. Postgres no conserva el orden de las claves. */
const enOrden = (x: any): any => (Array.isArray(x) ? x.map(enOrden) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, enOrden(x[k])])) : x);
const senas = ({ nombre, texto, color, rareza, peso, dibujo, efecto }: any) => JSON.stringify([nombre, texto, color, rareza, peso, dibujo ?? null, enOrden(efecto)]);

/** El Pokémon de una carta para una ROM concreta: los ataques y la habilidad salen siempre de ella. */
export function paraEstaRom(e: any, datos: any) {
  const { tipo: _, perfecto, especies: _l, sorteo: _s, azar: _a, legendarios: _g, ...resto } = e, m = { ...resto, nivel: NIVEL_PREMIO };
  if (perfecto) m.ivs = [31, 31, 31, 31, 31, 31];
  if (m.sexo && fallaPokemon(datos, m)) delete m.sexo;
  return m;
}

export function crearCartas({ db, q, Fallo, suceso, uuid, entero, trozos, ultimaPartida, leerPartida, archivarPremio, estadoRutas }: any) {
  const mal = (m: string): never => { throw new Fallo(400, m); };
  const datosDe = async (sha: string | null) => (sha ? (await q(db.from('datos_rom').select('datos').eq('sha256', sha).maybeSingle()))?.datos ?? null : null);
  const conf = () => q(db.from('config').select('*').single());
  const publica = (c: any) => ({ id: c.id, ...c.carta });
  const abierto = async () => { const c = await conf(); if (!c.abierto) throw new Fallo(403, 'El locke está cerrado por los administradores.'); return c; };

  /** Suma o quita de un contador del jugador sin pisar otro cambio a la vez. Devuelve false si no le queda. */
  async function sumar(id: string, campo: 'tiradas' | 'intercambios', n: number) {
    for (let i = 0; i < 20; i++) {
      const hay = (await q(db.from('jugadores').select(campo).eq('id', id).single()))[campo]; if (hay + n < 0) return false;
      if ((await q(db.from('jugadores').update({ [campo]: Math.min(999, hay + n) }).eq('id', id).eq(campo, hay).select('id'))).length) return true;
    }
    throw new Error('No se ha podido cambiar ' + campo);
  }
  /** Con cada medalla que nunca había tenido, lo que digan los ajustes. Volver a una partida anterior o empezar de nuevo no las repite. */
  async function premiarMedallas(id: string, medallas: number) {
    const j = await q(db.from('jugadores').select('medallas_premiadas').eq('id', id).single()), nuevas = medallas - j.medallas_premiadas; if (nuevas <= 0) return;
    if (!(await q(db.from('jugadores').update({ medallas_premiadas: medallas }).eq('id', id).eq('medallas_premiadas', j.medallas_premiadas).select('id'))).length) return;
    const cfg = await conf(), tiradas = cfg.medalla_tiradas * nuevas, intercambios = cfg.medalla_intercambios * nuevas;
    if (tiradas) await sumar(id, 'tiradas', tiradas); if (intercambios) await sumar(id, 'intercambios', intercambios);
    if (tiradas || intercambios) await suceso(id, null, 'premios_dados', { tiradas, intercambios, medallas: nuevas });
  }

  async function dar(ids: string[], que: any, n: number, cartas: number | null = null) {
    if (que !== 'cofres') { for (const id of ids) await sumar(id, que, n); return; }
    for (const t of trozos(ids.flatMap(jugador => Array.from({ length: n }, () => ({ jugador, ...(cartas && { cartas }) }))), 500)) await q(db.from('cofres').insert(t));
  }

  /** Lo ganado desde el último guardado, según el registro: la partida no marca como vencidos a todos. Si se ha reiniciado o se ha vuelto a entrar, lo de antes no vale. */
  async function ganadosAhora(id: string): Promise<number[]> {
    const ev = await q(db.from('eventos').select('tipo, datos').eq('jugador', id).in('tipo', ['combate_fin', 'reinicio', 'sesion_inicio', ...PONEN_PARTIDA]).order('id', { ascending: false }).limit(300));
    const fin = ev.findIndex((e: any) => e.tipo !== 'combate_fin');
    return (fin < 0 ? ev : ev.slice(0, fin)).filter((e: any) => e.datos.resultado === 'ganado').flatMap((e: any) => e.datos.numeros || []);
  }
  /** Al guardar tras ganar a alguien que da premio. Se apunta a quién se ha ganado aunque no lo dé, para no pagar después lo de antes.
      vistos: lo que da ganadosAhora, leído antes de apuntar este guardado. */
  async function premiarEntrenadores(id: string, a: any, vistos: number[]) {
    const { entrenadores_ganados: antes } = await q(db.from('jugadores').select('entrenadores_ganados').eq('id', id).single());
    const ya: number[] = antes ? antes.split(',').map(Number) : [], nuevos = [...new Set([...ganadosEn(a), ...vistos])].filter(n => importante(n, a.perfil) && !ya.includes(n));
    if (!nuevos.length && antes !== null) return;
    const cambio = db.from('jugadores').update({ entrenadores_ganados: [...ya, ...nuevos].sort((x, y) => x - y).join(',') }).eq('id', id);
    if (!(await q((antes === null ? cambio.is('entrenadores_ganados', null) : cambio.eq('entrenadores_ganados', antes)).select('id'))).length) return;
    if (antes === null) return;   // ya jugaba cuando se añadieron estos premios: lo que tuviera ganado no se paga
    const tocan = premiosPorEntrenador((await conf()).premios_entrenadores, ya, nuevos, a.perfil); if (!tocan.length) return;
    const suma: any = {}; for (const r of tocan) suma[r.que] = (suma[r.que] || 0) + r.n;
    for (const k in suma) await dar([id], k, suma[k]);
    await suceso(id, null, 'premios_dados', { ...suma, por: [...new Set(tocan.map(r => r.e))] });
  }

  /** Lo que tiene un jugador: cofres sin abrir, cartas sin usar, tiradas e intercambios. */
  async function cartas(j: any) {
    const [cof, car, rul, yo] = await Promise.all([q(db.from('cofres').select('id').eq('jugador', j.id).is('abierto', null).order('id')), q(db.from('cartas_jugador').select('*').eq('jugador', j.id).is('usada', null).order('id')),
      conf().then(c => premiosRuleta(c.perfil)), q(db.from('jugadores').select('tiradas, intercambios').eq('id', j.id).single())]);
    return { cofres: cof.map((c: any) => c.id), cartas: car.map(publica), ruleta: rul.map((p: any) => ({ id: p.id, nombre: p.nombre, color: p.color })), tiradas: yo.tiradas, intercambios: yo.intercambios };
  }
  /** Sin los que hay que adaptar al juego. */
  const queSalen = (l: any[], perfil: string) => l.filter(x => !porAdaptar(x.efecto, perfil, x.juego));
  const premiosRuleta = async (perfil: string) => queSalen(await q(db.from('ruleta').select('*').eq('activa', true).order('id')), perfil);
  /** Lo que no toca la partida (cofres, tiradas, wondertrades y vidas) se aplica al salir. Lo demás pasa a su mano como una carta más: puede pedir elegir, y necesita el juego cerrado. */
  async function girar(j: any) {
    const premios = await premiosRuleta((await abierto()).perfil); if (!premios.length) throw new Fallo(409, 'La ruleta todavía no tiene premios. Avisa a un administrador.');
    if (!await sumar(j.id, 'tiradas', -1)) throw new Fallo(409, 'No te quedan tiradas.');
    const p = girarRuleta(premios); let hecho: string | null = null;
    try { if (['premios', 'vida'].includes(p.efecto.tipo)) hecho = (await aplicar(j, null, p.efecto, {}, null)).resumen; else if (p.efecto.tipo !== 'nada') await q(db.from('cartas_jugador').insert({ jugador: j.id, cofre: null, carta: { nombre: p.nombre, texto: '', color: p.color, rareza: 'comun', ruleta: true, efecto: p.efecto } })); }
    catch (e) { await sumar(j.id, 'tiradas', 1); throw e; }
    await suceso(j.id, null, 'ruleta', { premio: p.nombre, ...(hecho && { resumen: hecho }) });
    return { sale: p.id, nada: p.efecto.tipo === 'nada', hecho, ...(await cartas(j)) };
  }

  async function abrir_cofre(j: any, c: any) {
    const cfg = await abierto(), id = entero(c.cofre, 1, 1e15);
    const mazo = queSalen(await q(db.from('cartas').select('*').eq('activa', true).order('id')), cfg.perfil).filter((x: any) => cfg.cofre_rarezas[x.rareza] > 0); if (!mazo.length) throw new Fallo(409, 'Todavía no hay cartas. Avisa a un administrador.');
    // Se marca antes de repartir: con dos pestañas a la vez, solo una lo encuentra sin abrir
    const [cofre] = await q(db.from('cofres').update({ abierto: new Date().toISOString() }).eq('id', id).eq('jugador', j.id).is('abierto', null).select('id, cartas'));
    if (!cofre) throw new Fallo(409, 'Ese cofre ya está abierto.');
    let filas;
    try {
      filas = await q(db.from('cartas_jugador').insert(sacarCartas(mazo, cofre.cartas ?? cfg.cofre_cartas, cfg.cofre_rarezas).map((x: any) => ({ jugador: j.id, cofre: id, carta: { nombre: x.nombre, texto: x.texto, color: x.color, rareza: x.rareza, efecto: x.efecto, ...(x.dibujo && { dibujo: x.dibujo }) } }))).select());
    } catch (e) { await q(db.from('cofres').update({ abierto: null }).eq('id', id)); throw e; }
    await suceso(j.id, null, 'cofre_abierto', { cartas: filas.map((f: any) => f.carta.nombre) });
    return { nuevas: filas.map(publica), ...(await cartas(j)) };
  }

  /** Lo que pide una carta al usarla: [{ nombre: objetivo, segundo o jugador, pide, vacio, opciones: [{ valor, texto }] }]. */
  async function opciones_carta(j: any, c: any) {
    const f = await q(db.from('cartas_jugador').select('*').eq('id', entero(c.carta, 1, 1e15)).eq('jugador', j.id).is('usada', null).maybeSingle());
    if (!f) throw new Fallo(404, 'Esa carta ya no está.');
    const e = f.carta.efecto, campos: any[] = [], pide = (nombre: string, texto: string, opciones: any[], vacio = 'No hay nada que elegir.') => campos.push({ nombre, pide: texto, opciones, vacio });
    const pokemon = async (vale: any, vacio: string) => pide('objetivo', 'Pokémon', await susPokemon(j, vale), vacio), VIVO = 'No tienes ningún Pokémon vivo';
    if (e.tipo === 'ruta' && e.mismo) pide('objetivo', 'Captura fallida', (await estadoRutas(j.id)).fallidas.map((x: any) => ({ valor: x.ruta, texto: `${nombreEspecie(x.especie)}, en ${x.ruta}` })), 'No tienes ninguna captura de ruta fallida.');
    else if (e.tipo === 'ruta') pide('objetivo', 'Ruta', (await estadoRutas(j.id)).gastadas.sort().map((r: string) => ({ valor: r, texto: r })), 'Todavía no has gastado la captura de ninguna ruta.');
    if (e.tipo === 'pokemon' && e.especies && !e.sorteo) pide('objetivo', 'Pokémon', e.especies.map((n: number) => ({ valor: n, texto: nombreEspecie(n) })));
    if (e.tipo === 'variocolor') await pokemon((m: any) => !m.variocolor, `${VIVO} que no sea ya variocolor.`);
    if (e.tipo === 'habilidad') {
      const datos = await datosDelJugador(j, await conf()), tiene = (m: any) => habilidadCon(datos, m), otra = (m: any) => otraHabilidad(datos, m.especie, tiene(m));
      pide('objetivo', 'Pokémon', await susPokemon(j, (m: any) => otra(m) !== null, (m: any) => `, ${nombreHabilidad(tiene(m))} → ${nombreHabilidad(datos.especies[m.especie].h[otra(m)!])}`), `${VIVO} con otra habilidad posible.`);
    }
    if (e.tipo === 'naturaleza') {
      pide('objetivo', 'Pokémon', await susPokemon(j, (m: any) => m.naturaleza !== e.naturaleza, (m: any) => `, ${nombreNaturaleza(m.naturaleza)}`), `${VIVO} al que cambiársela.`);
      if (!e.azar && e.naturaleza === undefined) pide('segundo', 'Naturaleza nueva', NATURALEZAS.map((texto: string, valor: number) => ({ valor, texto })));
    }
    if (e.tipo === 'revivir') pide('objetivo', 'Pokémon', (await revivibles(j)).map((m: any) => ({ valor: m.clave, texto: ponerNombre(m) })), 'No tienes ningún Pokémon muerto en tu partida guardada.');
    if (e.tipo === 'objetos' && e.modo === 'elige') pide('objetivo', 'Objeto', (await queElegir(j, e)).map((o: any) => ({ valor: o.n, texto: enTexto([o])[0] })), 'Ya tienes todos los que puedes elegir.');
    if (e.reparto || e.tipo === 'dar_vida' || e.jugador) {
      const otros = (await q(db.from('jugadores').select('id, nick').eq('activo', true).order('nick'))).filter((x: any) => x.id !== j.id).map((x: any) => ({ valor: x.id, texto: x.nick }));
      pide('jugador', e.reparto === 'elige' ? 'Para quién' : 'Jugador', e.reparto === 'elige' ? [{ valor: j.id, texto: 'Para mí' }, ...otros] : otros, 'No hay otros jugadores.');
    }
    return { campos };
  }
  const opciones_intercambio = async (j: any) => ({ campos: [{ nombre: 'objetivo', pide: 'Pokémon que das', vacio: 'No tienes ningún Pokémon vivo que dar.', opciones: await susPokemon(j, () => true) }] });
  const ponerNombre = (m: any) => nombreEspecie(m.especie) + (m.nivel ? ` Nv. ${m.nivel}` : ' (en el PC)') + (m.lugar ? `, de ${nombreLugar(m.lugar, m.gen)}` : '');
  const suPartida = async (j: any) => {
    const p = await ultimaPartida(j.id); if (!p) throw new Fallo(409, 'Antes tienes que guardar la partida dentro del juego.');
    const cfg = await conf(); return { ...(await leerPartida(p, cfg.perfil)), perfil: cfg.perfil };
  };
  /** Los suyos que siguen vivos, para elegir uno. */
  async function susPokemon(j: any, vale: (m: any) => boolean, mas: (m: any) => string = () => '') {
    const { a } = await suPartida(j), muertos = await susMuertos(j.id);
    return [...a.equipo, ...a.cajas].filter((m: any) => sirve(m, muertos) && vale(m)).map((m: any) => ({ valor: m.clave, especie: m.especie, texto: ponerNombre(m) + mas(m) }));
  }
  async function revivibles(j: any) { const { a } = await suPartida(j), muertos = await susMuertos(j.id); return [...a.equipo, ...a.cajas].filter((m: any) => !m.esHuevo && muertos.has(m.clave)); }
  /** Los objetos entre los que elige. De las MT, solo las que no tiene. */
  async function queElegir(j: any, e: any) {
    const { a, sav, perfil } = await suPartida(j), p = abrirPartida(sav, perfil);
    return expandir(e.objetos, perfil, a.medallas).filter((o: any) => !(o.n >= 328 && o.n <= 419 || o.n >= 618 && o.n <= 620) || !p.tiene(o.n));
  }
  const susMuertos = async (id: string) => new Set((await q(db.from('muertes').select('clave').eq('jugador', id).eq('anulada', false))).map((m: any) => m.clave));
  const sirve = (m: any, muertos: Set<string>) => !m.esHuevo && !muertos.has(m.clave) && m.ps !== 0;

  /** Con el juego abierto, su siguiente guardado pisaría el premio. */
  async function juegoCerrado(id: string) {
    await q(db.rpc('cerrar_caducadas'));
    if ((await q(db.from('sesiones').select('id').eq('jugador', id).is('fin', null).limit(1))).length) throw new Fallo(409, 'Tienes el juego abierto en otra pestaña o equipo. Ciérralo antes.');
  }
  const datosDelJugador = async (j: any, cfg: any) => {
    const ran = await q(db.from('randomizados').select('sha256').eq('jugador', j.id).maybeSingle()), datos = await datosDe(ran ? ran.sha256 : cfg.rom_sha256);
    if (datos?.v !== VERSION) throw new Fallo(409, FALTAN_DATOS);
    return datos;
  };

  /** Wondertrade: da uno suyo y recibe otro al azar, con naturaleza al azar, en el mismo hueco y con el mismo nivel. */
  async function intercambiar(j: any, c: any) {
    const cfg = await abierto(); await juegoCerrado(j.id);
    const previa = await ultimaPartida(j.id); if (!previa) throw new Fallo(409, 'Antes tienes que guardar la partida dentro del juego.');
    const { sav, a } = await leerPartida(previa, cfg.perfil), datos = await datosDelJugador(j, cfg), da = [...a.equipo, ...a.cajas].find((x: any) => x.clave === c.objetivo);
    if (!da || !sirve(da, await susMuertos(j.id))) mal('Elige un Pokémon de tu partida que siga vivo');
    if (!await sumar(j.id, 'intercambios', -1)) throw new Fallo(409, 'No te quedan intercambios.');
    let r: any; const especie = especieAlAzar(datos, da.especie, cfg.wonder_legendarios);
    try {
      const p = abrirPartida(sav, cfg.perfil); r = p.cambiar(datos, c.objetivo, { especie }, a.lugar || 0);
      await archivarPremio(j, previa, p.cerrar(), cfg.perfil, { regalo: r.clave, origen: 'wondertrade' });
    } catch (e) { await sumar(j.id, 'intercambios', 1); if (e instanceof NoSePuede) throw new Fallo(409, e.message); throw e; }
    const datosSuceso = { especie, pokemon: nombreEspecie(especie), nivel: r.nivel, naturaleza: nombreNaturaleza(r.naturaleza), habilidad: nombreHabilidad(r.habilidad), clave: r.clave, da: nombreEspecie(da.especie), clave_da: da.clave };
    await suceso(j.id, null, 'wondertrade', datosSuceso);
    return { recibe: { ...datosSuceso, especie_da: da.especie, equipo: a.equipo.includes(da) }, ...(await cartas(j)) };
  }

  async function usar_carta(j: any, c: any) {
    const cfg = await abierto(), id = entero(c.carta, 1, 1e15);
    await juegoCerrado(j.id);
    const [f] = await q(db.from('cartas_jugador').update({ usada: new Date().toISOString() }).eq('id', id).eq('jugador', j.id).is('usada', null).select());
    if (!f) throw new Fallo(409, 'Esa carta ya se ha usado.');
    try {
      let e = f.carta.efecto; const azar = await echarASuertes(j, cfg, e);
      // Lo que ha salido queda escrito en la carta: si luego falla, no se puede volver a tirar hasta que salga otra cosa
      if (azar) { e = azar; await q(db.from('cartas_jugador').update({ carta: { ...f.carta, texto: '', efecto: e } }).eq('id', id)); }
      const r = await aplicar(j, cfg, e, c, f.carta);
      await suceso(j.id, null, 'carta_usada', { nombre: f.carta.nombre, ...r });
      return { hecho: r.resumen, ...(await cartas(j)) };
    } catch (e) {
      await q(db.from('cartas_jugador').update({ usada: null }).eq('id', id));   // no se pierde la carta
      if (e instanceof NoSePuede) throw new Fallo(409, e.message);
      throw e;
    }
  }

  /** Decide lo que va al azar en una carta y lo devuelve ya concreto, o null si no hay nada que decidir. */
  async function echarASuertes(j: any, cfg: any, e: any): Promise<any> {
    const una = (l: any[]) => l[Math.floor(alAzar() * l.length)];
    if (e.tipo === 'sorteo') { const x = una(e.efectos); return (await echarASuertes(j, cfg, x)) || x; }
    if (e.tipo === 'pokemon' && e.sorteo) { const { especies, sorteo: _, ...x } = e; return { ...x, especie: una(especies) }; }
    if (e.tipo === 'pokemon' && e.azar) { const { azar: _, legendarios, ...x } = e; return { ...x, especie: especieAlAzar(await datosDelJugador(j, cfg), 0, legendarios) }; }
    if (e.tipo === 'objetos' && e.modo === 'azar') { const { a } = await suPartida(j), { modo: _, ...x } = e; return { ...x, objetos: [una(expandir(e.objetos, cfg.perfil, a.medallas))] }; }
    return null;
  }
  async function sumarVidas(id: string, cuantas: number) {
    const { vidas } = await q(db.from('jugadores').select('vidas').eq('id', id).single()), n = (await susMuertos(id)).size;
    // Con más muertes que vidas, sumar sobre el total no se notaría, y quitar tampoco
    const ahora = cuantas > 0 ? Math.min(999, Math.max(vidas, n) + cuantas) : Math.min(vidas, Math.max(n, vidas + cuantas));
    await q(db.from('jugadores').update({ vidas: ahora }).eq('id', id)); return { antes: vidas, ahora };
  }
  const otroJugador = async (j: any, id: any) => (typeof id === 'string' && id !== j.id ? await q(db.from('jugadores').select('id, nick').eq('id', uuid(id)).eq('activo', true).maybeSingle()) : null) || mal('Elige a otro jugador');
  const VIDAS = (n: number) => (n === 1 ? 'una vida' : `${n} vidas`);

  /** c: lo elegido por el jugador (objetivo, segundo, jugador). carta: la entera, por si hay que dársela a otro. */
  async function aplicar(j: any, cfg: any, e: any, c: any, carta: any): Promise<any> {
    const objetivo = c.objetivo;
    if (e.tipo === 'nada') return { resumen: 'No te llevas nada.' };
    if (e.tipo === 'vida') { await sumarVidas(j.id, e.cantidad); return { resumen: e.cantidad > 0 ? `Recuperas ${VIDAS(e.cantidad)}.` : `Pierdes ${VIDAS(-e.cantidad)}.` }; }
    if (e.tipo === 'premios') { await dar([j.id], e.que, e.n, e.cartas); return { resumen: `Recibes ${e.n} ${NOMBRES[e.que][e.n === 1 ? 0 : 1]}.` }; }
    if (e.tipo === 'dar_vida') {
      const otro = await otroJugador(j, c.jugador), quedan = j.vidas - (await susMuertos(j.id)).size; if (quedan < 2) throw new Fallo(409, 'Te quedarías sin vidas.');
      await sumarVidas(j.id, -1); const v = await sumarVidas(otro.id, 1); await suceso(otro.id, null, 'vidas_cambiadas', { ...v, de: j.nick });
      return { resumen: `Das una vida a ${otro.nick}.` };
    }
    if (e.tipo === 'manual') { const otro = e.jugador ? await otroJugador(j, c.jugador) : null; return { resumen: `${otro ? `Con ${otro.nick}. ` : ''}La administración se encarga: ya tiene el aviso.`, manual: true }; }
    if (e.reparto) {
      const { reparto, ...solo } = e, otro = reparto === 'elige' && c.jugador === j.id ? null : await otroJugador(j, c.jugador);
      const pasar = async () => { await q(db.from('cartas_jugador').insert({ jugador: otro.id, cofre: null, carta: { ...carta, ruleta: undefined, efecto: solo } })); await suceso(otro.id, null, 'premios_dados', { carta: carta.nombre, de: j.nick }); };
      if (reparto === 'elige' && otro) { await pasar(); return { resumen: `Se la das a ${otro.nick}.` }; }
      const r = await aplicar(j, cfg, solo, c, carta); if (!otro) return r;
      await pasar(); return { ...r, resumen: `${r.resumen} ${otro.nick} recibe otra igual.` };
    }
    if (e.tipo === 'ruta' && e.mismo) {
      const x = (await estadoRutas(j.id)).fallidas.find((y: any) => y.ruta === objetivo) || mal('Elige una de tus capturas de ruta fallidas'), pokemon = nombreEspecie(x.especie);
      return { resumen: `Puedes volver a capturar a ${pokemon} en ${objetivo}. Solo a ${pokemon}: los demás que salgan allí no cuentan.`, ruta_repite: objetivo, especie: x.especie, pokemon };
    }
    if (e.tipo === 'ruta') {
      if (typeof objetivo !== 'string' || !(await estadoRutas(j.id)).gastadas.includes(objetivo)) mal('Elige una de las rutas donde ya has gastado la captura');
      return { resumen: `Puedes volver a capturar en ${objetivo}.`, ruta_libre: objetivo };
    }
    if (e.tipo === 'revivir') return revivir(j, cfg, e, objetivo);
    const previa = await ultimaPartida(j.id); if (!previa) throw new Fallo(409, 'Antes tienes que guardar la partida dentro del juego.');
    const { sav, a } = await leerPartida(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil), extra: any = {}; let resumen = '', claves: any = null;
    const datos = e.tipo === 'objetos' ? null : await datosDelJugador(j, cfg);
    if (e.tipo === 'objetos') {
      const l0 = e.modo === 'elige' ? (await queElegir(j, e)).filter((o: any) => o.n === Number(objetivo)) : expandir(e.objetos, cfg.perfil, a.medallas); if (e.modo === 'elige' && !l0.length) mal('Elige uno de los objetos de la carta');
      const enLista = (n: number) => !e.modo && !e.objetos.some((o: any) => o.n === n);   // de una lista entera, los que quepan
      for (const o of l0) p.objeto(o.n, o.c, enLista(o.n));
      if (e.dinero) p.dinero(e.dinero);
      const l = [...enTexto(e.objetos.some((o: any) => o.l && o.l !== 'pocion') && !e.modo ? e.objetos : l0), ...(e.dinero ? [e.dinero + ' ₽'] : [])];
      resumen = `Recibes ${l.join(', ')}.`;
    } else if (e.tipo === 'pokemon') {
      const especie = e.especies ? e.especies.find((n: number) => n === Number(objetivo)) : e.especie;
      if (!especie) mal('Elige uno de los Pokémon de la carta');
      const r = p.pokemon(datos, paraEstaRom({ ...e, especie }, datos), a.lugar || 0);
      Object.assign(extra, { especie, pokemon: nombreEspecie(especie), nivel: NIVEL_PREMIO, clave: r.clave, ...(e.variocolor && { variocolor: true }) });
      resumen = `${nombreEspecie(especie)} te espera en la caja ${r.caja} del PC.`; claves = { regalo: r.clave, origen: 'premio' };
    } else {
      const m = [...a.equipo, ...a.cajas].find((x: any) => x.clave === objetivo), quien = m && nombreEspecie(m.especie); let r: any, cambio: any;
      if (!m || (e.tipo === 'variocolor' && m.variocolor) || !sirve(m, await susMuertos(j.id))) mal(`Elige un Pokémon de tu partida que siga vivo${e.tipo === 'variocolor' ? ' y no sea ya variocolor' : ''}`);
      if (e.tipo === 'variocolor') { r = p.variocolor(datos, objetivo); cambio = { variocolor: true }; resumen = `Tu ${quien} ahora es variocolor.`; }
      else if (e.tipo === 'habilidad') { r = p.habilidad(datos, objetivo); cambio = { habilidad: nombreHabilidad(r.habilidad) }; resumen = `Tu ${quien} cambia ${nombreHabilidad(habilidadCon(datos, m))} por ${cambio.habilidad}.`; }
      else {
        const nat = e.azar ? Math.floor(alAzar() * 25) : e.naturaleza ?? entero(c.segundo, 0, 24);
        r = p.naturaleza(datos, objetivo, nat); cambio = { naturaleza: nombreNaturaleza(nat) }; resumen = `Tu ${quien} ahora tiene naturaleza ${cambio.naturaleza}.`;
      }
      Object.assign(extra, { especie: m.especie, pokemon: quien, clave: r.clave, antes: objetivo });
      claves = { antes: objetivo, ahora: r.clave, cambio };
    }
    await archivarPremio(j, previa, p.cerrar(), cfg.perfil, claves);
    return { resumen, ...extra };
  }

  /** Deja de contar como muerto, y si estaba caído se levanta curado. La vida que costó se queda perdida, salvo que la carta diga otra cosa. */
  async function revivir(j: any, cfg: any, e: any, objetivo: any) {
    const previa = await ultimaPartida(j.id), m = (await revivibles(j)).find((x: any) => x.clave === objetivo); if (!m) mal('Elige uno de tus Pokémon muertos');
    const { sav } = await leerPartida(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil); p.curar(objetivo);
    // Se borra en vez de anularla: una muerte anulada sigue apuntada, y la siguiente vez que cayera no contaría
    const [fila] = await q(db.from('muertes').delete().eq('jugador', j.id).eq('clave', objetivo).select());
    try { await archivarPremio(j, previa, p.cerrar(), cfg.perfil, null); }
    catch (x) { if (fila) { const { id: _, ...f } = fila; await q(db.from('muertes').insert(f)); } throw x; }
    if (!e.vida) await q(db.from('jugadores').update({ vidas: Math.max(0, j.vidas - 1) }).eq('id', j.id));
    return { resumen: `${nombreEspecie(m.especie)} vuelve a la vida${e.vida ? ' y recuperas la vida que perdiste' : ''}.`, especie: m.especie, pokemon: nombreEspecie(m.especie), clave: m.clave };
  }

  /** Los objetos con los que empieza todo el mundo. Se dan una vez por partida, al entrar con ella ya guardada: antes no hay dónde escribirlos.
      Devuelve { dados } o { esperan }, en texto, o nada. Si falla no impide jugar: se vuelve a intentar la próxima vez. */
  async function objetosIniciales(j: any, cfg: any, previa: any) {
    const l = (cfg.objetos_iniciales || []).filter((o: any) => o.l || bolsilloDe(cfg.perfil, o.n) !== null); if (!l.length) return null;   // los de un juego anterior que no existen en este no se dan
    if (!previa) return { esperan: enTexto(l) };
    const marcar = (si: boolean) => q(db.from('jugadores').update({ iniciales_dados: si }).eq('id', j.id).eq('iniciales_dados', !si).select('id'));
    if (!(await marcar(true)).length) return null;
    try {
      const { sav } = await leerPartida(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil); for (const o of expandir(l, cfg.perfil)) p.objeto(o.n, o.c, true);
      await archivarPremio(j, previa, p.cerrar(), cfg.perfil, null);
    } catch (e) { console.error(e); await marcar(false); return null; }
    await suceso(j.id, null, 'objetos_iniciales', { objetos: enTexto(l) });
    return { dados: enTexto(l) };
  }

  /** Las imágenes de las cartas van aparte, para no mandarlas con cada lista. La misma imagen se guarda una sola vez. */
  async function dibujos(_j: any, c: any) {
    const ids = (Array.isArray(c.ids) ? c.ids : []).filter((x: any) => /^[0-9a-f]{64}$/.test(x)).slice(0, 20);
    return { dibujos: ids.length ? await q(db.from('dibujos').select('id, datos').in('id', ids)) : [] };
  }
  async function guardarDibujo(datos: string) {
    const id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(datos)))].map(x => x.toString(16).padStart(2, '0')).join('');
    await q(db.from('dibujos').upsert({ id, datos, creado: new Date().toISOString() }, { onConflict: 'id', ignoreDuplicates: true })); return id;
  }
  /** Borra las que ya no usa ninguna carta, ni del mazo ni sin usar en la mano de nadie. Las recientes se dejan: su carta puede estar guardándose. */
  async function limpiarDibujos() {
    try {
      const usados = new Set((await q(db.from('cartas').select('dibujo'))).map((x: any) => x.dibujo));
      for (const { id } of await q(db.from('dibujos').select('id').lt('creado', new Date(Date.now() - 36e5).toISOString()))) if (!usados.has(id) && !(await q(db.from('cartas_jugador').select('id').is('usada', null).eq('carta->>dibujo', id).limit(1))).length) await q(db.from('dibujos').delete().eq('id', id));
    } catch (e) { console.error(e); }   // sobra una imagen: no es motivo para decir que ha fallado el guardado
  }

  const ADMIN: Record<string, (c: any) => Promise<unknown>> = {
    async admin_carta(c) {
      const cfg = await conf(), carta = limpiarCarta(c, mal);
      if (!cfg.perfil) mal('Antes hay que elegir la ROM del locke');
      const x = { ...carta, juego: cfg.perfil, efecto: limpiarEfecto(c.efecto, cfg.perfil, await datosDe(cfg.rom_sha256), mal) };
      const id = c.id && entero(c.id, 1, 1e15);
      if (c.imagen !== undefined) (x as any).dibujo = c.imagen === null ? null : await guardarDibujo(limpiarImagen(c.imagen, ['webp', 'jpeg', 'png'], 2e5, mal));
      if (id) await q(db.from('cartas').update(x).eq('id', id)); else await q(db.from('cartas').insert(x));
      await limpiarDibujos();
      return { ok: true };
    },
    async admin_ruleta(c) {
      const cfg = await conf(), premio = limpiarPremio(c, mal);
      if (!cfg.perfil) mal('Antes hay que elegir la ROM del locke');
      const x = { ...premio, juego: cfg.perfil, efecto: c.efecto?.tipo === 'nada' ? { tipo: 'nada' } : limpiarEfecto(c.efecto, cfg.perfil, await datosDe(cfg.rom_sha256), mal) };
      if (c.id) await q(db.from('ruleta').update(x).eq('id', entero(c.id, 1, 1e15))); else await q(db.from('ruleta').insert(x));
      return { ok: true };
    },
    async admin_borrar_ruleta(c) { await q(db.from('ruleta').delete().eq('id', entero(c.id, 1, 1e15))); return { ok: true }; },
    async admin_borrar_carta(c) { await q(db.from('cartas').delete().eq('id', entero(c.id, 1, 1e15))); await limpiarDibujos(); return { ok: true }; },
    /** Las imágenes de un archivo, en tandas, antes que sus cartas. */
    async admin_importar_dibujos(c) {
      const l = Array.isArray(c.imagenes) ? c.imagenes.slice(0, 10) : []; for (const x of l) await guardarDibujo(limpiarImagen(x, ['webp', 'jpeg', 'png'], 2e5, mal));
      return { ok: true };
    },
    async admin_dar(c) {
      const n = entero(c.cantidad, 1, 20), que = c.que; if (!REGALOS.includes(que)) mal('Elige qué dar');
      const ids = [...new Set((Array.isArray(c.jugadores) ? c.jugadores : []).map(uuid))]; if (!ids.length) mal('Elige a algún jugador');
      const hay = await q(db.from('jugadores').select('id').in('id', ids)); if (hay.length !== ids.length) mal('Alguno de esos jugadores ya no existe');
      await dar(hay.map((j: any) => j.id), que, n);
      await q(db.from('eventos').insert(hay.map((j: any) => ({ jugador: j.id, tipo: que === 'cofres' ? 'cofres_dados' : 'premios_dados', datos: que === 'cofres' ? { cantidad: n } : { [que]: n } }))));
      return { ok: true };
    },
    /** Los datos que el navegador del administrador ha leído de una ROM en uso: la del locke o la randomizada de un jugador. */
    async admin_datos_rom(c) {
      const d = c.datos, sha256 = String(c.sha256); if (!/^[0-9a-f]{64}$/.test(sha256)) mal('Huella no válida');
      const cfg = await conf(), A = PERFILES[cfg.perfil]?.ampliado, existe = (i: number) => !A || esEspecie(i, 5, A);   // un juego ampliado deja números sin usar
      if (d?.v !== VERSION || ![3, 4, 5].includes(d.gen) || !Array.isArray(d.pp) || !Array.isArray(d.especies) || d.especies.length < 380 || d.especies.length > (A ? A.especies[1] + 1 : 700) || d.especies.some((e: any, i: number) => i && existe(i) && !(e && Array.isArray(e.h) && Array.isArray(e.n) && Array.isArray(e.b) && Array.isArray(e.q))) || JSON.stringify(d).length > 1e6) mal('Datos de la ROM no válidos');
      const usa = cfg.rom_sha256 === sha256 || (await q(db.from('randomizados').select('jugador').eq('sha256', sha256).limit(1))).length; if (!usa) mal('Esa ROM no la usa nadie en este locke');
      await q(db.from('datos_rom').delete().eq('sha256', sha256)); await q(db.from('datos_rom').insert({ sha256, datos: d }));
      const enUso = [cfg.rom_sha256, ...(await q(db.from('randomizados').select('sha256'))).map((r: any) => r.sha256)];
      const sobran = (await q(db.from('datos_rom').select('sha256'))).map((r: any) => r.sha256).filter((s: string) => !enUso.includes(s));
      if (sobran.length) await q(db.from('datos_rom').delete().in('sha256', sobran));
      return { ok: true };
    },
  };
  /** Guarda las cartas o los premios ya comprobados de un archivo. Primero se añaden y después se quitan los anteriores: si se corta, sobra algo pero no falta nada. */
  async function importar(que: 'cartas' | 'ruleta', l: any[], sustituir: boolean) {
    const hay = await q(db.from(que).select('*').order('id'));
    if (que === 'cartas') { const ids = new Set(); for (const t of trozos([...new Set(l.map(x => x.dibujo).filter(Boolean))], 50)) for (const d of await q(db.from('dibujos').select('id').in('id', t))) ids.add(d.id); for (const x of l) if (!ids.has(x.dibujo)) x.dibujo = null; }
    const ya = new Set(sustituir ? [] : hay.map(senas)), nuevas = l.filter(x => !ya.has(senas(x)));
    if (nuevas.length) await q(db.from(que).insert(nuevas));
    if (sustituir) for (const t of trozos(hay.map((x: any) => x.id), 100)) await q(db.from(que).delete().in('id', t));
    if (que === 'cartas') await limpiarDibujos();
    return nuevas.length;
  }
  return { importar, ADMIN, JUGADOR: { cartas, dibujos, abrir_cofre, opciones_carta, usar_carta, girar, opciones_intercambio, intercambiar }, premiarMedallas, ganadosAhora, premiarEntrenadores, objetosIniciales };
}
