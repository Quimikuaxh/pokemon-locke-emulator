// Convierte lecturas sucesivas de memoria en sucesos: salvajes, capturas, muertes, medallas, reinicios.
const CONFIRMAR = 2;     // lecturas seguidas para dar algo por cierto
const PERDER = 4;        // lecturas sin verlo para dar el combate por terminado
const ASENTAR = 6;       // lecturas de margen: el juego puede guardar la posición al entrar en combate

const ficha = m => ({ clave: m.clave, especie: m.especie, nivel: m.nivel ?? m.nivelCaptura, naturaleza: m.naturaleza,
  habilidad: m.habilidad, gen: m.gen, variocolor: m.variocolor });

export class Rastreador {
  constructor({ propios = [], muertos = [], medallas = null, emitir }) {
    this.propios = new Set(propios);
    this.muertos = new Set(muertos);
    this.medallas = medallas;
    this.emitir = emitir;
    this.salvajes = new Map();
    this.resueltos = new Map();
    this.posibles = new Map();
    this.caidos = new Map();
    this.ultimo = null;
    this.sinPartida = 0;
  }

  leer({ general, mons }) {
    if (!general) {
      if (this.ultimo && ++this.sinPartida === PERDER) this.#reinicio(null);
      return;
    }
    this.sinPartida = 0;
    if (this.ultimo && general.tiempo < this.ultimo.tiempo - 3) this.#reinicio(general);
    if (this.medallas === null) this.medallas = general.medallas;
    if (general.medallas > this.medallas) {
      this.emitir('medalla', { total: general.medallas, lugar: general.lugar, gen: general.gen });
    }
    this.medallas = general.medallas;

    const equipo = new Map(general.equipo.map(m => [m.clave, m]));
    this.#muertes(equipo, mons, general);
    this.#salvajes(equipo, mons, general);
    for (const m of general.equipo) if (!m.esHuevo && m.lugar) this.propios.add(m.clave);
    this.ultimo = general;
  }

  #muertes(equipo, mons, g) {
    const cero = new Map();
    for (const m of mons) if (m.ps === 0 && equipo.has(m.clave) && !m.esHuevo) cero.set(m.clave, m);
    for (const k of this.caidos.keys()) if (!cero.has(k)) this.caidos.delete(k);
    for (const [k, m] of cero) {
      if (this.muertos.has(k)) continue;
      const n = (this.caidos.get(k) || 0) + 1;
      this.caidos.set(k, n);
      if (n < CONFIRMAR) continue;
      this.muertos.add(k);
      this.emitir('muerte', { ...ficha(m), lugar: g.lugar });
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
      this.propios.add(k);
      this.emitir('captura', { ...ficha(atrapados.get(k)), nivel: s.m.nivel, lugar: s.lugar });
    };

    let nuevo = false;
    for (const [k, m] of vistos) {
      if (this.salvajes.has(k) || this.resueltos.has(k)) continue;
      const n = (this.posibles.get(k) || 0) + 1;
      this.posibles.set(k, n);
      if (n < CONFIRMAR || m.ps === 0) continue;
      this.posibles.delete(k);
      this.salvajes.set(k, { m, lugar: g.lugar, pos: g.pos, ausente: 0, cero: 0, edad: 0, nuevo: true });
      nuevo = true;
      this.emitir('salvaje', { ...ficha(m), lugar: g.lugar });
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
      else if (s.ausente >= PERDER || g.pos !== s.pos || (nuevo && !s.nuevo)) final = 'escapado';
      s.nuevo = false;
      if (final) this.#cerrar(k, s, final);
    }
    // Una captura que se confirma tarde (pantalla del mote, por ejemplo) corrige lo anterior
    for (const [k, s] of this.resueltos) if (atrapados.has(k) && !this.propios.has(k)) { capturar(k, s); this.resueltos.delete(k); }
  }

  #cerrar(k, s, resultado) {
    this.salvajes.delete(k);
    this.resueltos.set(k, s);
    if (this.resueltos.size > 40) this.resueltos.delete(this.resueltos.keys().next().value);
    this.emitir('no_capturado', { ...ficha(s.m), lugar: s.lugar, resultado });
  }

  #reinicio(g) {
    this.emitir('reinicio', { tiempo_antes: this.ultimo.tiempo, tiempo_ahora: g ? g.tiempo : null });
    for (const [k, s] of this.salvajes) this.#cerrar(k, s, 'reinicio');
    this.posibles.clear(); this.caidos.clear();
    this.medallas = g ? g.medallas : null;
    this.ultimo = null;
  }

  /** Al cerrar el juego: lo que siga abierto queda sin capturar. */
  terminar() { for (const [k, s] of this.salvajes) this.#cerrar(k, s, 'cierre'); }
}
