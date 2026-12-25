// Escribe premios en una partida guardada: objetos, dinero, un Pokémon en una caja o convertir uno en variocolor.
// Solo lo usa el servidor, con el juego cerrado. Trabaja sobre una copia y recalcula las sumas de control; quien llama vuelve a analizar el resultado.
import { PERFILES, crc16, ubicar, tamEquipo, sumas5 } from './partida.js';
import { cifrarPokemon, descifrar, mezclarDetras, hex8, TAM_CAJA } from './pk.js';
import { BOLSILLOS4, BOLSILLOS5 } from './datos-premios.js';

const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
const p16 = (b, o, v) => { b[o] = v; b[o + 1] = v >> 8; };
const p32 = (b, o, v) => { p16(b, o, v & 0xFFFF); p16(b, o + 2, v >>> 16); };

// Huecos de cada bolsillo dentro de la mochila: [primero, cuántos]. Los de objetos clave y cartas no se tocan
const HUECOS = {
  hgss: { bolsillos: BOLSILLOS4, 0: [0, 165], 3: [215, 101], 1: [328, 40], 4: [368, 64], 2: [432, 24], 6: [456, 30] },
  bw: { bolsillos: BOLSILLOS5, 0: [0, 310], 2: [393, 109], 1: [502, 48], 3: [550, 64] }
};
const MT = { hgss: 3, bw: 2 }, MO = { hgss: [420, 427], bw: [420, 425] };
export const MAX_DINERO = 999999;
/** El fallo que se le puede enseñar al jugador: no hay sitio, no existe… */
export class NoSePuede extends Error {}

/** En qué bolsillo va un objeto, o null si no se puede dar (objetos clave, cartas, MO). */
export function bolsilloDe(perfil, objeto) {
  const H = HUECOS[perfil]; if (!H || (objeto >= MO[perfil][0] && objeto <= MO[perfil][1])) return null;
  const p = Object.keys(H.bolsillos).find(k => H.bolsillos[k].some(([a, z]) => objeto >= a && objeto <= z));
  return p !== undefined && H[p] ? +p : null;
}
export const maximoDe = (perfil, objeto) => (bolsilloDe(perfil, objeto) === MT[perfil] ? (perfil === 'bw' ? 1 : 99) : 999);

/** Experiencia con la que se llega a un nivel, según el tipo de crecimiento del juego. */
export function experiencia(crece, n) {
  if (n <= 1) return 0;
  const c = n ** 3, f = Math.floor;
  switch (crece) {
    case 1: return f(n <= 50 ? c * (100 - n) / 50 : n <= 68 ? c * (150 - n) / 100 : n <= 98 ? c * f((1911 - 10 * n) / 3) / 500 : c * (160 - n) / 100);
    case 2: return f(n <= 15 ? c * (f((n + 1) / 3) + 24) / 50 : n <= 36 ? c * (n + 14) / 50 : c * (f(n / 2) + 32) / 50);
    case 3: return f(6 * c / 5) - 15 * n * n + 100 * n - 140;
    case 4: return f(4 * c / 5);
    case 5: return f(5 * c / 4);
    default: return c;
  }
}

export function nivelDe(crece, exp) { let n = 1; while (n < 100 && experiencia(crece, n + 1) <= exp) n++; return n; }

/** PS, ataque, defensa, velocidad, at. esp. y def. esp. ivs: los 30 bits, en ese mismo orden. evs: igual, uno por característica. */
export function caracteristicas(base, ivs, nivel, nat, evs = []) {
  const sube = nat / 5 | 0, baja = nat % 5;
  return base.map((b, i) => {
    const x = Math.floor((2 * b + (ivs >>> i * 5 & 31) + Math.floor((evs[i] || 0) / 4)) * nivel / 100);
    if (!i) return b === 1 ? 1 : x + nivel + 10;   // Shedinja
    return Math.floor((x + 5) * (sube === baja ? 10 : i - 1 === sube ? 11 : i - 1 === baja ? 9 : 10) / 10);
  });
}

/** Los cuatro primeros ataques que aprende por nivel en esa ROM. Un Pokémon de premio lleva siempre estos, y su primera habilidad (decidido por Jose). */
export function primerosAtaques(datos, especie) {
  const n = datos.especies[especie].n;
  return [...new Set(n.filter((_, i) => i % 2))].slice(0, 4);
}
/** Cuál de las dos habilidades de su especie (0 o 1) no es la que tiene, o null si solo hay una. */
export function otraHabilidad(datos, especie, tiene) {
  const [a, z] = datos.especies[especie]?.h || []; return !a || !z || a === z ? null : a === tiene ? 1 : 0;
}
export const primeraHabilidad = (datos, especie) => datos.especies[especie].h.find(Boolean) || 0;

/** Lo que tiene que cumplir un Pokémon de premio para esa ROM. Devuelve el motivo por el que no vale, o null. */
export function fallaPokemon(datos, m) {
  const e = datos.especies[m.especie];
  if (!e) return 'Ese Pokémon no existe en este juego.';
  if (!(Number.isInteger(m.nivel) && m.nivel >= 1 && m.nivel <= 100)) return 'El nivel va de 1 a 100.';
  if (m.sexo && m.sexo !== sexoDe(e.s, m.sexo === 'h' ? 0 : 255)) return 'Ese Pokémon no puede ser de ese sexo.';
  return null;
}
/** Sexo según el número de personalidad: 'm', 'h' o null si no tiene. */
const sexoDe = (razon, pid) => (razon === 255 ? null : razon === 254 ? 'h' : razon === 0 ? 'm' : (pid & 0xFF) < razon ? 'h' : 'm');
const esVario = (pid, id) => ((pid >>> 16 ^ pid & 0xFFFF ^ id >>> 16 ^ id & 0xFFFF) & 0xFFFF) < 8;

/** Busca un número de personalidad que cumpla lo pedido y sea o no variocolor para ese entrenador. */
function buscarPid(id, vario, vale, azar) {
  for (let i = 0; i < 2e6; i++) {
    const bajo = azar() & 0xFFFF, alto = vario ? (bajo ^ id >>> 16 ^ id & 0xFFFF ^ azar() & 7) & 0xFFFF : azar() & 0xFFFF, pid = (alto << 16 | bajo) >>> 0;
    if (pid && esVario(pid, id) === vario && vale(pid)) return pid;
  }
  throw new Error('No se ha encontrado un número de personalidad');
}
const alAzar = () => crypto.getRandomValues(new Uint32Array(1))[0];

/** Abre una partida para escribir en ella. No cambia la original. */
export function abrirPartida(original, perfil, azar = alAzar) {
  const P = PERFILES[perfil], H = HUECOS[perfil];
  if (!H) throw new NoSePuede('En este juego todavía no se pueden dar premios.');
  const donde = ubicar(original, perfil); if (donde.motivo) throw new NoSePuede('La partida guardada no se puede leer.');
  const b = original.slice(), { base, cajas } = donde, g5 = P.gen === 5, t = base + P.ent;
  const oDinero = g5 ? base + P.dinero : t + 0x14, mochila = base + P.mochila[0], tamCaja = g5 ? 0x1000 : P.cajaTam;
  const id = u32(b, t + (g5 ? 0x14 : 0x10)), hueco = i => cajas + (i / 30 | 0) * tamCaja + (i % 30) * TAM_CAJA, nHuecos = (P.nCajas || 24) * 30;
  const equipo = i => base + P.equipo + i * tamEquipo(P.gen);

  function sumas() {
    if (!g5) {
      for (const [o, tam] of [[base, P.general], [base + P.alm, P.almTam]]) p16(b, o + tam - 2, crc16(b, o, o + tam - P.pie));
      return;
    }
    // Cada bloque lleva su suma detrás y repetida en la tabla de sumas, que tiene la suya
    const pon = (i, o, n) => { const c = crc16(b, base + o, base + o + n); p16(b, base + o + n + 2, c); p16(b, base + P.sumas + i * 2, c); };
    for (let c = 0; c < 24; c++) pon(1 + c, P.cajasDe + c * 0x1000, 0xFF0);
    pon(25, 0x18400, 0x9C0); pon(26, 0x18E00, 0x534); pon(52, 0x21200, 0xEC);
    p16(b, base + P.sumas + P.sumasTam + 0xE, crc16(b, base + P.sumas, base + P.sumas + P.sumasTam));
  }

  /** Lleva a la otra copia de la partida las cajas cambiadas. Al guardar, HeartGold/SoulSilver escribe en la otra copia solo las cajas que
      ha tocado él, pero suma todas: con la nuestra vieja allí, la partida quedaba corrupta en el primer guardado después del premio. */
  function repetirCajas() {
    if (!g5 && perfil !== 'hgss') return;
    const salto = g5 ? (base ? -P.ranura : P.ranura) : base ? -0x40000 : 0x40000, finAlm = cajas + salto + P.almTam;
    const sana = g5 ? sumas5(original, base + salto, P) : crc16(original, finAlm - P.almTam, finAlm - P.pie) === u16(original, finAlm - 2);
    let hubo = false;
    for (let c = 0; c < nHuecos / 30; c++) {
      const o = cajas + c * tamCaja, fin = o + 30 * TAM_CAJA; let k = o; while (k < fin && b[k] === original[k]) k++;
      if (k === fin) continue;
      hubo = true; b.copyWithin(o + salto, o, o + tamCaja);
      if (g5 && sana) p16(b, base + salto + P.sumas + (1 + c) * 2, u16(b, base + P.sumas + (1 + c) * 2));
    }
    if (!hubo || !sana) return;   // sin una segunda copia buena no hay suma que rehacer
    if (g5) { const s = base + salto + P.sumas; p16(b, s + P.sumasTam + 0xE, crc16(b, s, s + P.sumasTam)); }
    else p16(b, finAlm - 2, crc16(b, finAlm - P.almTam, finAlm - P.pie));
  }

  /** Los 136 bytes de uno nuevo de este entrenador. m: ver `pokemon`. */
  function crear(datos, m, lugar, dia) {
    const falla = fallaPokemon(datos, m); if (falla) throw new NoSePuede(falla);
    const e = datos.especies[m.especie], nat = m.naturaleza ?? azar() % 25;
    // En 4.ª generación naturaleza y habilidad salen del número de personalidad; en 5.ª la naturaleza va aparte y la habilidad es otro bit
    const pid = buscarPid(id, !!m.variocolor, p => (!m.sexo || sexoDe(e.s, p) === m.sexo) && (g5 || p % 25 === nat) && (g5 ? p >>> 16 & 1 : p & 1) === (e.h[0] ? 0 : 1), azar);
    const c = new Uint8Array(TAM_CAJA), ataques = primerosAtaques(datos, m.especie), sexo = sexoDe(e.s, pid);
    p32(c, 0, pid); p16(c, 8, m.especie); p16(c, 0x0A, m.objeto || 0); p32(c, 0x0C, id); p32(c, 0x10, experiencia(e.c, m.nivel));
    c[0x14] = e.a; c[0x15] = primeraHabilidad(datos, m.especie); c[0x17] = b[t + (g5 ? 0x1E : 0x19)];
    ataques.forEach((a, i) => { p16(c, 0x28 + i * 2, a); c[0x30 + i] = datos.pp[a]; });
    p32(c, 0x38, Array.from({ length: 6 }, (_, i) => m.ivs?.[i] ?? azar() & 31).reduce((r, v, i) => r | v << i * 5, 0) >>> 0);
    c[0x40] = sexo === 'h' ? 2 : sexo === null ? 4 : 0;
    if (g5) c[0x41] = nat;
    // El nombre va como lo escribe la ROM, acabado en 0xFFFF
    for (let i = 0; i < 11; i++) p16(c, 0x48 + i * 2, i < e.q.length && i < 10 ? e.q[i] : 0xFFFF);
    c[0x5F] = b[t + (g5 ? 0x1F : 0x1C)];
    c.set(b.subarray(t + (g5 ? 4 : 0), t + (g5 ? 20 : 16)), 0x68);
    c.set([dia.getUTCFullYear() - 2000, dia.getUTCMonth() + 1, dia.getUTCDate()], 0x7B);
    if (g5) p16(c, 0x80, lugar); else { p16(c, 0x46, lugar); p16(c, 0x80, lugar > 111 ? 3002 : lugar); }   // Diamante y Perla no conocen los lugares nuevos: «Lugar lejano»
    c[0x83] = 4; c[0x84] = m.nivel | (b[t + (g5 ? 0x21 : 0x18)] & 1) << 7;
    return c;
  }
  /** Dónde está uno del jugador: { o, tam, c en claro }. Lo que lleva detrás solo lo tienen los del equipo. */
  function buscar(clave) {
    const sitios = [...Array.from({ length: Math.min(6, b[base + P.equipo - 4]) }, (_, i) => [equipo(i), tamEquipo(P.gen)]), ...Array.from({ length: nHuecos }, (_, i) => [hueco(i), TAM_CAJA])];
    for (const [o, tam] of sitios) {
      if (!u32(b, o) || hex8(u32(b, o)) !== clave.slice(0, 8)) continue;
      const c = descifrar(b, o); if (c && hex8(u32(c, 0x0C)) === clave.slice(9)) return { o, tam, c };
    }
    throw new NoSePuede('Ese Pokémon ya no está en la partida guardada.');
  }
  /** Cambia el color, la naturaleza o la habilidad sin tocar lo demás. Casi todo sale del número de personalidad, así que hay que buscarle otro. */
  function rehacer(datos, clave, { vario, nat, cual }) {
    const { o, tam, c } = buscar(clave), viejo = u32(c, 0), suyo = u32(c, 0x0C), especie = u16(c, 8), s = datos.especies[especie]?.s, bit = p => (g5 ? p >>> 16 & 1 : p & 1);
    if (u32(c, 0x38) >>> 30 & 1) throw new NoSePuede('Los huevos no se pueden cambiar.');
    const gusano = p => (p >>> 16) % 10 < 5;   // de esto depende en qué evoluciona Wurmple
    const suNat = nat ?? (g5 ? c[0x41] : viejo % 25), suBit = cual ?? bit(viejo), color = vario ?? esVario(viejo, suyo);
    const vale = p => (g5 || p % 25 === suNat) && bit(p) === suBit && sexoDe(s, p) === sexoDe(s, viejo) && (especie !== 265 || gusano(p) === gusano(viejo));
    if (color !== esVario(viejo, suyo) || !vale(viejo)) p32(c, 0, buscarPid(suyo, color, vale, azar));
    if (g5) c[0x41] = suNat;
    if (cual !== undefined) { c[0x15] = datos.especies[especie].h[cual]; if (g5) c[0x42] &= ~1; }   // deja de ser la oculta
    let detras = b.slice(o + TAM_CAJA, o + tam);
    if (nat !== undefined && detras.length) {
      const d = mezclarDetras(detras, viejo); caracteristicas(datos.especies[especie].b, u32(c, 0x38), d[4], suNat, c.subarray(0x18, 0x1E)).slice(1).forEach((x, i) => p16(d, 10 + i * 2, x));
      detras = mezclarDetras(d, viejo);
    }
    b.set(cifrarPokemon(c, detras, viejo), o);
    return { clave: claveDe(c), especie, naturaleza: suNat, habilidad: c[0x15] };
  }
  const claveDe = c => hex8(u32(c, 0)) + '-' + hex8(u32(c, 0x0C));

  return {
    /** llenar: si ya tiene y no caben todos, los que quepan. */
    objeto(n, cantidad, llenar = false) {
      const bol = bolsilloDe(perfil, n); if (bol === null) throw new NoSePuede('Ese objeto no se puede dar.');
      const [ini, cuantos] = H[bol], max = maximoDe(perfil, n); let libre = -1;
      for (let i = ini; i < ini + cuantos; i++) {
        const o = mochila + i * 4, x = u16(b, o);
        if (x === n) { const hay = u16(b, o + 2); if (llenar) cantidad = Math.min(cantidad, max - hay); if (hay + cantidad > max) throw new NoSePuede('No caben más en la mochila.'); p16(b, o + 2, hay + cantidad); return; }
        if (!x && libre < 0) libre = o;
      }
      if (libre < 0) throw new NoSePuede('No queda sitio en ese bolsillo de la mochila.');
      if (cantidad > max) throw new NoSePuede('No caben tantos en la mochila.');
      p16(b, libre, n); p16(b, libre + 2, cantidad);
    },

    dinero(n) {
      const hay = u32(b, oDinero); if (hay >= MAX_DINERO) throw new NoSePuede('Ya llevas todo el dinero que cabe.');
      p32(b, oDinero, Math.min(MAX_DINERO, hay + n));
    },

    /** m: { especie, nivel, naturaleza?, sexo?, variocolor?, objeto?, ivs? }. Lo que no se dice sale al azar, como en uno capturado. Ataques y habilidad no se eligen: ver primerosAtaques. */
    pokemon(datos, m, lugar = 0, dia = new Date()) {
      let sitio = 0; while (sitio < nHuecos && (u32(b, hueco(sitio)) || u16(b, hueco(sitio) + 6))) sitio++;
      if (sitio === nHuecos) throw new NoSePuede('No queda sitio en las cajas del PC.');
      const c = crear(datos, m, lugar, dia);
      b.set(cifrarPokemon(c), hueco(sitio));
      return { clave: claveDe(c), caja: (sitio / 30 | 0) + 1 };
    },

    /** Cuántos lleva de un objeto en la mochila. */
    tiene(n) {
      const bol = bolsilloDe(perfil, n); if (bol === null) return 0;
      for (let i = H[bol][0]; i < H[bol][0] + H[bol][1]; i++) if (u16(b, mochila + i * 4) === n) return u16(b, mochila + i * 4 + 2);
      return 0;
    },

    /** Convierte en variocolor uno del jugador. Cambia su número de personalidad, y con él su clave: devuelve la nueva. */
    variocolor(datos, clave) {
      const { c } = buscar(clave); if (esVario(u32(c, 0), u32(c, 0x0C))) throw new NoSePuede('Ese Pokémon ya es variocolor.');
      return rehacer(datos, clave, { vario: true });
    },
    naturaleza: (datos, clave, nat) => rehacer(datos, clave, { nat }),
    /** Le pone la otra habilidad de su especie en esa ROM. */
    habilidad(datos, clave) {
      const { c } = buscar(clave), cual = otraHabilidad(datos, u16(c, 8), c[0x15]); if (cual === null) throw new NoSePuede('Ese Pokémon no tiene otra habilidad.');
      return rehacer(datos, clave, { cual });
    },
    /** Todos los PS y sin problemas de estado. En las cajas no se guarda ninguno de los dos. */
    curar(clave) {
      const { o, tam, c } = buscar(clave); if (tam === TAM_CAJA) return;
      const pid = u32(c, 0), d = mezclarDetras(b.slice(o + TAM_CAJA, o + tam), pid); p32(d, 0, 0); p16(d, 6, u16(d, 8)); b.set(mezclarDetras(d, pid), o + TAM_CAJA);
    },

    /** Quita uno del jugador y pone en su mismo hueco otro nuevo de su nivel, con el objeto que llevaba. */
    cambiar(datos, clave, m, lugar = 0, dia = new Date()) {
      const { o, tam, c: v } = buscar(clave), e = datos.especies[u16(v, 8)];
      if (u32(v, 0x38) >>> 30 & 1) throw new NoSePuede('Los huevos no se pueden cambiar.');
      const nivel = nivelDe(e.c, u32(v, 0x10)), c = crear(datos, { ...m, nivel, objeto: u16(v, 0x0A) }, lugar, dia), pid = u32(c, 0), nat = g5 ? c[0x41] : pid % 25;
      if (tam > TAM_CAJA) {
        // En el equipo van además nivel, PS y características, que el juego no recalcula al cargar
        const d = mezclarDetras(b.slice(o + TAM_CAJA, o + tam), u32(v, 0)), [ps, ...resto] = caracteristicas(datos.especies[m.especie].b, u32(c, 0x38), nivel, nat);
        p32(d, 0, 0); d[4] = nivel; p16(d, 6, ps); p16(d, 8, ps); resto.forEach((x, i) => p16(d, 10 + i * 2, x));
        b.set(mezclarDetras(d, pid), o + TAM_CAJA);
      }
      b.set(cifrarPokemon(c), o);
      return { clave: claveDe(c), nivel, naturaleza: nat, habilidad: c[0x15] };
    },

    cerrar() { sumas(); repetirCajas(); return b; }
  };
}
