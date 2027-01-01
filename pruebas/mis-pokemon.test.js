// Lo que lee el jugador de sus Pokémon: IV, EV, mote, características y en qué hueco están.
import test from 'node:test';
import assert from 'node:assert/strict';
import { partida, pokemon } from './fabrica.js';
import { analizarPartida, PERFILES } from '../docs/js/nucleo/partida.js';
import { abrirPartida, seis } from '../docs/js/nucleo/premios.js';

const especie = { c: 3, s: 127, a: 70, h: [51, 77, 0], b: [55, 55, 50, 55, 45, 65], n: [1, 33], q: [80, 105, 100] }, DATOS = { v: 2, gen: 4, pp: Array(560).fill(35), especies: [null, ...Array(649).fill(especie)] };
for (const id of ['hgss', 'pt', 'bw', 'b2w2']) test(`${id}: los IV, EV, motes y características se leen igual que en el editor`, () => {
  const gen = PERFILES[id].gen, p = abrirPartida(partida(id, { equipo: [pokemon({ pid: 0x1234567A, especie: 16, gen, exp: 125 })], cajas: [pokemon({ pid: 0x3333, especie: 25, gen, exp: 125 })] }), id), ivs = [31, 0, 15, 31, 7, 1], evs = [252, 4, 0, 252, 0, 2];
  p.editar(DATOS, p.lista()[0].clave, { nivel: 50, ivs, evs, mote: 'Ñoño é.1' }); p.pokemon(DATOS, { especie: 133, nivel: 10 }, 0, undefined, 37);
  const a = analizarPartida(p.cerrar(), id), [m] = a.equipo, suyo = p.lista(DATOS)[0];
  assert.deepEqual([seis(m.ivs), m.ev, m.evs, m.mote, m.nivel], [ivs, evs, 510, 'Ñoño é.1', 50]); assert.equal(m.valores.length, 6); assert.equal(m.valores[0], suyo.psMax);
  assert.deepEqual(a.cajas.map(x => [x.especie, x.caja, x.hueco, x.mote]), [[25, 1, 1, ''], [133, 2, 8, '']]);
});
