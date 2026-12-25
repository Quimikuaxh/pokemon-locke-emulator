// Premios: los cofres dan cartas, la ruleta da otras y el wondertrade cambia un Pokémon. Todo se escribe en la última partida guardada.
// Aquí están las reglas; locke.ts le pasa sus herramientas (base de datos, archivar partidas…) para no duplicarlas.
import { abrirPartida, bolsilloDe, maximoDe, fallaPokemon, NoSePuede } from '../../docs/js/nucleo/premios.js';
import { VERSION } from '../../docs/js/nucleo/rom.js';
import { ganadosEn, importante, nombreEntrenador, premiables } from '../../docs/js/nucleo/entrenadores.js';
import { nombreEspecie, nombreHabilidad, nombreLugar, nombreNaturaleza, nombreObjeto } from '../../docs/js/nucleo/pk.js';

/** Probabilidad de cada rareza en %, si los ajustes no dicen otra cosa. */
export const RAREZAS: Record<string, number> = { comun: 60, rara: 25, epica: 10, legendaria: 5 };
/** Las que pone un administrador: enteros que suman 100. */
export function limpiarRarezas(x: any, falla: (m: string) => never) {
  const r = Object.fromEntries(Object.keys(RAREZAS).map(k => { const v = Number(x?.[k]); if (x?.[k] === '' || x?.[k] == null || !Number.isInteger(v) || v < 0 || v > 100) falla('Cada probabilidad tiene que ser un número entero entre 0 y 100'); return [k, v]; }));
  if (Object.values(r).reduce((a, b) => a + b) !== 100) falla('Las cuatro probabilidades tienen que sumar 100');
  return r;
}
const LEGENDARIOS = new Set([144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251, ...Array.from({ length: 10 }, (_, i) => 377 + i), ...Array.from({ length: 15 }, (_, i) => 480 + i), ...Array.from({ length: 12 }, (_, i) => 638 + i)]);
export const NIVEL_PREMIO = 1;       // los Pokémon de cartas y ruleta, siempre (Jose, 25/12/2026)
export const MAX_LISTA = 24;
export const MAX_RULETA = 16;       // los que caben con su nombre en el dibujo
const FALTAN_DATOS = 'Faltan los datos de tu ROM para esto. Avisa a un administrador.';

const alAzar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
/** El que sale en la ruleta, según el peso de cada uno. */
export function girarRuleta(premios: any[], azar = alAzar) {
  let x = azar() * premios.reduce((s, p) => s + p.peso, 0);
  return premios.find(p => (x -= p.peso) < 0) || premios.at(-1);
}
/** Qué Pokémon toca en un wondertrade: cualquiera del juego menos el que se da. */
export function especieAlAzar(datos: any, salvo: number, legendarios: boolean, azar = alAzar) {
  const l = datos.especies.map((_: any, n: number) => n).filter((n: number) => n && n !== salvo && (legendarios || !LEGENDARIOS.has(n)));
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
  const n = numero(falla), objetos = (Array.isArray(l) ? l : []).map((o: any) => ({ n: n(o?.n, 1, 2000, 'Objeto'), c: n(o?.c, 1, cantidad, 'Cantidad') }));
  if (objetos.length > filas) falla(`Como mucho, ${filas} objetos distintos`);
  if (new Set(objetos.map((o: any) => o.n)).size !== objetos.length) falla('Hay un objeto repetido');
  for (const o of objetos) { if (bolsilloDe(perfil, o.n) === null) falla(`${nombreObjeto(o.n)} no se puede dar en este juego`); if (o.c > maximoDe(perfil, o.n)) falla(`De ${nombreObjeto(o.n)} caben ${maximoDe(perfil, o.n)} como mucho`); }
  return objetos;
}
/** Los premios por ganar a alguien concreto: [{ e: nombre completo, que, n, cada }]. */
export const REGALOS = ['cofres', 'tiradas', 'intercambios'];
export const MAX_POR_ENTRENADOR = 60;
export function limpiarPorEntrenador(l: any, perfil: string, falla: (m: string) => never) {
  const n = numero(falla), hay = new Set(premiables(perfil).map((x: any) => x.nombre));
  if (!Array.isArray(l) || l.length > MAX_POR_ENTRENADOR) falla(`Como mucho, ${MAX_POR_ENTRENADOR} premios por entrenador`);
  return l.map((x: any) => {
    if (!hay.has(x?.e)) falla('Elige un entrenador de este juego'); if (!REGALOS.includes(x.que)) falla('Elige qué dar');
    return { e: x.e, que: x.que, n: n(x.n, 1, 20, 'Cantidad'), cada: x.cada === true };
  });
}
/** Qué toca al pasar de haber ganado a unos (antes) a ganar también a otros (nuevos), por su número. Como mucho, una vez por entrenador en cada guardado. */
export function premiosPorEntrenador(reglas: any[], antes: number[], nuevos: number[], gen: number) {
  const ya = new Set(antes.map(n => nombreEntrenador(n, gen))), ahora = new Set(nuevos.map(n => nombreEntrenador(n, gen)));
  return reglas.filter(r => ahora.has(r.e) && (r.cada || !ya.has(r.e)));
}
const enTexto = (l: any[]) => l.map(o => nombreObjeto(o.n) + (o.c > 1 ? ' ×' + o.c : ''));

/** Deja un premio con lo justo y comprobado. datos: los de la ROM del locke. */
export function limpiarEfecto(e: any, perfil: string, datos: any, falla: (m: string) => never) {
  const n = numero(falla);
  switch (e?.tipo) {
    case 'objetos': {
      const objetos = limpiarObjetos(e.objetos, perfil, falla), dinero = n(e.dinero || 0, 0, 999999, 'Dinero');
      if (!objetos.length && !dinero) falla('Elige algún objeto o pon dinero');
      return { tipo: 'objetos', objetos, ...(dinero && { dinero }) };
    }
    case 'pokemon': {
      if (!datos) falla('Antes hay que leer los datos de la ROM del locke');
      // Uno fijo, uno al azar o el que elija el jugador de una lista
      const lista = Array.isArray(e.especies) ? [...new Set(e.especies.slice(0, MAX_LISTA + 1).map((x: any) => n(x, 1, 649, 'Pokémon')))] : null;
      if (lista && (lista.length < 2 || lista.length > MAX_LISTA)) falla(`Pon entre 2 y ${MAX_LISTA} Pokémon para elegir`);
      const m: any = { ...(lista ? { especies: lista } : e.azar === true ? { azar: true, legendarios: e.legendarios !== false } : { especie: n(e.especie, 1, 649, 'Pokémon') }) };
      if (e.naturaleza !== undefined && e.naturaleza !== null && e.naturaleza !== '') m.naturaleza = n(e.naturaleza, 0, 24, 'Naturaleza');
      if (['m', 'h'].includes(e.sexo)) m.sexo = e.sexo;
      if (e.variocolor === true) m.variocolor = true;
      if (e.perfecto === true) m.perfecto = true;
      if (e.objeto) { m.objeto = n(e.objeto, 1, 2000, 'Objeto'); if (bolsilloDe(perfil, m.objeto) === null) falla(`${nombreObjeto(m.objeto)} no se puede dar en este juego`); }
      // El sexo pedido solo se exige si es uno fijo: de varios, el que no pueda tenerlo sale con el suyo
      for (const x of lista || (m.azar ? [] : [m.especie])) { const mal = fallaPokemon(datos, { ...(lista ? {} : m), especie: x, nivel: NIVEL_PREMIO }); if (mal) falla(mal); }
      return { tipo: 'pokemon', ...m };
    }
    case 'vida': return { tipo: 'vida', cantidad: n(e.cantidad, 1, 99, 'Vidas') };
    case 'ruta': return { tipo: 'ruta' };
    case 'variocolor': if (!datos) falla('Antes hay que leer los datos de la ROM del locke'); return { tipo: 'variocolor' };
    default: return falla('Elige qué da la carta');
  }
}

/** El Pokémon de una carta para una ROM concreta: los ataques y la habilidad salen siempre de ella. */
export function paraEstaRom(e: any, datos: any) {
  const { tipo: _, perfecto, especies: _l, azar: _a, legendarios: _g, ...resto } = e, m = { ...resto, nivel: NIVEL_PREMIO };
  if (perfecto) m.ivs = [31, 31, 31, 31, 31, 31];
  if (m.sexo && fallaPokemon(datos, m)) delete m.sexo;
  return m;
}

export function crearCartas({ db, q, Fallo, suceso, uuid, entero, trozos, ultimaPartida, leerPartida, archivarPremio, gastadas }: any) {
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

  async function dar(ids: string[], que: any, n: number) {
    if (que !== 'cofres') { for (const id of ids) await sumar(id, que, n); return; }
    for (const t of trozos(ids.flatMap(jugador => Array.from({ length: n }, () => ({ jugador }))), 500)) await q(db.from('cofres').insert(t));
  }

  /** Lo ganado desde el último guardado, según el registro: la partida no marca como vencidos a todos. Si se ha reiniciado o se ha vuelto a entrar, lo de antes no vale. */
  async function ganadosAhora(id: string): Promise<number[]> {
    const ev = await q(db.from('eventos').select('tipo, datos').eq('jugador', id).in('tipo', ['combate_fin', 'reinicio', 'sesion_inicio', 'partida_guardada', 'partida_restaurada', 'partida_borrada', 'jugador_reiniciado']).order('id', { ascending: false }).limit(300));
    const fin = ev.findIndex((e: any) => e.tipo !== 'combate_fin');
    return (fin < 0 ? ev : ev.slice(0, fin)).filter((e: any) => e.datos.resultado === 'ganado').flatMap((e: any) => e.datos.numeros || []);
  }
  /** Al guardar tras ganar a alguien que da premio. Se apunta a quién se ha ganado aunque no lo dé, para no pagar después lo de antes.
      vistos: lo que da ganadosAhora, leído antes de apuntar este guardado. */
  async function premiarEntrenadores(id: string, a: any, vistos: number[]) {
    const { entrenadores_ganados: antes } = await q(db.from('jugadores').select('entrenadores_ganados').eq('id', id).single());
    const ya: number[] = antes ? antes.split(',').map(Number) : [], nuevos = [...new Set([...ganadosEn(a), ...vistos])].filter(n => importante(n, a.gen) && !ya.includes(n));
    if (!nuevos.length && antes !== null) return;
    const cambio = db.from('jugadores').update({ entrenadores_ganados: [...ya, ...nuevos].sort((x, y) => x - y).join(',') }).eq('id', id);
    if (!(await q((antes === null ? cambio.is('entrenadores_ganados', null) : cambio.eq('entrenadores_ganados', antes)).select('id'))).length) return;
    if (antes === null) return;   // ya jugaba cuando se añadieron estos premios: lo que tuviera ganado no se paga
    const tocan = premiosPorEntrenador((await conf()).premios_entrenadores, ya, nuevos, a.gen); if (!tocan.length) return;
    const suma: any = {}; for (const r of tocan) suma[r.que] = (suma[r.que] || 0) + r.n;
    for (const k in suma) await dar([id], k, suma[k]);
    await suceso(id, null, 'premios_dados', { ...suma, por: [...new Set(tocan.map(r => r.e))] });
  }

  /** Lo que tiene un jugador: cofres sin abrir, cartas sin usar, tiradas e intercambios. */
  async function cartas(j: any) {
    const [cof, car, rul, yo] = await Promise.all([q(db.from('cofres').select('id').eq('jugador', j.id).is('abierto', null).order('id')), q(db.from('cartas_jugador').select('*').eq('jugador', j.id).is('usada', null).order('id')),
      premiosRuleta(), q(db.from('jugadores').select('tiradas, intercambios').eq('id', j.id).single())]);
    return { cofres: cof.map((c: any) => c.id), cartas: car.map(publica), ruleta: rul.map((p: any) => ({ id: p.id, nombre: p.nombre, color: p.color })), tiradas: yo.tiradas, intercambios: yo.intercambios };
  }
  const premiosRuleta = () => q(db.from('ruleta').select('*').eq('activa', true).order('id').limit(MAX_RULETA));
  /** El premio pasa a su mano como una carta más: algunos piden elegir, y todos necesitan el juego cerrado. */
  async function girar(j: any) {
    await abierto(); const premios = await premiosRuleta(); if (!premios.length) throw new Fallo(409, 'La ruleta todavía no tiene premios. Avisa a un administrador.');
    if (!await sumar(j.id, 'tiradas', -1)) throw new Fallo(409, 'No te quedan tiradas.');
    const p = girarRuleta(premios);
    try { if (p.efecto.tipo !== 'nada') await q(db.from('cartas_jugador').insert({ jugador: j.id, cofre: null, carta: { nombre: p.nombre, texto: '', color: p.color, rareza: 'comun', efecto: p.efecto } })); }
    catch (e) { await sumar(j.id, 'tiradas', 1); throw e; }
    await suceso(j.id, null, 'ruleta', { premio: p.nombre });
    return { sale: p.id, nada: p.efecto.tipo === 'nada', ...(await cartas(j)) };
  }

  async function abrir_cofre(j: any, c: any) {
    const cfg = await abierto(), id = entero(c.cofre, 1, 1e15);
    const mazo = (await q(db.from('cartas').select('*').eq('activa', true).order('id'))).filter((x: any) => cfg.cofre_rarezas[x.rareza] > 0); if (!mazo.length) throw new Fallo(409, 'Todavía no hay cartas. Avisa a un administrador.');
    // Se marca antes de repartir: con dos pestañas a la vez, solo una lo encuentra sin abrir
    const [cofre] = await q(db.from('cofres').update({ abierto: new Date().toISOString() }).eq('id', id).eq('jugador', j.id).is('abierto', null).select('id'));
    if (!cofre) throw new Fallo(409, 'Ese cofre ya está abierto.');
    let filas;
    try {
      filas = await q(db.from('cartas_jugador').insert(sacarCartas(mazo, cfg.cofre_cartas, cfg.cofre_rarezas).map((x: any) => ({ jugador: j.id, cofre: id, carta: { nombre: x.nombre, texto: x.texto, color: x.color, rareza: x.rareza, efecto: x.efecto } }))).select());
    } catch (e) { await q(db.from('cofres').update({ abierto: null }).eq('id', id)); throw e; }
    await suceso(j.id, null, 'cofre_abierto', { cartas: filas.map((f: any) => f.carta.nombre) });
    return { nuevas: filas.map(publica), ...(await cartas(j)) };
  }

  /** Entre qué se puede elegir al usar una carta que lo pide. */
  async function opciones_carta(j: any, c: any) {
    const f = await q(db.from('cartas_jugador').select('*').eq('id', entero(c.carta, 1, 1e15)).eq('jugador', j.id).is('usada', null).maybeSingle());
    if (!f) throw new Fallo(404, 'Esa carta ya no está.');
    const t = f.carta.efecto.tipo;
    if (t === 'ruta') return { opciones: (await gastadas(j.id)).sort().map((r: string) => ({ valor: r, texto: r })) };
    if (f.carta.efecto.especies) return { opciones: f.carta.efecto.especies.map((n: number) => ({ valor: n, texto: nombreEspecie(n) })) };
    if (t !== 'variocolor') return { opciones: null };
    return susPokemon(j, (m: any) => !m.variocolor);
  }
  const opciones_intercambio = (j: any) => susPokemon(j, () => true);
  /** Los suyos que siguen vivos, para elegir uno. */
  async function susPokemon(j: any, vale: (m: any) => boolean) {
    const cfg = await conf(), p = await ultimaPartida(j.id); if (!p) throw new Fallo(409, 'Antes tienes que guardar la partida dentro del juego.');
    const { a } = await leerPartida(p, cfg.perfil), muertos = await susMuertos(j.id);
    return { opciones: [...a.equipo, ...a.cajas].filter((m: any) => sirve(m, muertos) && vale(m)).map((m: any) => ({ valor: m.clave, especie: m.especie, texto: nombreEspecie(m.especie) + (m.nivel ? ` Nv. ${m.nivel}` : ' (en el PC)') + (m.lugar ? `, de ${nombreLugar(m.lugar, m.gen)}` : '') })) };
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
      const r = await aplicar(j, cfg, f.carta.efecto, c.objetivo);
      await suceso(j.id, null, 'carta_usada', { nombre: f.carta.nombre, ...r });
      return { hecho: r.resumen, ...(await cartas(j)) };
    } catch (e) {
      await q(db.from('cartas_jugador').update({ usada: null }).eq('id', id));   // no se pierde la carta
      if (e instanceof NoSePuede) throw new Fallo(409, e.message);
      throw e;
    }
  }

  async function aplicar(j: any, cfg: any, e: any, objetivo: any): Promise<any> {
    if (e.tipo === 'vida') {
      const n = (await susMuertos(j.id)).size, ahora = Math.min(999, Math.max(j.vidas, n) + e.cantidad);   // con más muertes que vidas, sumar sobre el total no se notaría
      await q(db.from('jugadores').update({ vidas: ahora }).eq('id', j.id));
      return { resumen: e.cantidad === 1 ? 'Recuperas una vida.' : `Recuperas ${e.cantidad} vidas.` };
    }
    if (e.tipo === 'ruta') {
      if (typeof objetivo !== 'string' || !(await gastadas(j.id)).includes(objetivo)) mal('Elige una de las rutas donde ya has gastado la captura');
      return { resumen: `Puedes volver a capturar en ${objetivo}.`, ruta_libre: objetivo };
    }
    const previa = await ultimaPartida(j.id); if (!previa) throw new Fallo(409, 'Antes tienes que guardar la partida dentro del juego.');
    const { sav, a } = await leerPartida(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil), extra: any = {}; let resumen = '', claves: any = null;
    const datos = e.tipo === 'objetos' ? null : await datosDelJugador(j, cfg);
    if (e.tipo === 'objetos') {
      for (const o of e.objetos) p.objeto(o.n, o.c);
      if (e.dinero) p.dinero(e.dinero);
      const l = [...enTexto(e.objetos), ...(e.dinero ? [e.dinero + ' ₽'] : [])];
      resumen = `Recibes ${l.join(', ')}.`;
    } else if (e.tipo === 'pokemon') {
      const especie = e.azar ? especieAlAzar(datos, 0, e.legendarios) : e.especies ? e.especies.find((n: number) => n === Number(objetivo)) : e.especie;
      if (!especie) mal('Elige uno de los Pokémon de la carta');
      const r = p.pokemon(datos, paraEstaRom({ ...e, especie }, datos), a.lugar || 0);
      Object.assign(extra, { especie, pokemon: nombreEspecie(especie), nivel: NIVEL_PREMIO, clave: r.clave, ...(e.variocolor && { variocolor: true }) });
      resumen = `${nombreEspecie(especie)} te espera en la caja ${r.caja} del PC.`; claves = { regalo: r.clave, origen: 'premio' };
    } else {
      const m = [...a.equipo, ...a.cajas].find((x: any) => x.clave === objetivo);
      if (!m || m.variocolor || !sirve(m, await susMuertos(j.id))) mal('Elige un Pokémon de tu partida que siga vivo y no sea ya variocolor');
      const r = p.variocolor(datos, objetivo);
      Object.assign(extra, { especie: m.especie, pokemon: nombreEspecie(m.especie), clave: r.clave, antes: objetivo });
      resumen = `Tu ${nombreEspecie(m.especie)} ahora es variocolor.`; claves = { antes: objetivo, ahora: r.clave };
    }
    await archivarPremio(j, previa, p.cerrar(), cfg.perfil, claves);
    return { resumen, ...extra };
  }

  /** Los objetos con los que empieza todo el mundo. Se dan una vez por partida, al entrar con ella ya guardada: antes no hay dónde escribirlos.
      Devuelve { dados } o { esperan }, en texto, o nada. Si falla no impide jugar: se vuelve a intentar la próxima vez. */
  async function objetosIniciales(j: any, cfg: any, previa: any) {
    const l = cfg.objetos_iniciales; if (!l?.length) return null;
    if (!previa) return { esperan: enTexto(l) };
    const marcar = (si: boolean) => q(db.from('jugadores').update({ iniciales_dados: si }).eq('id', j.id).eq('iniciales_dados', !si).select('id'));
    if (!(await marcar(true)).length) return null;
    try {
      const { sav } = await leerPartida(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil); for (const o of l) p.objeto(o.n, o.c, true);
      await archivarPremio(j, previa, p.cerrar(), cfg.perfil, null);
    } catch (e) { console.error(e); await marcar(false); return null; }
    await suceso(j.id, null, 'objetos_iniciales', { objetos: enTexto(l) });
    return { dados: enTexto(l) };
  }

  const ADMIN: Record<string, (c: any) => Promise<unknown>> = {
    async admin_carta(c) {
      const cfg = await conf(), nombre = String(c.nombre || '').trim().slice(0, 40), texto = String(c.texto || '').trim().slice(0, 160);
      if (!nombre) mal('Falta el nombre'); if (!Object.hasOwn(RAREZAS, c.rareza)) mal('Rareza no válida'); if (!/^#[0-9a-f]{6}$/i.test(c.color)) mal('Color no válido');
      if (!cfg.perfil) mal('Antes hay que elegir la ROM del locke');
      const x = { nombre, texto, color: c.color, rareza: c.rareza, activa: c.activa !== false, efecto: limpiarEfecto(c.efecto, cfg.perfil, await datosDe(cfg.rom_sha256), mal) };
      if (c.id) await q(db.from('cartas').update(x).eq('id', entero(c.id, 1, 1e15))); else await q(db.from('cartas').insert(x));
      return { ok: true };
    },
    async admin_ruleta(c) {
      const cfg = await conf(), nombre = String(c.nombre || '').trim().slice(0, 24); if (!nombre) mal('Falta el nombre'); if (!/^#[0-9a-f]{6}$/i.test(c.color)) mal('Color no válido');
      if (!cfg.perfil) mal('Antes hay que elegir la ROM del locke');
      const x = { nombre, color: c.color, peso: entero(c.peso, 1, 1000), activa: c.activa !== false, efecto: c.efecto?.tipo === 'nada' ? { tipo: 'nada' } : limpiarEfecto(c.efecto, cfg.perfil, await datosDe(cfg.rom_sha256), mal) };
      if (x.activa && (await q(db.from('ruleta').select('id').eq('activa', true))).filter((p: any) => p.id !== c.id).length >= MAX_RULETA) mal(`En la ruleta caben ${MAX_RULETA} premios. Quita alguno antes.`);
      if (c.id) await q(db.from('ruleta').update(x).eq('id', entero(c.id, 1, 1e15))); else await q(db.from('ruleta').insert(x));
      return { ok: true };
    },
    async admin_borrar_ruleta(c) { await q(db.from('ruleta').delete().eq('id', entero(c.id, 1, 1e15))); return { ok: true }; },
    async admin_borrar_carta(c) { await q(db.from('cartas').delete().eq('id', entero(c.id, 1, 1e15))); return { ok: true }; },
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
      if (d?.v !== VERSION || ![4, 5].includes(d.gen) || !Array.isArray(d.pp) || !Array.isArray(d.especies) || d.especies.length < 400 || d.especies.length > 700 || d.especies.some((e: any, i: number) => i && !(e && Array.isArray(e.h) && Array.isArray(e.n) && Array.isArray(e.b) && Array.isArray(e.q))) || JSON.stringify(d).length > 1e6) mal('Datos de la ROM no válidos');
      const cfg = await conf(), usa = cfg.rom_sha256 === sha256 || (await q(db.from('randomizados').select('jugador').eq('sha256', sha256).limit(1))).length; if (!usa) mal('Esa ROM no la usa nadie en este locke');
      await q(db.from('datos_rom').delete().eq('sha256', sha256)); await q(db.from('datos_rom').insert({ sha256, datos: d }));
      const enUso = [cfg.rom_sha256, ...(await q(db.from('randomizados').select('sha256'))).map((r: any) => r.sha256)];
      const sobran = (await q(db.from('datos_rom').select('sha256'))).map((r: any) => r.sha256).filter((s: string) => !enUso.includes(s));
      if (sobran.length) await q(db.from('datos_rom').delete().in('sha256', sobran));
      return { ok: true };
    },
  };
  return { ADMIN, JUGADOR: { cartas, abrir_cofre, opciones_carta, usar_carta, girar, opciones_intercambio, intercambiar }, premiarMedallas, ganadosAhora, premiarEntrenadores, objetosIniciales };
}
