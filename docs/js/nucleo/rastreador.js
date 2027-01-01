// Convierte lecturas sucesivas de memoria en sucesos: inicial, salvajes, capturas, muertes, muertos que pelean, los que pasan del level cap, combates, objetos, medallas, reinicios.
import { lineaDe } from './lineas.js';
import { esBall, nombreLugar } from './pk.js';
import { importante, numeroMedalla } from './entrenadores.js';
import { noCuenta } from './muertes.js';
import { JUEGOS } from './juegos/index.js';
import { topeDe } from './tope.js';
const CONFIRMAR = 2;     // lecturas seguidas para dar algo por cierto
const SUELTO = 3;        // lecturas seguidas con señales de que el combate ha terminado para darlo por acabado
const PERDER = 4;        // lecturas sin verlo para dar el combate por terminado
const ASENTAR = 6;       // lecturas de margen: el juego puede guardar la posición al entrar en combate

const RECUPERADO = 4;    // lecturas sin rastro de que siga a 0 PS para darlo por recuperado
const VIEJA = 10;        // lecturas para creerse una partida más antigua en otro sitio de la memoria
const ESPERA = 20;       // combate de entrenador que ya no está en memoria: margen para que el juego apunte la victoria

const ficha = m => ({ clave: m.clave, especie: m.especie, nivel: m.nivel ?? m.nivelCaptura, naturaleza: m.naturaleza,
  habilidad: m.habilidad, gen: m.gen, variocolor: m.variocolor });

// En 5.ª generación el Pokémon de enfrente sigue con toda su vida en memoria aunque caiga. Lo que delata que cayó: con un entrenador,
// el dinero del premio; con un salvaje, la experiencia, que no se gana al capturar ni al huir.
const ocultaVida = g => g.gen === 5;
// Lo que delata que ha peleado entre dos lecturas de la partida: gastar PP o, si acaba de haber un combate, perder vida que no sea por veneno
const gastaPP = (a, m) => m.movs.some((v, i) => v && v === a.movs[i] && m.pps[i] < a.pps[i]);
const pierdeVida = (a, m) => m.ps < a.ps && !m.envenenado && !a.envenenado;
/** HeartGold/SoulSilver guarda al entrar en el Salón de la Fama y, tras los créditos, se reinicia solo: el reloj vuelve a la hora de ese guardado,
    pero no se pierde nada. El dinero lo distingue de reiniciar allí antes de que guarde, que sí pierde lo ganado al Campeón. */
const trasCreditos = (antes, g) => JUEGOS[g.perfil].salon && antes.pos.startsWith(JUEGOS[g.perfil].salon) && antes.liga && g.liga && g.dinero === antes.dinero;
/** En Negro/Blanco el tiempo de juego no avanza en memoria hasta guardar: un reinicio no se nota en él. Se nota en lo que nunca baja jugando. */
const retrocede = (a, g) => (a.insignias & ~g.insignias) !== 0 || (a.liga && !g.liga) || !!a.vencidos?.some((v, i) => v & ~g.vencidos[i])
  || g.equipo.some(m => a.equipo.some(x => x.clave === m.clave && x.exp > m.exp));
const estadoDe = g => JSON.stringify([g.pos, g.dinero, g.mochila, g.equipo.map(m => [m.clave, m.exp, m.ps])]);
// Cómo estaba la partida al empezar un combate: la medalla y los niveles que se ganen en él no cambian su level cap
const puntoDe = g => ({ perfil: g.perfil, insignias: g.insignias, liga: g.liga, primeraLiga: g.primeraLiga, niveles: new Map(g.equipo.map(m => [m.clave, m.nivel])) });
const experiencia = g => new Map(g.equipo.map(m => [m.clave, m.exp]));

export class Rastreador {
  constructor({ propios = [], especies = [], muertos = [], perdonados = [], reglas = null, topes = null, medallas = null, balls = false, rutas = [], segundas = [], desde = null, emitir, alLlegar = () => {} }) {
    this.propios = new Set(propios);
    this.muertos = new Set(muertos);
    this.desde = desde;              // la partida con la que se entra: { tid, sid, tiempo }
    this.reglas = reglas;            // qué muertes cuentan (muertes.js). Sin reglas, todas
    this.perdonados = new Map(perdonados.map(k => [k, 0]));   // cayeron cuando no contaba y aún no se los ha visto recuperados
    this.recientes = new Map();      // muertos en este combate: el juego aún no ha pasado a la partida cómo acabó
    this.dentro = new Map();         // muertos que llevan en el equipo, tal como estaban en la lectura anterior
    this.delatados = new Set();      // muertos de los que ya se ha avisado en este combate
    this.topes = topes;              // nivel más alto de cada líder y miembro del Alto Mando (rom.js). Sin él no se mira el level cap
    this.pelea = null;               // el último combate, hasta que empieza otro o el jugador se aleja
    this.pasados = new Set();        // los que pasan del level cap de los que ya se ha avisado en ese combate
    this.previos = new Map();        // el equipo y sus copias en la memoria, como estaban en la lectura anterior
    this.fueraDeCombate = 0;
    this.lineas = new Set(especies.map(lineaDe));   // líneas evolutivas que ya ha tenido, también de los muertos: no gastan ruta salvo que las capture
    this.medallas = medallas;
    this.gen = 4;
    this.emitir = (tipo, datos) => emitir(tipo, this.gen !== 4 ? { gen: this.gen, ...datos } : datos);   // los números de rutas y entrenadores dependen de la generación
    this.salvajes = new Map();
    this.resueltos = new Map();
    this.posibles = new Map();
    this.caidos = new Map();
    this.balls = balls;              // ya ha tenido Poké Balls alguna vez
    this.gastadas = new Set(rutas);  // rutas donde ya salió el salvaje que contaba, teniendo Poké Balls
    this.segundas = new Map(segundas.map(x => [x.ruta, x.especie]));   // rutas gastadas donde una carta deja repetir, solo con esa especie
    this.anunciadas = new Set();
    this.alLlegar = alLlegar;
    this.sitio = { ruta: null, veces: 0 };
    this.empezando = !propios.length; // todavía no hay ningún Pokémon en el servidor: falta por elegir el inicial
    this.combate = null; this.acabados = [];
    this.rivales = new Map();        // Pokémon de entrenadores ya vistos: pueden quedarse un rato en la memoria
    this.dudosos = new Map();
    this.bolsa = null;
    this.porVer = null;
    this.vencidos = null;
    this.vueltas = 0; this.vaciada = false;
    this.ultimo = null;
    this.sinPartida = 0;
    this.viejas = 0;
  }

  leer({ general, ocupada = false, vaciada = false, mons, rivales = [] }) {
    if (!general) {
      if (ocupada) return;   // la partida sigue ahí: con el juego en pausa puede quedarse así todo el rato
      if (this.ultimo && ++this.sinPartida === PERDER) this.#reinicio(null);
      return;
    }
    // Al arrancar puede verse antes la copia anterior del cartucho: lo que cambia de una a otra no acaba de pasar
    const d = this.desde; if (d && general.tid === d.tid && general.sid === d.sid && general.tiempo < d.tiempo) return;
    // Al continuar, el juego deja en memoria la copia recién leída. Si justo no se puede leer la buena, sale esa: no es un reinicio
    if (vaciada) this.vaciada = true;
    const u = this.ultimo, vieja = u && general.base !== u.base && (general.tiempo < u.tiempo || (general.tiempo === u.tiempo && general.base > u.base));
    if (vieja && ++this.viejas < VIEJA) return;
    this.viejas = 0;
    this.sinPartida = 0; this.gen = general.gen;
    if (this.ultimo && general.tiempo < this.ultimo.tiempo - 3) {
      if (trasCreditos(this.ultimo, general)) this.ultimo = null; else this.#reinicio(general);
    }
    if (this.ultimo && general.gen === 5 && general.tiempo === this.ultimo.tiempo) {
      // Al continuar se carga por partes: un momento está el equipo, pero aún no las medallas ni las victorias. Tiene que verse igual dos veces
      const atras = retrocede(this.ultimo, general);
      if ((atras || this.vaciada) && ++this.vueltas < CONFIRMAR) return;
      // Si no se pierde nada, no cuenta: tras los créditos el juego guarda y se reinicia solo
      if (atras || (this.vaciada && (this.combate || this.salvajes.size || estadoDe(general) !== estadoDe(this.ultimo)))) this.#reinicio(general);
    }
    this.vueltas = 0; this.vaciada = false;
    if (this.medallas === null) this.medallas = general.medallas;
    if (general.medallas > this.medallas) {
      const mas = this.ultimo && general.insignias & ~this.ultimo.insignias, suyas = JUEGOS[general.perfil].medallas || { primera: 0, segunda: 8 }, nuevas = Array.from({ length: general.medallasMax }, (_, i) => numeroMedalla(suyas, i)).filter(i => mas >> i & 1);
      this.emitir('medalla', { total: general.medallas, nuevas, lugar: general.lugar, gen: general.gen });
    }
    this.medallas = general.medallas;

    const equipo = new Map(general.equipo.map(m => [m.clave, m]));
    this.#inicial(general);
    this.#muertosQuePelean(equipo, mons, general);
    this.#sobreNivel(equipo, mons, general);
    this.#muertes(equipo, mons, general);
    this.#combates(equipo, mons, general, rivales);
    this.#objetos(general);
    this.#salvajes(equipo, mons, general);
    this.#rutas(general);
    for (const m of general.equipo) if (!m.esHuevo && m.lugar) { this.propios.add(m.clave); this.lineas.add(lineaDe(m.especie)); }
    this.ultimo = general;
  }

  /** Avisa una vez por sesión de cada ruta donde todavía se puede capturar. Ver un salvaje a medio confirmar lo retrasa. */
  #rutas(g) {
    const ruta = nombreLugar(g.lugar, g.gen, g.perfil), s = this.sitio;
    s.veces = ruta === s.ruta ? s.veces + 1 : 1; s.ruta = ruta;
    if (!ruta || !this.balls || !g.hayPokemon || s.veces < CONFIRMAR || this.posibles.size || this.gastadas.has(ruta) || this.anunciadas.has(ruta)) return;
    this.anunciadas.add(ruta);
    this.alLlegar(ruta);
  }

  #inicial(g) {
    const [m] = g.equipo;
    if (!this.empezando || this.propios.size || g.equipo.length !== 1 || m.esHuevo) return;
    this.propios.add(m.clave);
    this.emitir('inicial', { ...ficha(m), lugar: g.lugar });
  }

  /** Combates contra entrenadores: sus Pokémon llevan datos de combate y un n.º de entrenador que no es el del jugador.
      quienes: contra quién se está luchando, en los juegos donde se puede leer. En los demás solo se sabe al ganar. */
  #combates(equipo, mons, g, quienes) {
    const enfrente = new Map();
    for (const m of mons) {
      if (m.ps === null || m.lugar || m.esHuevo || m.tid === g.tid || equipo.has(m.clave) || this.propios.has(m.clave)) continue;
      if (g.gen === 4 && !m.id) continue;   // el de muestra con el que se dibuja la ficha de la Pokédex al capturar una especie nueva
      const a = enfrente.get(m.clave); if (!a || m.ps < a.ps) enfrente.set(m.clave, m);
    }
    let nuevos = [], faltan = false;
    for (const [k, m] of enfrente) {
      if (this.rivales.has(k)) continue;
      const n = (this.dudosos.get(k) || 0) + 1; this.dudosos.set(k, n);
      if (n >= CONFIRMAR && m.ps > 0) nuevos.push(m); else if (n < CONFIRMAR) faltan = true;
    }
    if (faltan) nuevos = [];   // el juego va creando el equipo rival poco a poco: se espera a tenerlo entero
    for (const k of this.dudosos.keys()) if (!enfrente.has(k)) this.dudosos.delete(k);

    // Un entrenador recién vencido queda apuntado en la partida: así se sabe quién era
    const ganados = this.#recienVencidos(g);
    let c = this.combate;
    // Mismos entrenadores: es el mismo combate, con más Pokémon a la vista
    if (c && nuevos.length && quienes.length && String(quienes) === String(c.quienes)) {
      for (const m of nuevos) { c.claves.add(m.clave); c.vivos.add(m.clave); this.rivales.set(m.clave, true); this.dudosos.delete(m.clave); }
      nuevos = [];
    }
    if (c) {
      if (!c.quienes.length) c.quienes = quienes;
      const cero = k => enfrente.get(k)?.ps === 0;
      for (const k of c.vivos) if (cero(k)) c.vivos.delete(k);
      const caidos = new Set(mons.filter(m => m.ps === 0).map(m => m.clave));
      if (g.equipo.every(m => m.esHuevo || caidos.has(m.clave))) c.perdido = true;
      if (++c.edad <= ASENTAR) c.pos = g.pos;
      c.ausente = [...c.claves].some(k => enfrente.has(k)) ? 0 : c.ausente + 1;
      // Con el resultado claro no se espera a que se mueva: puede guardar y cerrar sin dar un paso. Dos señales de que ha acabado: el juego suelta el
      // bloque de donde salen los entrenadores, o paga el premio. Se miran las dos porque una sola no basta siempre: contra Mento el bloque suelto sigue entero en la memoria
      const cerrado = g.dinero > c.dinero || (c.quienes.length && !quienes.length);
      c.suelto = cerrado ? c.suelto + 1 : 0;
      const resuelto = c.suelto >= SUELTO && (c.perdido || !c.vivos.size || (ocultaVida(g) && g.dinero > c.dinero));
      // Al ganar a un líder de Negro/Blanco el juego da por vencidos a los demás de su gimnasio: el combate ha acabado, pero no era contra ellos
      const suyos = c.quienes.length ? ganados.filter(n => c.quienes.includes(n)) : ganados;
      // En 3.ª generación, el primer rival de Rojo Fuego/Verde Hoja queda vencido aunque gane él
      if (suyos.length) this.#acabar(g.gen === 3 && c.perdido ? 'perdido' : 'ganado', suyos);
      else if (ganados.length) this.#acabar(this.#saldo(c, g));
      else if (g.pos !== c.pos || nuevos.length || c.ausente >= ESPERA || resuelto) this.#acabar(this.#saldo(c, g));
    } else {
      // Sin combate a la vista solo se cuentan los importantes: el juego también da por vencidos a grupos enteros por la historia
      for (const n of ganados.filter(n => importante(n, g.perfil) && !this.acabados.includes(n))) this.emitir('combate_fin', { resultado: 'ganado', entrenadores: [n], lugar: g.lugar });
    }
    if (!nuevos.length) return;
    for (const m of nuevos) { this.rivales.set(m.clave, true); this.dudosos.delete(m.clave); }
    while (this.rivales.size > 200) this.rivales.delete(this.rivales.keys().next().value);
    const claves = new Set(nuevos.map(m => m.clave));
    this.combate = { claves, vivos: new Set(claves), lugar: g.lugar, pos: g.pos, edad: 0, ausente: 0, suelto: 0, perdido: false, quienes, dinero: g.dinero, tiempo: g.tiempo, punto: puntoDe(g) };
    this.emitir('combate', { ...(quienes.length && { entrenadores: quienes }), rivales: nuevos.slice(0, 12).map(m => ({ especie: m.especie, nivel: m.nivel })), lugar: g.lugar, gen: g.gen });
  }
  #saldo(c, g) { return c.perdido ? 'perdido' : c.vivos.size && !(ocultaVida(g) && g.dinero > c.dinero) ? 'terminado' : 'ganado'; }
  #acabar(resultado, entrenadores = []) {
    const c = this.combate; if (!c) return;
    this.combate = null;
    const quienes = (entrenadores.length ? entrenadores : c.quienes).slice(0, 2);
    this.acabados = resultado === 'ganado' ? quienes : [];   // si el juego los da por vencidos después, no se repite
    this.emitir('combate_fin', { resultado, entrenadores: quienes, lugar: c.lugar });
  }
  #recienVencidos(g) {
    const antes = this.vencidos, ahora = g.vencidos; this.vencidos = ahora || null;
    const r = [];
    if (antes && ahora) for (let i = 0; i < ahora.length; i++) for (let n = ahora[i] & ~antes[i], b = 0; n; n >>= 1, b++) if (n & 1) r.push(i * 8 + b);
    return r.sort((a, b) => importante(b, g.perfil) - importante(a, g.perfil));
  }

  /** Objetos que entran en la mochila. Cuenta también lo que llevan los del equipo, para no confundir quitarles un objeto con encontrarlo. */
  #objetos(g) {
    if (!g.mochila) { this.bolsa = null; return; }
    const foto = { mochila: g.mochila, dinero: g.dinero, llevan: new Map(g.equipo.map(m => [m.clave, m.objeto])) };
    foto.texto = JSON.stringify([foto.mochila, [...foto.llevan]]);
    // Tiene que repetirse en dos lecturas: así no se pilla la mochila a medio cambiar
    const espera = this.porVer; this.porVer = foto;
    if (espera?.texto !== foto.texto) return;
    const n = Object.keys(foto.mochila).reduce((t, o) => t + (esBall(+o) ? foto.mochila[o] : 0), 0);
    if (n && !this.balls) { this.balls = true; this.emitir('poke_balls', { cantidad: n, lugar: g.lugar }); }
    const antes = this.bolsa; this.bolsa = foto;
    if (!antes || antes.texto === foto.texto) return;
    const mas = new Map(), sumar = (o, k) => { if (o) mas.set(+o, (mas.get(+o) || 0) + k); };
    for (const o in foto.mochila) sumar(o, foto.mochila[o]);
    for (const o in antes.mochila) sumar(o, -antes.mochila[o]);
    for (const [k, o] of foto.llevan) if (antes.llevan.has(k)) { sumar(o, 1); sumar(antes.llevan.get(k), -1); }
    for (const [objeto, cantidad] of mas) if (cantidad > 0) this.emitir('objeto', { objeto, cantidad, comprado: foto.dinero < antes.dinero, lugar: g.lugar });
  }

  #muertes(equipo, mons, g) {
    const cero = new Map();
    for (const m of mons) if (m.ps === 0 && equipo.has(m.clave) && !m.esHuevo) cero.set(m.clave, m);
    for (const k of this.caidos.keys()) if (!cero.has(k)) this.caidos.delete(k);
    // Quien cayó sin que contara puede volver a caer, pero solo tras recuperarse: si sigue a 0 al ganar la medalla, es la misma caída.
    // En la memoria quedan copias viejas a 0 un buen rato, así que se espera a que no haya ninguna
    for (const [k, n] of this.perdonados) if (cero.has(k) || !(equipo.get(k)?.ps > 0)) this.perdonados.set(k, 0); else if (n + 1 >= RECUPERADO) this.perdonados.delete(k); else this.perdonados.set(k, n + 1);
    for (const [k, m] of cero) {
      if (this.muertos.has(k) || this.perdonados.has(k)) continue;
      const n = (this.caidos.get(k) || 0) + 1;
      this.caidos.set(k, n);
      if (n < CONFIRMAR) continue;
      const motivo = noCuenta(g, this.reglas);
      if (motivo) this.perdonados.set(k, 0); else { this.muertos.add(k); this.recientes.set(k, g.pos); }
      this.emitir('muerte', { ...ficha(m), lugar: g.lugar, medallas: g.medallas, liga: !!g.liga, ...(motivo && { no_cuenta: motivo }) });
    }
  }

  /** Avisa si pelea un Pokémon cuya muerte contó y que el jugador ha revivido. Ir en el equipo no es pelear: lo delata gastar PP, perder vida
      en un combate o volver a caer. El juego pasa los PP y la vida a la partida al acabar el combate, así que lo normal es enterarse entonces. */
  #muertosQuePelean(equipo, mons, g) {
    const luchando = !!this.combate || this.salvajes.size > 0;
    this.fueraDeCombate = luchando ? 0 : this.fueraDeCombate + 1;
    const reciente = this.fueraDeCombate < PERDER;
    if (!reciente) this.delatados.clear();
    const antes = this.dentro; this.dentro = new Map();
    for (const [k, m] of equipo) {
      if (!this.muertos.has(k) || m.esHuevo) continue;
      const copias = new Map(mons.filter(x => x.clave === k && x.ps !== null).map(x => [x.dir, x.ps]));
      this.dentro.set(k, { m, copias });
      // Lo que gastó en el combate en que murió no cuenta: hasta que la partida lo recoge, o hasta moverse de allí, no se compara
      if (this.recientes.has(k)) { if (m.ps === 0 || (!reciente && g.pos !== this.recientes.get(k))) this.recientes.delete(k); continue; }
      const a = antes.get(k);
      if (!a || !(a.m.ps > 0) || this.delatados.has(k) || noCuenta(g, this.reglas)) continue;
      const mueve = gastaPP(a.m, m), sufre = reciente && pierdeVida(a.m, m);
      const cae = reciente && [...copias].some(([dir, ps]) => ps === 0 && a.copias.get(dir) > 0);
      if (!mueve && !sufre && !cae) continue;
      this.delatados.add(k);
      this.emitir('muerto_pelea', { ...ficha(m), lugar: g.lugar, medallas: g.medallas, liga: !!g.liga });
    }
  }

  /** El level cap de ahora, para enseñarlo: { nivel, de }, o null si no hay. Durante un combate, el que manda en él. Sin partida en marcha no se sabe: undefined. */
  get tope() { const c = this.#enCurso(); return this.ultimo ? topeDe(this.topes, c?.punto || this.ultimo, c?.quienes) : undefined; }
  #enCurso() { return this.combate || [...this.salvajes.values()].at(-1); }

  /** Avisa si combate un Pokémon que ya empezó por encima del level cap: los niveles que suba en ese combate no cuentan. Se nota al momento si sus
      copias del combate pierden PP o vida por debajo de lo que dice la partida, y si no, al acabar, cuando la partida lo recoge. */
  #sobreNivel(equipo, mons, g) {
    if (!this.topes) return;
    const ahora = this.#enCurso(), reciente = this.fueraDeCombate < PERDER;
    if (ahora && ahora !== this.pelea) { this.pelea = ahora; this.pasados.clear(); }
    else if (!ahora && !reciente && this.pelea?.pos !== g.pos) { this.pelea = null; this.pasados.clear(); }
    const antes = this.previos; this.previos = new Map();
    for (const [k, m] of equipo) {
      if (m.esHuevo) continue;
      const copias = new Map(mons.filter(x => x.clave === k && x.ps !== null).map(x => [x.dir, x]));
      this.previos.set(k, { m, copias });
      const a = antes.get(k); if (!a || this.pasados.has(k)) continue;
      // Una copia vieja puede ponerse al día y bajar sin que haya peleado: por eso tiene que quedar también por debajo de la partida
      const enDirecto = ahora && [...copias].some(([dir, c]) => { const v = a.copias.get(dir); return v && ((c.ps < v.ps && c.ps < m.ps) || (gastaPP(v, c) && gastaPP(m, c))); });
      if (!enDirecto && !gastaPP(a.m, m) && !(reciente && pierdeVida(a.m, m))) continue;
      const punto = this.pelea?.punto || puntoDe(this.ultimo), tope = topeDe(this.topes, punto, this.pelea?.quienes);
      const nivel = Math.min(a.m.nivel, punto.niveles.get(k) ?? 100);
      if (!tope || nivel <= tope.nivel) continue;
      this.pasados.add(k);
      this.emitir('sobrenivel', { ...ficha(m), nivel, tope: tope.nivel, de: tope.de, lugar: g.lugar });
    }
  }

  #salvajes(equipo, mons, g) {
    const vistos = new Map(), atrapados = new Map();
    for (const m of mons) {
      if (m.lugar && !m.esHuevo) { atrapados.set(m.clave, m); continue; }
      // Salvaje: datos de combate, sin lugar de encuentro y con el n.º del jugador (los de entrenadores llevan otro)
      if (m.ps === null || m.esHuevo || m.deHuevo || m.tid !== g.tid || equipo.has(m.clave) || this.propios.has(m.clave)) continue;
      const a = vistos.get(m.clave);
      if (!a || m.ps < a.ps) vistos.set(m.clave, m);
    }
    const capturar = (k, s) => {
      this.propios.add(k); this.lineas.add(lineaDe(s.m.especie));
      // Un repetido no gasta la ruta al salir, pero sí al capturarlo. Fuera de eso y de los variocolores, no contaba
      const ruta = nombreLugar(s.lugar, g.gen, g.perfil), primero = !s.primero && s.repetido && !this.gastadas.has(ruta);
      if (primero) { this.gastadas.add(ruta); this.segundas.delete(ruta); }
      const fuera = s.cuenta && !s.primero && !primero && !s.m.variocolor;
      this.emitir('captura', { ...ficha(atrapados.get(k)), nivel: s.m.nivel, lugar: s.lugar, ...(primero && { primero }), ...(fuera && { fuera }) });
    };

    let nuevo = false;
    for (const [k, m] of vistos) {
      if (this.salvajes.has(k) || this.resueltos.has(k)) continue;
      const n = (this.posibles.get(k) || 0) + 1;
      this.posibles.set(k, n);
      if (n < CONFIRMAR || m.ps === 0) continue;
      this.posibles.delete(k);
      const ruta = nombreLugar(g.lugar, g.gen, g.perfil), cuenta = this.balls && !!ruta, libre = cuenta && !this.gastadas.has(ruta);
      const segunda = cuenta && !libre && this.segundas.get(ruta) === m.especie, repetido = libre && this.lineas.has(lineaDe(m.especie)), primero = segunda || (libre && !repetido);
      this.salvajes.set(k, { m, cuenta, repetido, primero, lugar: g.lugar, pos: g.pos, ausente: 0, cero: 0, edad: 0, nuevo: true, tiempo: g.tiempo, exp: experiencia(g), punto: puntoDe(g) });
      nuevo = true;
      if (primero) { this.gastadas.add(ruta); this.segundas.delete(ruta); }
      this.emitir('salvaje', { ...ficha(m), lugar: g.lugar, ...(primero && { primero }), ...(segunda && { segunda }), ...(repetido && { repetido }) });
    }
    for (const k of this.posibles.keys()) if (!vistos.has(k)) this.posibles.delete(k);

    for (const [k, s] of this.salvajes) {
      const v = vistos.get(k);
      if (atrapados.has(k) || equipo.get(k)?.lugar) {
        if (!atrapados.has(k)) atrapados.set(k, equipo.get(k));
        capturar(k, s); this.salvajes.delete(k); continue;
      }
      if (++s.edad <= ASENTAR) s.pos = g.pos;
      s.ausente = v ? 0 : s.ausente + 1;
      s.cero = v && v.ps === 0 ? s.cero + 1 : s.cero;
      let final = null;
      if (s.cero >= CONFIRMAR) final = 'debilitado';
      // Se ha movido, ha empezado otro combate o ya no está en memoria: el combate acabó sin captura
      else if (s.ausente >= PERDER || g.pos !== s.pos || (nuevo && !s.nuevo)) final = this.#final(s, g);
      s.nuevo = false;
      if (final) this.#cerrar(k, s, final);
    }
    // Una captura que se confirma tarde (pantalla del mote, por ejemplo) corrige lo anterior
    for (const [k, s] of this.resueltos) if (atrapados.has(k) && !this.propios.has(k)) { capturar(k, s); this.resueltos.delete(k); }
  }

  #final(s, g) { return ocultaVida(g) && g.equipo.some(m => m.exp > s.exp.get(m.clave)) ? 'debilitado' : 'escapado'; }
  #cerrar(k, s, resultado) {
    this.salvajes.delete(k);
    this.resueltos.set(k, s);
    if (this.resueltos.size > 40) this.resueltos.delete(this.resueltos.keys().next().value);
    this.emitir('no_capturado', { ...ficha(s.m), lugar: s.lugar, resultado });
  }

  #reinicio(g) {
    this.emitir('reinicio', { tiempo_antes: this.ultimo.tiempo, tiempo_ahora: g ? g.tiempo : null });
    for (const [k, s] of this.salvajes) this.#cerrar(k, s, 'reinicio');
    this.#acabar('reinicio');
    this.recientes.clear(); this.dentro.clear(); this.delatados.clear();
    this.pelea = null; this.pasados.clear(); this.previos.clear();
    this.posibles.clear(); this.caidos.clear(); this.dudosos.clear();
    this.bolsa = this.porVer = this.vencidos = null; this.acabados = [];
    if (this.empezando && this.propios.size <= 1) { this.propios.clear(); this.lineas.clear(); }   // puede elegir otro inicial
    this.medallas = g ? g.medallas : null;
    this.ultimo = null;
  }

  /** Ha guardado con ese tiempo de juego. En combate no se puede: los que empezaron antes ya habían acabado, aunque no se haya movido y sigan en la memoria. */
  guardado(tiempo) {
    const g = this.ultimo; if (!g) return;
    for (const [k, s] of this.salvajes) if (s.tiempo < tiempo) this.#cerrar(k, s, this.#final(s, g));
    if (this.combate?.tiempo < tiempo) this.#acabar(this.#saldo(this.combate, g));
  }

  /** Al cerrar el juego: lo que siga abierto queda sin capturar. */
  terminar() { this.#acabar('cierre'); for (const [k, s] of this.salvajes) this.#cerrar(k, s, 'cierre'); }
}
