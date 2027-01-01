// Escribir premios en una partida guardada. Los datos de la ROM son inventados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { partida, pokemon } from './fabrica.js';
import { analizarPartida as analizar, PERFILES } from '../docs/js/nucleo/partida.js';
import { abrirPartida, experiencia, nivelDe, caracteristicas, primerosAtaques, bolsilloDe, NoSePuede, MAX_DINERO } from '../docs/js/nucleo/premios.js';
import { ponerHabilidades } from '../docs/js/nucleo/gen3.js';
import { comparar } from '../docs/js/nucleo/comparar.js';

const especie = (x = {}) => ({ c: 3, s: 127, a: 70, h: [51, 77], b: [55, 55, 50, 55, 45, 65], n: [1, 33, 1, 28, 9, 16, 9, 33, 13, 98, 17, 18], q: [80, 105, 100], ...x });
const DATOS = { v: 2, gen: 4, pp: Array(600).fill(35), especies: [null, ...Array(649).fill(0).map(() => especie())] };
DATOS.especies[17] = especie({ n: [1, 33, 20, 97] }); DATOS.especies[100] = especie({ s: 255, h: [43, 9] });
// En 3.ª generación la habilidad de cada uno depende de su ROM
const analizarPartida = (s, id) => { const a = analizar(s, id); if (a.valida) ponerHabilidades(DATOS, [...a.equipo, ...a.cajas]); return a; };
const abrir = (id, datos = {}) => { const s = partida(id, { equipo: [pokemon({ pid: 0x1234567A, especie: 16, gen: PERFILES[id].gen, naturaleza: 7 })], ...datos }); return [s, abrirPartida(s, id)]; };
const ver = (p, id) => { const a = analizarPartida(p.cerrar(), id); assert.equal(a.valida, true, a.motivo); return a; };

for (const id of ['hgss', 'pt', 'bw', 'b2w2', 'bb2', 'esm', 'rfvh']) {
  test(`${id}: objetos y dinero`, () => {
    const [s, p] = abrir(id, { mochila: { 17: 5 }, dinero: 3000 }), copia = s.slice();
    p.objeto(17, 3); p.objeto(4, 10); p.objeto(50, 1); p.dinero(500);
    const a = ver(p, id);
    assert.deepEqual([a.mochila[17], a.mochila[4], a.mochila[50], a.dinero], [8, 10, 1, 3500]);
    assert.deepEqual(s, copia, 'la original no se toca');
    const q = abrirPartida(s, id); q.dinero(5e6); assert.equal(ver(q, id).dinero, MAX_DINERO);
    // Cada objeto en su bolsillo; los clave, las cartas y las MO no se pueden dar
    assert.deepEqual([bolsilloDe(id, 17), bolsilloDe(id, 450), bolsilloDe(id, 420), bolsilloDe(id, 0), bolsilloDe(id, 9999)], [PERFILES[id].gen === 3 ? 0 : 1, null, null, null, null]);
    assert.throws(() => abrirPartida(s, id).objeto(450, 1), NoSePuede); assert.throws(() => p.objeto(17, 997), NoSePuede); assert.throws(() => abrirPartida(s, id).objeto(17, 1000), NoSePuede);
  });

  test(`${id}: un Pokémon a la primera caja con sitio`, () => {
    const [, p] = abrir(id, { cajas: [pokemon({ pid: 77, especie: 19, gen: PERFILES[id].gen })] });
    const r = p.pokemon(DATOS, { especie: 17, nivel: 22, naturaleza: 13, sexo: 'h', variocolor: true, objeto: 50, ivs: [31, 31, 31, 31, 31, 31] }, 126);
    assert.equal(r.caja, 1);
    const a = ver(p, id), m = a.cajas.find(x => x.clave === r.clave);
    assert.equal(a.cajas.length, 2);
    assert.deepEqual([m.especie, m.habilidad, m.naturaleza, m.variocolor, m.objeto, m.nivelCaptura, m.lugar, m.esHuevo, m.deHuevo, m.tid, m.sid], [17, 51, 13, true, 50, 22, 126, false, false, a.tid, a.sid]);
    assert.deepEqual([m.movs, m.pps, m.ivs, m.exp], [[33, 97, 0, 0], [35, 35, 0, 0], 0x3FFFFFFF, experiencia(3, 22)]);
    assert.ok((m.pid & 0xFF) < 127); assert.equal(PERFILES[id].gen === 5 ? m.pid >>> 16 & 1 : m.pid & 1, 0);   // el juego vuelve a sacar de aquí la primera habilidad
    // Sin decir nada sale uno normal, y nunca variocolor por casualidad
    const [, q] = abrir(id), n = q.pokemon(DATOS, { especie: 100, nivel: 10 }), b = ver(q, id).cajas.find(x => x.clave === n.clave);
    assert.equal(b.variocolor, false); assert.deepEqual([b.movs, b.habilidad], [[33, 28, 16, 98], 43]);
  });

  test(`${id}: convertir en variocolor conserva todo menos el color`, () => {
    const gen = PERFILES[id].gen, caja = pokemon({ pid: 0x00C0FF01, especie: 19, gen, naturaleza: 3, ivs: 12345, evs: [1, 2, 3] });
    const [s, p] = abrir(id, { cajas: [caja] }), antes = analizarPartida(s, id);
    for (const m of [antes.equipo[0], antes.cajas[0]]) {
      const r = p.variocolor(DATOS, m.clave), a = analizarPartida(p.cerrar(), id), d = [...a.equipo, ...a.cajas].find(x => x.clave === r.clave);
      assert.notEqual(r.clave, m.clave); assert.equal(d.variocolor, true); assert.equal(r.especie, m.especie);
      assert.equal(d.pid & 1, gen === 4 ? m.pid & 1 : d.pid & 1); assert.equal((d.pid & 0xFF) < 127, (m.pid & 0xFF) < 127);
      assert.deepEqual({ ...d, pid: 0, clave: '', variocolor: 0 }, { ...m, pid: 0, clave: '', variocolor: 0 });
      assert.throws(() => p.variocolor(DATOS, r.clave), /ya es variocolor/); assert.throws(() => p.variocolor(DATOS, m.clave), /ya no está/);
    }
  });

  test(`${id}: cambiar la naturaleza o la habilidad conserva lo demás, y curar levanta al caído`, () => {
    const gen = PERFILES[id].gen, evs = [4, 252, 0, 100, 0, 8], [s, p] = abrir(id, { equipo: [pokemon({ pid: 0x1234567B, especie: 16, gen, naturaleza: 7, nivel: 50, evs, habilidad: 77, ps: 0, psMax: 120, estado: 8 })], cajas: [pokemon({ pid: 0x00C0FF01, especie: 19, gen, naturaleza: 3, habilidad: 51, cual: 0 })] });
    const antes = analizarPartida(s, id), limpio = m => ({ ...m, pid: 0, clave: '', naturaleza: 0, habilidad: 0, cual: 0, valores: 0 });
    for (const [i, m] of [antes.equipo[0], antes.cajas[0]].entries()) {
      const r = p.naturaleza(DATOS, m.clave, 13), a = ver(p, id), d = [...a.equipo, ...a.cajas].find(x => x.clave === r.clave);
      assert.equal(d.naturaleza, 13); assert.deepEqual(limpio(d), limpio(m)); assert.equal(d.habilidad, m.habilidad); assert.equal(d.variocolor, m.variocolor); if (gen === 5) assert.equal(r.clave, m.clave);
      const h = p.habilidad(DATOS, r.clave), b = ver(p, id), e = [...b.equipo, ...b.cajas].find(x => x.clave === h.clave), bit = gen === 5 ? e.pid >>> 16 & 1 : e.pid & 1;
      assert.deepEqual([e.habilidad, bit, e.naturaleza], i ? [77, 1, 13] : [51, 0, 13]); assert.deepEqual(limpio(e), limpio(m));
      assert.throws(() => p.naturaleza(DATOS, 'ffffffff-ffffffff', 1), /ya no está/);
      if (!i) { p.curar(h.clave); const c = ver(p, id).equipo[0]; assert.deepEqual([c.ps, c.psMax, c.envenenado], [120, 120, false]); } else p.curar(h.clave);
    }
    const [, q] = abrir(id, { equipo: [pokemon({ pid: 9, especie: 100, gen, habilidad: 43 })] }); q.objeto(17, 5); assert.deepEqual([q.tiene(17), q.tiene(50)], [5, 0]);
    // Las características del equipo se rehacen con su entrenamiento: el juego no lo hace al cargar
    assert.deepEqual(caracteristicas([100, 100, 100, 100, 100, 100], 0x3FFFFFFF, 100, 3, [0, 252, 0, 0, 0, 0]).slice(1), [328, 236, 236, 212, 236].map((x, i) => [Math.floor(299 * 1.1), 236, 236, 212, 236][i]));
  });

  test(`${id}: cambiar uno por otro, en el mismo hueco y con su nivel`, () => {
    const gen = PERFILES[id].gen, exp = experiencia(3, 30) + 5, [s, p] = abrir(id, { equipo: [pokemon({ pid: 9, especie: 16, gen }), pokemon({ pid: 0x1234567B, especie: 16, gen, objeto: 50, nivel: 30, exp, ps: 3, psMax: 60, estado: 8 })], cajas: [pokemon({ pid: 77, especie: 19, gen, exp })] }), antes = analizarPartida(s, id);
    const r = p.cambiar(DATOS, antes.equipo[1].clave, { especie: 17, naturaleza: 3 }, 126), t = p.cambiar(DATOS, antes.cajas[0].clave, { especie: 100 }), a = ver(p, id), m = a.equipo[1], ps = caracteristicas([55, 55, 50, 55, 45, 65], m.ivs, 30, 3)[0];
    assert.deepEqual([a.equipo.length, a.cajas.length, a.equipo[0].clave], [2, 1, antes.equipo[0].clave]);
    assert.deepEqual([m.clave, m.especie, m.nivel, m.objeto, m.naturaleza, m.habilidad, m.movs, m.ps, m.psMax, m.envenenado, m.exp, m.nivelCaptura, m.lugar], [r.clave, 17, 30, 50, 3, 51, [33, 97, 0, 0], ps, ps, false, experiencia(3, 30), 30, 126]);
    assert.deepEqual([a.cajas[0].clave, a.cajas[0].especie, t.nivel], [t.clave, 100, 30]);
    assert.throws(() => p.cambiar(DATOS, antes.equipo[1].clave, { especie: 17 }), /ya no está/);
  });
}

test('lo que no vale o no cabe se dice, y no se escribe', () => {
  const llenas = Array.from({ length: 540 }, (_, i) => pokemon({ pid: i + 1, especie: 19 }));
  const [, p] = abrir('hgss', { cajas: llenas });
  assert.throws(() => p.pokemon(DATOS, { especie: 16, nivel: 5 }), /cajas/);
  const [, q] = abrir('hgss');
  for (const [m, falla] of [[{ especie: 16, nivel: 101 }, /nivel/], [{ especie: 9999, nivel: 5 }, /no existe/], [{ especie: 100, nivel: 5, sexo: 'm' }, /sexo/]])
    assert.throws(() => q.pokemon(DATOS, m), e => e instanceof NoSePuede && falla.test(e.message));
  assert.throws(() => abrirPartida(new Uint8Array(0x80000).fill(0xFF), 'hgss'), NoSePuede);
  assert.throws(() => abrirPartida(new Uint8Array(0x80000), 'b2w2'), NoSePuede);
});

test('los ataques son los cuatro primeros de su lista, sin repetir y aunque aún no tenga nivel', () => {
  assert.deepEqual(primerosAtaques(DATOS, 16), [33, 28, 16, 98]); assert.deepEqual(primerosAtaques(DATOS, 17), [33, 97]);
});

test('con «llenar» entran los que quepan', () => {
  const [, p] = abrir('hgss'); p.objeto(50, 990); assert.throws(() => p.objeto(50, 999), /No caben/); p.objeto(50, 999, true); p.objeto(50, 5, true); assert.equal(ver(p, 'hgss').mochila[50], 999);
});

test('nivel y características', () => {
  assert.deepEqual([nivelDe(0, 0), nivelDe(0, 7), nivelDe(0, 8), nivelDe(3, 1059860), nivelDe(1, 9e6)], [1, 1, 2, 100, 100]);
  // Garchomp nv. 78 sin entrenar: con la naturaleza Firme (3) sube el ataque y baja el ataque especial
  const base = [108, 130, 95, 102, 80, 85], ivs = [24, 12, 30, 5, 16, 23].reduce((r, v, i) => r | v << i * 5, 0);
  assert.deepEqual(caracteristicas(base, ivs, 78, 3), [275, 238, 176, 168, 127, 155]); assert.equal(caracteristicas([1, 90, 45, 40, 30, 30], ivs, 50, 0)[0], 1);
});

test('experiencia a nivel 100 de cada crecimiento', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(c => experiencia(c, 100)), [1000000, 600000, 1640000, 1059860, 800000, 1250000]);
});

test('después de un premio, la siguiente partida no parece manipulada', () => {
  const [s, p] = abrir('hgss', { mochila: { 17: 5 } }); p.objeto(17, 50); p.pokemon(DATOS, { especie: 17, nivel: 50 });
  const a = analizarPartida(p.cerrar(), 'hgss');
  assert.deepEqual(comparar(a, a, { objetos: {}, medallas: 0 }), {});
  assert.notDeepEqual(comparar(analizarPartida(s, 'hgss'), a, { objetos: {}, medallas: 0 }), {});
});

// Al guardar, el juego escribe en la otra copia solo las cajas que ha tocado él, pero suma todas: las que cambia la web tienen que estar en las dos. Los de GBA escriben la partida entera
const CAJAS = { hgss: [0xF700, 0x40000], bw: [0x400, 0x24000], b2w2: [0x400, 0x26000] };
for (const id of Object.keys(CAJAS)) for (const segunda of [true, false]) {
  test(`${id}: las cajas cambiadas quedan ${segunda ? 'en las dos copias' : 'puestas aunque la otra copia esté vacía'}`, () => {
    const gen = PERFILES[id].gen, [ini, salto] = CAJAS[id], yo = pokemon({ pid: 0x00C0FF01, especie: 19, gen }), datos = { equipo: [pokemon({ pid: 0x1234567A, especie: 16, gen })], cajas: [yo] };
    let s = partida(id, datos);
    if (segunda) { if (gen === 5) s.copyWithin(salto, 0, salto); else s = partida(id, datos, { copia: 1, contador: 2, previa: s }); }
    const p = abrirPartida(s, id), [de, a] = segunda && gen === 4 ? [salto, 0] : [0, salto];
    p.pokemon(DATOS, { especie: 17, nivel: 1 }); p.variocolor(DATOS, analizarPartida(s, id).cajas[0].clave);
    const b = p.cerrar(), caja = d => Buffer.from(b.subarray(d + ini, d + ini + 0x1000));
    assert.equal(analizarPartida(b, id).cajas.length, 2);
    assert.ok(caja(de).equals(caja(a)));
    if (!segunda) return;
    // La otra copia, sola, también se lee entera: su suma está rehecha
    const otra = b.slice(); otra.fill(0xFF, de, de + salto); assert.equal(analizarPartida(otra, id).cajas.length, 2);
  });
}
