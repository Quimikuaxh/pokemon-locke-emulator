// Reparto de cartas y comprobación de sus premios.
import test from 'node:test';
import assert from 'node:assert/strict';
import { girarRuleta, especieAlAzar, sacarCartas, limpiarEfecto, paraEstaRom, limpiarObjetos, limpiarRarezas, limpiarPorEntrenador, premiosPorEntrenador, RAREZAS, DE_PORTADA } from '../servidor/fuente/cartas.ts';
import { deLista, enTexto, expandir, LISTAS } from '../docs/js/nucleo/listas.js';
import { bolsilloDe } from '../docs/js/nucleo/premios.js';
import { nombreObjeto } from '../docs/js/nucleo/pk.js';
import { cargoEntrenador, ganadosEn, premiables } from '../docs/js/nucleo/entrenadores.js';

const mazo = [['a', 'comun'], ['b', 'rara'], ['c', 'epica'], ['d', 'legendaria']].map(([id, rareza]) => ({ id, rareza }));
const datos = { v: 1, gen: 4, pp: [], especies: [null, { s: 255, h: [1, 2], n: [], q: [] }, { s: 127, h: [1, 2], n: [], q: [] }] };
const falla = m => { throw new Error(m); };

test('de un cofre salen las pedidas, sin repetir mientras haya otras', () => {
  for (let i = 0; i < 50; i++) assert.equal(new Set(sacarCartas(mazo, 4)).size, 4);
  assert.deepEqual(sacarCartas(mazo.slice(0, 1), 3).map(c => c.id), ['a', 'a', 'a']); assert.deepEqual(sacarCartas([], 3), []);
  assert.deepEqual([0, .59, .61, .86, .999].map(x => sacarCartas(mazo, 1, RAREZAS, () => x)[0].id), ['a', 'a', 'b', 'c', 'd']);
});
test('manda la rareza, y no cuántas cartas tenga cada una', () => {
  const muchas = [...mazo, ...Array.from({ length: 20 }, (_, i) => ({ id: 'a' + i, rareza: 'comun' }))], n = {};
  for (let i = 0; i < 20000; i++) { const { rareza } = sacarCartas(muchas, 1)[0]; n[rareza] = (n[rareza] || 0) + 1; }
  for (const k in RAREZAS) assert.ok(Math.abs(n[k] / 20000 - RAREZAS[k] / 100) < .02, k);
});
test('probabilidades configuradas: con 0 no sale, y lo de una rareza vacía va a las demás', () => {
  const r = { comun: 0, rara: 50, epica: 0, legendaria: 50 };
  assert.deepEqual(sacarCartas(mazo, 4, r).map(c => c.id).sort(), ['b', 'b', 'd', 'd']); assert.deepEqual(sacarCartas(mazo.slice(0, 1), 2, r), []);
  assert.deepEqual([.4, .6].map(x => sacarCartas(mazo.slice(1), 1, { ...r, rara: 20, legendaria: 20 }, () => x)[0].id), ['b', 'd']);
  assert.deepEqual(limpiarRarezas({ comun: '40', rara: 30, epica: 20, legendaria: 10, x: 1 }, falla), { comun: 40, rara: 30, epica: 20, legendaria: 10 });
  assert.throws(() => limpiarRarezas({ comun: 40, rara: 30, epica: 20, legendaria: 20 }, falla), /sumar 100/);
  for (const x of [null, {}, { comun: 100, rara: 0, epica: 0, legendaria: '' }, { comun: 110, rara: -10, epica: 0, legendaria: 0 }, { comun: 99.5, rara: .5, epica: 0, legendaria: 0 }]) assert.throws(() => limpiarRarezas(x, falla), /entero/);
});
test('la ruleta sale según los pesos, y el wondertrade no devuelve la misma especie', () => {
  const r = [{ id: 1, peso: 1 }, { id: 2, peso: 3 }];
  assert.deepEqual([0, .24, .26, .999].map(x => girarRuleta(r, () => x).id), [1, 1, 2, 2]);
  const d = { especies: [null, ...Array(493).fill({})] }, todas = l => new Set(Array.from({ length: 493 }, (_, i) => especieAlAzar(d, 25, l, () => i / 493)));
  assert.ok(!todas(true).has(25)); assert.ok(todas(true).has(144)); assert.ok(todas(true).has(493)); assert.ok(!todas(false).has(144)); assert.ok(!todas(false).has(493)); assert.ok(todas(false).has(1));
  // Los de portada no son legales: no salen nunca
  for (const l of [true, false, 'solo']) for (const n of DE_PORTADA) assert.ok(!todas(l).has(n), n);
  assert.ok(todas('solo').has(245)); assert.ok(!todas('solo').has(1));
});
test('un premio imposible no se puede guardar, y de lo demás solo queda lo que hace falta', () => {
  const limpia = (e, d = datos) => limpiarEfecto(e, 'hgss', d, falla);
  assert.deepEqual(limpia({ tipo: 'objetos', objetos: [{ n: 17, c: 2, x: 1 }], dinero: 0 }), { tipo: 'objetos', objetos: [{ n: 17, c: 2 }] });
  assert.deepEqual(limpia({ tipo: 'pokemon', especie: 2, nivel: 5, ataques: [1], habilidad: 9, variocolor: false }), { tipo: 'pokemon', especie: 2 });
  for (const [e, m] of [[{ tipo: 'objetos', objetos: [] }, /algún objeto/], [{ tipo: 'objetos', objetos: [{ n: 450, c: 1 }] }, /no se puede dar/], [{ tipo: 'objetos', objetos: [{ n: 17, c: 1 }, { n: 17, c: 1 }] }, /repetido/],
    [{ tipo: 'pokemon', especie: 1, nivel: 5, sexo: 'm' }, /sexo/], [{ tipo: 'pokemon', especie: 9, nivel: 5 }, /no existe/], [{ tipo: 'vida', cantidad: 0 }, /Vidas/], [{ tipo: 'otra' }, /qué da/]]) assert.throws(() => limpia(e), m);
  for (const tipo of ['pokemon', 'variocolor']) assert.throws(() => limpia({ tipo, especie: 2, nivel: 5 }, null), /datos de la ROM/);
});
test('carta de Pokémon al azar o a elegir', () => {
  const limpia = e => limpiarEfecto({ tipo: 'pokemon', nivel: 5, ...e }, 'hgss', datos, falla);
  assert.deepEqual(limpia({ azar: true, especie: 1, sexo: 'm' }), { tipo: 'pokemon', azar: true, legendarios: true, sexo: 'm' });
  assert.equal(limpia({ azar: true, legendarios: false }).legendarios, false);
  assert.deepEqual(limpia({ especies: [1, 2, 2], sexo: 'm' }), { tipo: 'pokemon', especies: [1, 2], sexo: 'm' });   // el 1 no tiene sexo, y aun así vale
  assert.throws(() => limpia({ especies: [1] }), /entre 2 y/); assert.throws(() => limpia({ especies: Array.from({ length: 30 }, (_, i) => i + 1) }), /entre 2 y/); assert.throws(() => limpia({ especies: [1, 9] }), /no existe/);
  assert.deepEqual(paraEstaRom({ tipo: 'pokemon', azar: true, legendarios: true, especie: 1, nivel: 5, sexo: 'm' }, datos), { especie: 1, nivel: 1 });
});
test('si en la ROM del jugador esa especie no puede tener el sexo pedido, sale al azar', () => {
  assert.deepEqual(paraEstaRom({ tipo: 'pokemon', especie: 1, nivel: 5, sexo: 'm', perfecto: true }, datos), { especie: 1, nivel: 1, ivs: [31, 31, 31, 31, 31, 31] });
  assert.deepEqual(paraEstaRom({ tipo: 'pokemon', especie: 2, nivel: 5, sexo: 'm' }, datos), { especie: 2, nivel: 1, sexo: 'm' });
});
test('objetos iniciales: hasta 999 de cada uno, sin pasar de lo que cabe', () => {
  const limpia = l => limpiarObjetos(l, 'hgss', falla, 20, 999);
  assert.deepEqual(limpia([{ n: 50, c: '999', x: 1 }, { n: 93, c: 5 }]), [{ n: 50, c: 999 }, { n: 93, c: 5 }]); assert.deepEqual(limpia([]), []);
  assert.throws(() => limpia([{ n: 50, c: 1000 }]), /entre 1 y 999/); assert.throws(() => limpia([{ n: 328, c: 100 }]), /caben 99/); assert.throws(() => limpia([{ n: 450, c: 1 }]), /no se puede dar/); assert.throws(() => limpia(Array.from({ length: 21 }, (_, i) => ({ n: i + 1, c: 1 }))), /20 objetos/);
});

test('premios por entrenador: a quién se ha ganado sale de la marca de la partida o de la medalla', () => {
  const v = l => { const b = new Uint8Array(100); for (const n of l) b[n >> 3] |= 1 << (n & 7); return b; };
  assert.deepEqual(ganadosEn({ gen: 4, perfil: 'hgss', insignias: 0b10000, vencidos: v([100, 263]) }).sort((a, b) => a - b), [34, 263]);   // la quinta medalla es la de Aníbal; el 100 no es importante
  assert.deepEqual(ganadosEn({ gen: 5, perfil: 'bw', insignias: 0b11 << 16, vencidos: v([53]) }).sort((a, b) => a - b), [21, 53]);
  assert.deepEqual(ganadosEn({ gen: 4, perfil: 'dp' }), []); assert.deepEqual(premiables('dp'), []);
  // Cada medalla de Johto y Kanto es de un líder
  assert.ok(Array.from({ length: 16 }, (_, i) => ganadosEn({ gen: 4, perfil: 'hgss', insignias: 1 << i })).every(([n, ...m]) => !m.length && cargoEntrenador(n, 'hgss') === 'Líder'));
});
test('premios por entrenador: la primera vez o en cada combate', () => {
  const r = [{ e: 'Rival Plata', que: 'cofres', n: 1, cada: false }, { e: 'Rival Plata', que: 'tiradas', n: 2, cada: true }, { e: 'Líder Pegaso', que: 'cofres', n: 1, cada: false }], que = (a, n) => premiosPorEntrenador(r, a, n, 'hgss').map(x => x.que);
  assert.deepEqual(que([], [263]), ['cofres', 'tiradas']); assert.deepEqual(que([263], [264, 265]), ['tiradas']); assert.deepEqual(que([20], [712]), []); assert.deepEqual(que([], [21]), []);
  assert.deepEqual(limpiarPorEntrenador([{ e: 'Líder Pegaso', que: 'cofres', n: '2', x: 1 }], 'hgss', falla), [{ e: 'Líder Pegaso', que: 'cofres', n: 2, cada: false }]);
  for (const x of [null, [{ e: 'Líder Aloe', que: 'cofres', n: 1 }], [{ e: 'Líder Pegaso', que: 'vidas', n: 1 }], [{ e: 'Líder Pegaso', que: 'cofres', n: 0 }], [null], Array(61).fill(r[0])]) assert.throws(() => limpiarPorEntrenador(x, 'hgss', falla));
});

test('listas de objetos: solo lo que se puede dar en cada juego, y la poción según las medallas', () => {
  for (const perfil of ['hgss', 'bw']) for (const l of Object.keys(LISTAS)) { const x = deLista(l, perfil); assert.ok(x.length, l); assert.equal(new Set(x).size, x.length, l); for (const n of x) assert.ok(bolsilloDe(perfil, n) !== null && !/n\.º|\(\?\)/.test(nombreObjeto(n)), `${l} ${n}`); }
  assert.ok(deLista('bayas', 'hgss').every(n => /^Baya /.test(nombreObjeto(n)))); assert.equal(deLista('bayas', 'hgss').length, 64); assert.equal(deLista('mt', 'hgss').length, 92); assert.equal(deLista('piedras', 'hgss').length, 9);
  assert.ok(!deLista('balls', 'hgss').includes(1)); assert.deepEqual([0, 1, 4, 5, 7, 8, 16].map(m => nombreObjeto(deLista('pocion', 'hgss', m)[0])), ['Poción', 'Superpoción', 'Superpoción', 'Hiperpoción', 'Poción Máxima', 'Restaurar Todo', 'Restaurar Todo']);
  // Lo concreto manda sobre la lista, y de cada uno lo que quepa
  const x = expandir([{ l: 'bayas', c: 2 }, { n: 158, c: 5 }], 'hgss'); assert.equal(x.length, 64); assert.equal(x.find(o => o.n === 158).c, 5); assert.equal(expandir([{ l: 'mt', c: 5 }], 'bw')[0].c, 1);
  assert.deepEqual(enTexto([{ l: 'bayas', c: 2 }, { n: 17, c: 1 }]), ['todas las bayas ×2', 'Poción']);
});
test('efectos que piden elegir, van al azar o los aplica la administración', () => {
  const limpia = e => limpiarEfecto(e, 'hgss', datos, falla), igual = e => assert.deepEqual(limpia({ ...e, sobra: 1 }), e);
  igual({ tipo: 'objetos', objetos: [{ l: 'bayas', c: 1 }], modo: 'elige' }); igual({ tipo: 'objetos', objetos: [{ n: 17, c: 1 }], reparto: 'ambos' }); igual({ tipo: 'pokemon', azar: true, legendarios: 'solo' }); igual({ tipo: 'pokemon', especies: [1, 2], sorteo: true });
  igual({ tipo: 'naturaleza' }); igual({ tipo: 'naturaleza', azar: true }); igual({ tipo: 'naturaleza', naturaleza: 3 }); igual({ tipo: 'habilidad' }); igual({ tipo: 'revivir' }); igual({ tipo: 'vida', cantidad: -1 }); igual({ tipo: 'dar_vida' }); igual({ tipo: 'ruta', mismo: true }); igual({ tipo: 'ruta' }); igual({ tipo: 'manual', jugador: true });
  igual({ tipo: 'premios', que: 'cofres', n: 1, cartas: 2 }); assert.deepEqual(limpia({ tipo: 'premios', que: 'tiradas', n: 1, cartas: 2 }), { tipo: 'premios', que: 'tiradas', n: 1 });
  igual({ tipo: 'sorteo', efectos: [{ tipo: 'vida', cantidad: 1 }, { tipo: 'objetos', objetos: [{ l: 'pocion', c: 1 }] }, { tipo: 'nada' }] });
  for (const [e, m] of [[{ tipo: 'objetos', objetos: [{ l: 'constructor', c: 1 }] }, /lista/], [{ tipo: 'objetos', objetos: [{ l: 'todos', c: 1 }] }, /solo vale/], [{ tipo: 'objetos', objetos: [{ n: 17, c: 1 }], modo: 'elige' }, /al menos dos/], [{ tipo: 'objetos', objetos: [{ l: 'bayas', c: 1 }], modo: 'elige', reparto: 'ambos' }, /repartir/],
    [{ tipo: 'sorteo', efectos: [{ tipo: 'nada' }] }, /entre 2 y 10/], [{ tipo: 'sorteo', efectos: [{ tipo: 'nada' }, { tipo: 'sorteo', efectos: [] }] }, /no puede ir/], [{ tipo: 'sorteo', efectos: [{ tipo: 'nada' }, { tipo: 'objetos', objetos: [{ l: 'mt', c: 1 }], modo: 'elige' }] }, /no puede pedir/], [{ tipo: 'premios', que: 'vidas', n: 1 }, /qué dar/]]) assert.throws(() => limpia(e), m);
  assert.throws(() => limpiarEfecto({ tipo: 'pokemon', especies: [1, 150] }, 'hgss', { ...datos, especies: Array(494).fill(datos.especies[1]) }, falla), /Mewtwo es un legendario de portada/);
});
