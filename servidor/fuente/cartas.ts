// Cofres y cartas: los administradores dan cofres, de ellos salen cartas y al usarlas el premio se escribe en la última partida guardada.
// Aquí están las reglas; locke.ts le pasa sus herramientas (base de datos, archivar partidas…) para no duplicarlas.
import { abrirPartida, bolsilloDe, fallaPokemon, NoSePuede } from '../../docs/js/nucleo/premios.js';
import { nombreEspecie, nombreLugar, nombreObjeto } from '../../docs/js/nucleo/pk.js';

export const PESOS: Record<string, number> = { comun: 10, rara: 5, epica: 2, legendaria: 1 };
const FALTAN_DATOS = 'Faltan los datos de tu ROM para esta carta. Avisa a un administrador.';

/** Saca n cartas al azar según su rareza. No se repite ninguna mientras haya otras; si hay menos que n, se vuelve a barajar. */
export function sacarCartas(mazo: any[], n: number, azar = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) {
  const r: any[] = []; let pila: any[] = [];
  while (mazo.length && r.length < n) {
    if (!pila.length) pila = [...mazo];
    let x = azar() * pila.reduce((s, c) => s + PESOS[c.rareza], 0), i = 0;
    for (; i < pila.length - 1; i++) { x -= PESOS[pila[i].rareza]; if (x < 0) break; }
    r.push(...pila.splice(i, 1));
  }
  return r;
}

/** Deja un premio con lo justo y comprobado. datos: los de la ROM del locke. */
export function limpiarEfecto(e: any, perfil: string, datos: any, falla: (m: string) => never) {
  const n = (v: any, min: number, max: number, que: string) => { const x = Number(v); if (v === '' || v === null || !Number.isInteger(x) || x < min || x > max) falla(`${que}: tiene que ser un número entre ${min} y ${max}`); return x; };
  switch (e?.tipo) {
    case 'objetos': {
      const objetos = (Array.isArray(e.objetos) ? e.objetos : []).slice(0, 6).map((o: any) => ({ n: n(o?.n, 1, 2000, 'Objeto'), c: n(o?.c, 1, 99, 'Cantidad') })), dinero = n(e.dinero || 0, 0, 999999, 'Dinero');
      if (!objetos.length && !dinero) falla('Elige algún objeto o pon dinero');
      if (new Set(objetos.map((o: any) => o.n)).size !== objetos.length) falla('Hay un objeto repetido');
      for (const o of objetos) if (bolsilloDe(perfil, o.n) === null) falla(`${nombreObjeto(o.n)} no se puede dar en este juego`);
      return { tipo: 'objetos', objetos, ...(dinero && { dinero }) };
    }
    case 'pokemon': {
      if (!datos) falla('Antes hay que leer los datos de la ROM del locke');
      const m: any = { especie: n(e.especie, 1, 649, 'Pokémon'), nivel: n(e.nivel, 1, 100, 'Nivel') };
      if (e.naturaleza !== undefined && e.naturaleza !== null && e.naturaleza !== '') m.naturaleza = n(e.naturaleza, 0, 24, 'Naturaleza');
      if (['m', 'h'].includes(e.sexo)) m.sexo = e.sexo;
      if (e.variocolor === true) m.variocolor = true;
      if (e.perfecto === true) m.perfecto = true;
      if (e.objeto) { m.objeto = n(e.objeto, 1, 2000, 'Objeto'); if (bolsilloDe(perfil, m.objeto) === null) falla(`${nombreObjeto(m.objeto)} no se puede dar en este juego`); }
      const mal = fallaPokemon(datos, m); if (mal) falla(mal);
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
  const { tipo: _, perfecto, ...m } = e;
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

  /** Lo que tiene un jugador: cofres sin abrir y cartas sin usar. */
  async function cartas(j: any) {
    const [cof, car] = await Promise.all([q(db.from('cofres').select('id').eq('jugador', j.id).is('abierto', null).order('id')), q(db.from('cartas_jugador').select('*').eq('jugador', j.id).is('usada', null).order('id'))]);
    return { cofres: cof.map((c: any) => c.id), cartas: car.map(publica) };
  }
  async function abrir_cofre(j: any, c: any) {
    const cfg = await abierto(), id = entero(c.cofre, 1, 1e15);
    const mazo = await q(db.from('cartas').select('*').eq('activa', true).order('id')); if (!mazo.length) throw new Fallo(409, 'Todavía no hay cartas. Avisa a un administrador.');
    // Se marca antes de repartir: con dos pestañas a la vez, solo una lo encuentra sin abrir
    const [cofre] = await q(db.from('cofres').update({ abierto: new Date().toISOString() }).eq('id', id).eq('jugador', j.id).is('abierto', null).select('id'));
    if (!cofre) throw new Fallo(409, 'Ese cofre ya está abierto.');
    let filas;
    try {
      filas = await q(db.from('cartas_jugador').insert(sacarCartas(mazo, cfg.cofre_cartas).map((x: any) => ({ jugador: j.id, cofre: id, carta: { nombre: x.nombre, texto: x.texto, color: x.color, rareza: x.rareza, efecto: x.efecto } }))).select());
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
    if (t !== 'variocolor') return { opciones: null };
    const cfg = await conf(), p = await ultimaPartida(j.id); if (!p) throw new Fallo(409, 'Antes tienes que guardar la partida dentro del juego.');
    const { a } = await leerPartida(p, cfg.perfil), muertos = await susMuertos(j.id);
    return { opciones: [...a.equipo, ...a.cajas].filter((m: any) => sirve(m, muertos)).map((m: any) => ({ valor: m.clave, especie: m.especie, texto: nombreEspecie(m.especie) + (m.nivel ? ` Nv. ${m.nivel}` : ' (en el PC)') + (m.lugar ? `, de ${nombreLugar(m.lugar, m.gen)}` : '') })) };
  }
  const susMuertos = async (id: string) => new Set((await q(db.from('muertes').select('clave').eq('jugador', id).eq('anulada', false))).map((m: any) => m.clave));
  const sirve = (m: any, muertos: Set<string>) => !m.esHuevo && !m.variocolor && !muertos.has(m.clave) && m.ps !== 0;

  async function usar_carta(j: any, c: any) {
    const cfg = await abierto(), id = entero(c.carta, 1, 1e15);
    await q(db.rpc('cerrar_caducadas'));
    // Con el juego abierto, su siguiente guardado pisaría el premio
    if ((await q(db.from('sesiones').select('id').eq('jugador', j.id).is('fin', null).limit(1))).length) throw new Fallo(409, 'Tienes el juego abierto en otra pestaña o equipo. Ciérralo para usar la carta.');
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
    const ran = await q(db.from('randomizados').select('sha256').eq('jugador', j.id).maybeSingle()), datos = e.tipo === 'objetos' ? null : await datosDe(ran ? ran.sha256 : cfg.rom_sha256);
    if (e.tipo !== 'objetos' && !datos) throw new Fallo(409, FALTAN_DATOS);
    if (e.tipo === 'objetos') {
      for (const o of e.objetos) p.objeto(o.n, o.c);
      if (e.dinero) p.dinero(e.dinero);
      const l = [...e.objetos.map((o: any) => nombreObjeto(o.n) + (o.c > 1 ? ' ×' + o.c : '')), ...(e.dinero ? [e.dinero + ' ₽'] : [])];
      resumen = `Recibes ${l.join(', ')}.`;
    } else if (e.tipo === 'pokemon') {
      const r = p.pokemon(datos, paraEstaRom(e, datos), a.lugar || 0);
      Object.assign(extra, { especie: e.especie, pokemon: nombreEspecie(e.especie), nivel: e.nivel, clave: r.clave, ...(e.variocolor && { variocolor: true }) });
      resumen = `${nombreEspecie(e.especie)} te espera en la caja ${r.caja} del PC.`; claves = { regalo: r.clave };
    } else {
      const m = [...a.equipo, ...a.cajas].find((x: any) => x.clave === objetivo);
      if (!m || !sirve(m, await susMuertos(j.id))) mal('Elige un Pokémon de tu partida que siga vivo y no sea ya variocolor');
      const r = p.variocolor(datos, objetivo);
      Object.assign(extra, { especie: m.especie, pokemon: nombreEspecie(m.especie), clave: r.clave, antes: objetivo });
      resumen = `Tu ${nombreEspecie(m.especie)} ahora es variocolor.`; claves = { antes: objetivo, ahora: r.clave };
    }
    await archivarPremio(j, previa, p.cerrar(), cfg.perfil, claves);
    return { resumen, ...extra };
  }

  /** Lo que enseña la página para OBS: los cofres según se abren, uno a uno. Se entra con una clave secreta, porque OBS no puede iniciar sesión con Google. */
  async function obs(c: any) {
    const cfg = await conf();
    if (!cfg.obs_clave || typeof c.clave !== 'string' || c.clave !== cfg.obs_clave) throw new Fallo(403, 'Esta dirección ya no vale. Copia la nueva del panel.');
    const visto = typeof c.visto === 'string' ? Date.parse(c.visto) : NaN; if (!visto) return { visto: new Date().toISOString() };   // lo abierto antes de entrar no se enseña
    const [u] = await q(db.from('cofres').select('*').gt('abierto', new Date(Math.max(visto, Date.now() - 10 * 6e4)).toISOString()).order('abierto').limit(1));
    if (!u) return { visto: new Date(visto).toISOString() };
    const [j, l] = await Promise.all([q(db.from('jugadores').select('nick').eq('id', u.jugador).single()), q(db.from('cartas_jugador').select('*').eq('cofre', u.id).order('id'))]);
    return { visto: new Date(u.abierto).toISOString(), nick: j.nick, cartas: l.map(publica) };
  }

  const ADMIN: Record<string, (c: any) => Promise<unknown>> = {
    async admin_carta(c) {
      const cfg = await conf(), nombre = String(c.nombre || '').trim().slice(0, 40), texto = String(c.texto || '').trim().slice(0, 160);
      if (!nombre) mal('Falta el nombre'); if (!PESOS[c.rareza]) mal('Rareza no válida'); if (!/^#[0-9a-f]{6}$/i.test(c.color)) mal('Color no válido');
      if (!cfg.perfil) mal('Antes hay que elegir la ROM del locke');
      const x = { nombre, texto, color: c.color, rareza: c.rareza, activa: c.activa !== false, efecto: limpiarEfecto(c.efecto, cfg.perfil, await datosDe(cfg.rom_sha256), mal) };
      if (c.id) await q(db.from('cartas').update(x).eq('id', entero(c.id, 1, 1e15))); else await q(db.from('cartas').insert(x));
      return { ok: true };
    },
    async admin_borrar_carta(c) { await q(db.from('cartas').delete().eq('id', entero(c.id, 1, 1e15))); return { ok: true }; },
    async admin_dar_cofres(c) {
      const n = entero(c.cantidad, 1, 20), ids = [...new Set((Array.isArray(c.jugadores) ? c.jugadores : []).map(uuid))]; if (!ids.length) mal('Elige a algún jugador');
      const hay = await q(db.from('jugadores').select('id').in('id', ids)); if (hay.length !== ids.length) mal('Alguno de esos jugadores ya no existe');
      for (const t of trozos(hay.flatMap((j: any) => Array(n).fill({ jugador: j.id })), 500)) await q(db.from('cofres').insert(t.map((x: any) => ({ ...x }))));
      await q(db.from('eventos').insert(hay.map((j: any) => ({ jugador: j.id, tipo: 'cofres_dados', datos: { cantidad: n } }))));
      return { ok: true };
    },
    /** Los datos que el navegador del administrador ha leído de una ROM en uso: la del locke o la randomizada de un jugador. */
    async admin_datos_rom(c) {
      const d = c.datos, sha256 = String(c.sha256); if (!/^[0-9a-f]{64}$/.test(sha256)) mal('Huella no válida');
      if (d?.v !== 1 || ![4, 5].includes(d.gen) || !Array.isArray(d.pp) || !Array.isArray(d.especies) || d.especies.length < 400 || d.especies.length > 700 || d.especies.some((e: any, i: number) => i && !(e && Array.isArray(e.h) && Array.isArray(e.n) && Array.isArray(e.q))) || JSON.stringify(d).length > 1e6) mal('Datos de la ROM no válidos');
      const cfg = await conf(), usa = cfg.rom_sha256 === sha256 || (await q(db.from('randomizados').select('jugador').eq('sha256', sha256).limit(1))).length; if (!usa) mal('Esa ROM no la usa nadie en este locke');
      await q(db.from('datos_rom').delete().eq('sha256', sha256)); await q(db.from('datos_rom').insert({ sha256, datos: d }));
      const enUso = [cfg.rom_sha256, ...(await q(db.from('randomizados').select('sha256'))).map((r: any) => r.sha256)];
      const sobran = (await q(db.from('datos_rom').select('sha256'))).map((r: any) => r.sha256).filter((s: string) => !enUso.includes(s));
      if (sobran.length) await q(db.from('datos_rom').delete().in('sha256', sobran));
      return { ok: true };
    },
    /** Dirección nueva para OBS. La anterior deja de servir. */
    async admin_obs_clave() {
      const obs_clave = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
      await q(db.from('config').update({ obs_clave }).eq('id', 1)); return { ok: true };
    }
  };
  return { ADMIN, JUGADOR: { cartas, abrir_cofre, opciones_carta, usar_carta }, obs };
}
