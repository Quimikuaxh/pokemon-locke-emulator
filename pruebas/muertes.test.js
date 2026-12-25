import test from 'node:test'; import assert from 'node:assert/strict';
import { pokemon, general, partida } from './fabrica.js';
import { analizarPartida } from '../docs/js/nucleo/partida.js';
import { escanear } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { noCuenta, reglasMuertes } from '../docs/js/nucleo/muertes.js';

const R = { desde: 1, hastaLiga: true }, CLAVE = 'aabbccdd-d4313039';
const mio = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 155, lugar: 5, ...o }), otro = pokemon({ pid: 0x99, especie: 16, lugar: 5 });
const rival = pid => pokemon({ pid, tid: 777, especie: 16, nivel: 9 });
function juego(opciones = {}, id = 'hgss') {
  const suc = [], r = new Rastreador({ propios: ['otro'], balls: true, reglas: R, emitir: (t, d) => suc.push([t, d]), ...opciones }), est = { tiempo: 100, mapa: 5, x: 3, y: 3 };
  /** equipo: lo que hay en la partida; copias: lo que hay en el combate. */
  const paso = (n = 1, equipo = [mio(), otro], copias = []) => { for (let i = 0; i < n; i++) { est.tiempo++; const ram = new Uint8Array(0x60000); general(ram, 0x10000, id, { equipo, ...est }); copias.forEach((m, k) => ram.set(m, 0x40000 + k * 0x400)); r.leer(escanear(ram, id)); } };
  const de = tipo => suc.filter(s => s[0] === tipo).map(s => s[1]);
  return { suc, r, est, paso, de };
}

test('reglas: zona inicial, liga y ajustes sin poner', () => {
  assert.deepEqual(reglasMuertes({}), R); assert.deepEqual(reglasMuertes({ muertes_desde: 0, muertes_hasta_liga: false }), { desde: 0, hastaLiga: false });
  assert.equal(noCuenta({ medallas: 0, liga: false }, R), 'inicio'); assert.equal(noCuenta({ medallas: 1, liga: false }, R), null);
  assert.equal(noCuenta({ medallas: 8, liga: true }, R), 'liga'); assert.equal(noCuenta({ medallas: 8, liga: true }, { desde: 0, hastaLiga: false }), null);
  assert.equal(noCuenta({ medallas: 0, liga: false }, { desde: 0, hastaLiga: true }), null); assert.equal(noCuenta({ medallas: 0 }, null), null);
});

test('la marca de liga pasada se lee en cada juego', () => {
  for (const id of ['dp', 'pt', 'hgss', 'bw', 'b2w2']) for (const liga of [false, true]) {
    const equipo = [pokemon({ pid: 7, especie: 155, lugar: 5, gen: id.includes('w') ? 5 : 4 })], ram = new Uint8Array(0x60000); general(ram, 0x10000, id, { equipo, liga });
    assert.equal(escanear(ram, id).general.liga, liga, id);
  }
  assert.equal(analizarPartida(partida('hgss', { equipo: [mio()], liga: true, medallas: 255 })).liga, true);
});

test('en la zona inicial cae sin contar, y al ganar la medalla sin curarse no vuelve a contar', () => {
  const j = juego(); j.paso(3); j.paso(3, [mio({ ps: 0 }), otro]);
  assert.equal(j.de('muerte').length, 1); assert.equal(j.de('muerte')[0].no_cuenta, 'inicio');
  j.est.medallas = 1; j.paso(10, [mio({ ps: 0 }), otro]); assert.equal(j.de('muerte').length, 1);
  // Curado, pero con una copia vieja a 0 en la memoria: aún no se sabe que se haya recuperado
  j.paso(10, [mio(), otro], [mio({ ps: 0 })]); assert.equal(j.de('muerte').length, 1);
  j.paso(6); j.paso(3, [mio({ ps: 0 }), otro]); assert.equal(j.de('muerte').length, 2); assert.equal('no_cuenta' in j.de('muerte')[1], false);
});

test('al volver a entrar, el que cayó sin contar sigue perdonado hasta que se cura', () => {
  const j = juego({ perdonados: [CLAVE] }); j.est.medallas = 1; j.paso(8, [mio({ ps: 0 }), otro]); assert.equal(j.de('muerte').length, 0);
  j.paso(6); j.paso(3, [mio({ ps: 0 }), otro]); assert.equal(j.de('muerte').length, 1);
});

test('pasada la liga no cuentan, salvo que se ajuste', () => {
  for (const [reglas, motivo] of [[R, 'liga'], [{ desde: 1, hastaLiga: false }, undefined]]) {
    const j = juego({ reglas }); Object.assign(j.est, { medallas: 255, liga: true }); j.paso(3); j.paso(3, [mio({ ps: 0 }), otro]); assert.equal(j.de('muerte')[0].no_cuenta, motivo);
  }
});

const revivido = (o = {}, id) => { const j = juego({ muertos: [CLAVE], ...o }, id); j.est.medallas = 1; j.paso(3); return j; };
test('un muerto revivido: ir en el equipo no avisa, pelear sí y una vez por combate', () => {
  const j = revivido(); j.paso(8, undefined, [mio(), otro, rival(1)]); j.est.x++; j.paso(8); assert.equal(j.de('muerto_pelea').length, 0);
  // Gasta PP y pierde vida: la partida lo recoge al acabar
  j.paso(8, undefined, [mio(), rival(2)]); j.paso(2, [mio({ pp: 33, ps: 12 }), otro], [rival(2)]); assert.equal(j.de('muerto_pelea').length, 1); assert.equal(j.de('muerto_pelea')[0].clave, CLAVE);
  j.paso(1, [mio({ pp: 33, ps: 9 }), otro], [rival(2)]); assert.equal(j.de('muerto_pelea').length, 1);
  j.est.x++; j.paso(8, [mio({ pp: 33, ps: 9 }), otro]); j.paso(4); assert.equal(j.de('muerto_pelea').length, 1);   // curarse no es pelear
  j.paso(3, undefined, [rival(3)]); j.paso(2, [mio({ pp: 34 }), otro], [rival(3)]); assert.equal(j.de('muerto_pelea').length, 2);
  assert.equal(j.de('muerte').length, 0);
});

test('un muerto revivido que vuelve a caer avisa aunque la partida no lo haya recogido', () => {
  const j = revivido(); j.paso(4, undefined, [rival(1), mio()]); j.paso(1, undefined, [rival(1), mio({ ps: 0 })]); assert.equal(j.de('muerto_pelea').length, 1);
});

test('no avisa: veneno al andar, muertes que no cuentan, copia cargada de antes y vivos', () => {
  let j = revivido(); j.paso(3, [mio({ estado: 8 }), otro]); j.paso(3, [mio({ ps: 15, estado: 8 }), otro]); assert.equal(j.de('muerto_pelea').length, 0);
  j = revivido(); j.est.liga = true; j.paso(3); j.paso(3, [mio({ pp: 30 }), otro]); assert.equal(j.de('muerto_pelea').length, 0);
  j = revivido(); j.est.tiempo = 10; j.paso(3, [mio({ pp: 30 }), otro]); assert.equal(j.de('muerto_pelea').length, 0);
  j = juego(); j.est.medallas = 1; j.paso(3); j.paso(3, [mio({ pp: 30 }), otro]); assert.equal(j.de('muerto_pelea').length, 0);
});

test('el combate en el que muere no es pelear estando muerto', () => {
  const j = juego(); j.est.medallas = 1; j.paso(8, undefined, [mio(), rival(1)]); j.paso(6, undefined, [mio({ ps: 0 }), rival(1)]); assert.equal(j.de('muerte').length, 1);
  j.paso(3, [mio({ ps: 0, pp: 30 }), otro], [rival(1)]); j.est.x++; j.paso(8, [mio({ ps: 0, pp: 30 }), otro]); assert.equal(j.de('muerto_pelea').length, 0);
  // Lo revive y pelea con él
  j.paso(6, [mio({ pp: 30 }), otro]); j.paso(2, [mio({ pp: 29 }), otro]); assert.equal(j.de('muerto_pelea').length, 1); assert.equal(j.de('muerte').length, 1);
});

test('en Negro/Blanco también avisa', () => {
  const m5 = o => pokemon({ pid: 0xAABBCCDD, especie: 495, lugar: 5, gen: 5, ...o }), j = revivido({}, 'bw'); j.r.muertos.add(CLAVE);
  j.paso(3, [m5()]); j.paso(2, [m5({ pp: 20 })]); assert.equal(j.de('muerto_pelea').length, 1);
});
