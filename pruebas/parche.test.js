import test from 'node:test';
import assert from 'node:assert/strict';
import { crearParche, aplicarParche } from '../docs/js/nucleo/parche.js';

const azar = (n, s) => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) { s = Math.imul(s, 1103515245) + 12345 | 0; b[i] = s >>> 16; } return b; };
const unir = (...l) => Uint8Array.from(l.flatMap(b => [...b]));
const base = azar(200000, 7);
const vuelve = (a, b) => { const p = crearParche(a, b); assert.deepEqual(aplicarParche(a, p), b); return p.length; };

test('reproduce la ROM y solo lleva lo que cambia', () => {
  const nueva = base.slice(); for (let i = 5000; i < 190000; i += 997) nueva[i] ^= 0x5A;
  assert.ok(vuelve(base, nueva) < 186 * 6 + 16);
  assert.ok(vuelve(base, base) < 30);
});
test('encuentra lo que ha cambiado de sitio', () => {
  const nueva = unir(base.subarray(0, 40000), azar(123, 3), base.subarray(120000), base.subarray(40000, 120000));
  assert.ok(vuelve(base, nueva) < 220);
});
test('casos límite: tamaños distintos, vacías, muy cortas y zonas repetidas', () => {
  for (const [a, b] of [[base, base.subarray(0, 777)], [base.subarray(0, 777), base], [new Uint8Array(0), base], [base, new Uint8Array(0)], [azar(31, 1), azar(31, 2)],
    [new Uint8Array(5000), new Uint8Array(90000)], [new Uint8Array(90000).fill(255), unir(azar(70, 4), new Uint8Array(5000).fill(255))], [base, azar(3000, 99)]]) vuelve(a, b.slice());
});
test('un parche dañado o de otra ROM no se aplica', () => {
  const nueva = base.slice(); nueva.fill(1, 500, 900);
  const p = crearParche(base, nueva);
  assert.throws(() => aplicarParche(base.subarray(1), p), /dañado/);
  for (const q of [p.subarray(0, 10), p.subarray(0, p.length - 1), unir(p, [0]), unir([0], p.subarray(1))]) assert.throws(() => aplicarParche(base, q), /dañado/);
});
