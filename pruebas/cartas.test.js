// Reparto de cartas y comprobación de sus premios.
import test from 'node:test';
import assert from 'node:assert/strict';
import { girarRuleta, especieAlAzar, sacarCartas, limpiarEfecto, paraEstaRom, PESOS } from '../servidor/fuente/cartas.ts';

const mazo = [['a', 'comun'], ['b', 'rara'], ['c', 'epica'], ['d', 'legendaria']].map(([id, rareza]) => ({ id, rareza }));
const datos = { v: 1, gen: 4, pp: [], especies: [null, { s: 255, h: [1, 2], n: [], q: [] }, { s: 127, h: [1, 2], n: [], q: [] }] };
const falla = m => { throw new Error(m); };

test('de un cofre salen las pedidas, sin repetir mientras haya otras', () => {
  for (let i = 0; i < 50; i++) assert.equal(new Set(sacarCartas(mazo, 4)).size, 4);
  assert.deepEqual(sacarCartas(mazo.slice(0, 1), 3).map(c => c.id), ['a', 'a', 'a']); assert.deepEqual(sacarCartas([], 3), []);
  assert.deepEqual([0, .5, .6, .85, .999].map(x => sacarCartas(mazo, 1, () => x)[0].id), ['a', 'a', 'b', 'c', 'd']);   // de 18: 10, 5, 2 y 1
});
test('la rareza manda', () => {
  const n = { a: 0, b: 0, c: 0, d: 0 }, total = Object.values(PESOS).reduce((a, b) => a + b); for (let i = 0; i < 18000; i++) n[sacarCartas(mazo, 1)[0].id]++;
  for (const c of mazo) assert.ok(Math.abs(n[c.id] / 18000 - PESOS[c.rareza] / total) < .03, c.rareza);
});
test('la ruleta sale según los pesos, y el wondertrade no devuelve la misma especie', () => {
  const r = [{ id: 1, peso: 1 }, { id: 2, peso: 3 }];
  assert.deepEqual([0, .24, .26, .999].map(x => girarRuleta(r, () => x).id), [1, 1, 2, 2]);
  const d = { especies: [null, ...Array(493).fill({})] }, todas = l => new Set(Array.from({ length: 493 }, (_, i) => especieAlAzar(d, 25, l, () => i / 493)));
  assert.ok(!todas(true).has(25)); assert.ok(todas(true).has(150)); assert.ok(todas(true).has(493)); assert.ok(!todas(false).has(150)); assert.ok(!todas(false).has(493)); assert.ok(todas(false).has(1));
});
test('un premio imposible no se puede guardar, y de lo demás solo queda lo que hace falta', () => {
  const limpia = (e, d = datos) => limpiarEfecto(e, 'hgss', d, falla);
  assert.deepEqual(limpia({ tipo: 'objetos', objetos: [{ n: 17, c: 2, x: 1 }], dinero: 0 }), { tipo: 'objetos', objetos: [{ n: 17, c: 2 }] });
  assert.deepEqual(limpia({ tipo: 'pokemon', especie: 2, nivel: 5, ataques: [1], habilidad: 9, variocolor: false }), { tipo: 'pokemon', especie: 2, nivel: 5 });
  for (const [e, m] of [[{ tipo: 'objetos', objetos: [] }, /algún objeto/], [{ tipo: 'objetos', objetos: [{ n: 450, c: 1 }] }, /no se puede dar/], [{ tipo: 'objetos', objetos: [{ n: 17, c: 1 }, { n: 17, c: 1 }] }, /repetido/],
    [{ tipo: 'pokemon', especie: 1, nivel: 5, sexo: 'm' }, /sexo/], [{ tipo: 'pokemon', especie: 2, nivel: 101 }, /Nivel/], [{ tipo: 'pokemon', especie: 9, nivel: 5 }, /no existe/], [{ tipo: 'vida', cantidad: 0 }, /Vidas/], [{ tipo: 'otra' }, /qué da/]]) assert.throws(() => limpia(e), m);
  for (const tipo of ['pokemon', 'variocolor']) assert.throws(() => limpia({ tipo, especie: 2, nivel: 5 }, null), /datos de la ROM/);
});
test('si en la ROM del jugador esa especie no puede tener el sexo pedido, sale al azar', () => {
  assert.deepEqual(paraEstaRom({ tipo: 'pokemon', especie: 1, nivel: 5, sexo: 'm', perfecto: true }, datos), { especie: 1, nivel: 5, ivs: [31, 31, 31, 31, 31, 31] });
  assert.deepEqual(paraEstaRom({ tipo: 'pokemon', especie: 2, nivel: 5, sexo: 'm' }, datos), { especie: 2, nivel: 5, sexo: 'm' });
});
