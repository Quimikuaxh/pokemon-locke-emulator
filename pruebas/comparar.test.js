// Avisos de partidas manipuladas: tienen que saltar cuando toca y, sobre todo, callar con el juego normal.
import test from 'node:test'; import assert from 'node:assert/strict';
import { analizarPartida } from '../docs/js/nucleo/partida.js';
import { comparar } from '../docs/js/nucleo/comparar.js';
import { partida, pokemon } from './fabrica.js';

const mon = o => pokemon({ pid: 0xAABBCCDD, especie: 155, lugar: 5, nivel: 10, nivelCaptura: 5, ...o });
const leer = d => { const a = analizarPartida(partida('hgss', { tiempo: 3600, ...d }), 'hgss'); assert.ok(a.valida, a.motivo); return a; };
const avisos = (antes, ahora, { objetos = {}, medallas = 0 } = {}) => comparar(antes && leer(antes), leer(ahora), { objetos, medallas });
const nada = {};

test('el juego normal no da avisos', () => {
  assert.deepEqual(avisos(null, { equipo: [mon()], mochila: { 4: 5 } }), nada);
  // Sube de nivel, evoluciona y entrena
  assert.deepEqual(avisos({ equipo: [mon()] }, { equipo: [mon({ nivel: 14, especie: 156, evs: [252, 252, 6] })], tiempo: 7200 }), nada);
  // Objetos encontrados, gastados, puestos, quitados y guardados en una caja con su Pokémon
  assert.deepEqual(avisos({ equipo: [mon()], mochila: { 4: 5, 17: 2 } }, { equipo: [mon()], mochila: { 4: 8, 17: 1 } }, { objetos: { 4: 3 } }), nada);
  assert.deepEqual(avisos({ equipo: [mon()], mochila: { 17: 2 } }, { equipo: [mon({ objeto: 17 })], mochila: { 17: 1 } }), nada);
  assert.deepEqual(avisos({ equipo: [mon({ objeto: 17 })], mochila: { 17: 1 } }, { equipo: [mon()], mochila: { 17: 2 } }), nada);
  assert.deepEqual(avisos({ equipo: [mon({ objeto: 17 })], mochila: {} }, { equipo: [mon({ pid: 7 })], cajas: [mon({ objeto: 17 })], mochila: {} }), nada);
  // Un salvaje recién capturado que traía un objeto, puesto o ya en la mochila
  assert.deepEqual(avisos({ equipo: [mon()], mochila: {} }, { equipo: [mon(), mon({ pid: 7, objeto: 155 })], mochila: {} }), nada);
  assert.deepEqual(avisos({ equipo: [mon()], mochila: {} }, { equipo: [mon(), mon({ pid: 7 })], mochila: { 155: 1 } }), nada);
  // Medalla vista en directo
  assert.deepEqual(avisos({ medallas: 1 }, { medallas: 3 }, { medallas: 1 }), nada);
  // Un huevo que eclosiona cambia de lugar, y no es un Pokémon cambiado
  assert.deepEqual(avisos({ equipo: [mon({ huevo: true, lugar: 1 })] }, { equipo: [mon({ lugar: 9 })] }), nada);
});

test('avisa de lo que el juego no permite', () => {
  const antes = { equipo: [mon()], mochila: { 4: 5 } };
  assert.deepEqual(avisos(antes, { equipo: [mon({ ivs: 0x3FFFFFFF })], mochila: { 4: 5 } }), { pokemon_cambiado: ['Cyndaquil'] });
  assert.deepEqual(avisos(antes, { equipo: [mon({ nivel: 8 })], mochila: { 4: 5 } }), { pokemon_cambiado: ['Cyndaquil'] });
  assert.deepEqual(avisos(null, { equipo: [mon({ evs: [252, 252, 252] })] }), { pokemon_imposible: ['Cyndaquil'] });
  assert.deepEqual(avisos(antes, { equipo: [mon({ nivel: 60 })], mochila: { 4: 5 }, tiempo: 3900 }), { niveles_rapidos: ['Cyndaquil'] });
  assert.deepEqual(avisos({ medallas: 1 }, { medallas: 3 }), { medalla_sin_ver: [] });
  assert.deepEqual(avisos(antes, { equipo: [mon()], mochila: { 4: 10, 1: 99 } }, { objetos: { 4: 5 } }), { objetos_sin_ver: ['Master Ball ×99'] });
});
