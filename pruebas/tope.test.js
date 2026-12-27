import test from 'node:test'; import assert from 'node:assert/strict';
import { pokemon, general, rivalHGSS } from './fabrica.js';
import { conEntrenadores, juegoDePrueba } from './juego-de-prueba.js';
import { leerNiveles } from '../docs/js/nucleo/rom.js';
import { conTope, topeDe } from '../docs/js/nucleo/tope.js';
import { escanear } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';

// Niveles inventados. Fredo, Yasmina y Aníbal: 32, 33 y 34
const N = { 20: 13, 21: 17, 30: 20, 31: 25, 32: 31, 33: 35, 34: 33, 35: 40, 245: 42, 247: 44, 418: 46, 246: 47, 244: 50, 253: 54, 254: 55, 255: 53, 256: 56, 257: 50, 258: 58, 259: 59, 261: 60 };
const T = (insignias, quienes, liga = false) => { const t = topeDe(N, { perfil: 'hgss', insignias, liga }, quienes); return t && [t.nivel, t.de]; };

test('el nivel de cada entrenador sale de la ROM, tenga o no ataques y objetos propios', () => {
  for (const o of [{}, { ataques: true }, { objeto: true }, { ataques: true, objeto: true }])
    assert.deepEqual(leerNiveles(conEntrenadores({ 20: [9, 13, 11], 21: [15, 17, 15, 14, 12, 16] }, o), 'hgss', [20, 21, 30]), { 20: 13, 21: 17 });
  assert.deepEqual(leerNiveles(conEntrenadores({ 20: [9, 130], 21: [15] }), 'hgss', [20, 21]), { 21: 15 });   // el que no cuadra no sale
  assert.throws(() => leerNiveles(juegoDePrueba(), 'hgss', [20]));
  assert.deepEqual(leerNiveles(juegoDePrueba(), 'pt', conTope('pt')), {});
});

test('el level cap es el del próximo líder', () => {
  assert.deepEqual(T(0), [13, 20]); assert.deepEqual(T(1), [17, 21]); assert.deepEqual(T(0b111), [25, 31]);
  assert.equal(topeDe(null, { perfil: 'hgss' }), null); assert.equal(topeDe({}, { perfil: 'hgss' }), null); assert.equal(topeDe(N, { perfil: 'pt' }), null);
});

test('con varios líderes a la vez, el suyo contra cada uno y el más alto en lo demás', () => {
  assert.deepEqual(T(0xF), [35, 33]); assert.deepEqual(T(0xF, [32]), [31, 32]); assert.deepEqual(T(0xF, [34]), [33, 34]); assert.deepEqual(T(0xF, [99]), [35, 33]);
  // La medalla de Yasmina es la sexta: ganada, el máximo no baja mientras queden los otros
  assert.deepEqual(T(0xF | 1 << 5), [35, 33]); assert.deepEqual(T(0xF | 1 << 5, [32]), [31, 32]);
  assert.deepEqual(T(0x7F), [40, 35]);
});

test('liga combate a combate, y después Kanto y nada más', () => {
  assert.deepEqual(T(0xFF), [42, 245]); assert.deepEqual(T(0xFF, [418]), [46, 418]); assert.deepEqual(T(0xFF, [244]), [50, 244]);
  assert.deepEqual(T(0xFF, [], true), [59, 259]); assert.deepEqual(T(0xFF, [257], true), [50, 257]); assert.deepEqual(T(0x7FFF, [], true), [60, 261]);
  assert.equal(T(0xFFFF, [], true), null);
});

test('Negro/Blanco: líderes que comparten medalla, Alto Mando en cualquier orden, y N solo tiene el suyo en la liga', () => {
  const B = { 11: 14, 12: 14, 13: 14, 21: 20, 64: 11, 132: 43, 133: 43, 218: 52, 228: 48, 229: 50, 230: 48, 231: 48, 232: 54 };
  const t = (n, quienes, liga = false) => topeDe(B, { perfil: 'bw', insignias: n << 16, liga }, quienes);
  assert.equal(t(0).nivel, 14); assert.equal(t(1).nivel, 20); assert.equal(t(1, [64]).nivel, 20); assert.equal(t(0x7F, [133]).de, 133);
  assert.equal(t(0xFF).nivel, 50); assert.equal(t(0xFF, [228]).nivel, 48); assert.equal(t(0xFF, [218]).nivel, 52); assert.equal(t(0xFF, [232]).nivel, 54); assert.equal(t(0xFF, [], true), null);
});

const mio = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 155, lugar: 5, nivel: 14, ...o }), otro = pokemon({ pid: 0x99, especie: 16, lugar: 5 });
const rival = pid => pokemon({ pid, tid: 777, especie: 16, nivel: 9 }), salvaje = pid => pokemon({ pid, especie: 19, nivel: 3 });
function juego(opciones = {}) {
  const suc = [], est = { tiempo: 100, mapa: 5, x: 3, y: 3 }, r = new Rastreador({ propios: ['otro'], topes: N, emitir: (t, d) => suc.push([t, d]), ...opciones });
  const paso = (n = 1, equipo = [mio(), otro], copias = []) => { for (let i = 0; i < n; i++) { est.tiempo++; const ram = new Uint8Array(0x60000); general(ram, 0x10000, 'hgss', { equipo, ...est }); copias.forEach((m, k) => ram.set(m, 0x40000 + k * 0x400)); r.leer(escanear(ram, 'hgss')); } };
  return { est, r, paso, pasados: () => suc.filter(s => s[0] === 'sobrenivel').map(s => s[1]) };
}

test('avisa en pleno combate, una vez, y otra en el siguiente', () => {
  const j = juego(); j.paso(3); j.paso(4, undefined, [mio(), rival(1)]); assert.equal(j.pasados().length, 0);   // aún no ha hecho nada
  j.paso(3, undefined, [mio({ pp: 34 }), rival(1)]);
  assert.equal(j.pasados().length, 1); const { nivel, tope, de, especie } = j.pasados()[0]; assert.deepEqual({ nivel, tope, de, especie }, { nivel: 14, tope: 13, de: 20, especie: 155 });
  // La partida lo recoge al acabar, aunque se tarde en cerrar los mensajes: es el mismo combate
  j.paso(12, undefined, [mio({ pp: 34 })]); j.paso(3, [mio({ pp: 34, ps: 12 }), otro]); j.est.x++; j.paso(8, [mio({ pp: 34, ps: 12 }), otro]); assert.equal(j.pasados().length, 1);
  j.paso(4, [mio({ pp: 34, ps: 12 }), otro], [salvaje(5)]); j.paso(2, [mio({ pp: 33, ps: 12 }), otro]); assert.equal(j.pasados().length, 2);
});

test('avisa al acabar si no se vio antes, y también si cae', () => {
  let j = juego(); j.paso(3); j.paso(4, undefined, [salvaje(5)]); j.paso(2, [mio({ pp: 30 }), otro]); assert.equal(j.pasados().length, 1);
  j = juego(); j.paso(3); j.paso(4, undefined, [rival(1), mio()]); j.paso(3, undefined, [rival(1), mio({ ps: 0 })]); assert.equal(j.pasados().length, 1);
});

test('subir de nivel en el combate no cuenta, y en el siguiente sí', () => {
  const j = juego(), a = [mio({ nivel: 13 }), otro], b = [mio({ nivel: 15, pp: 30 }), otro];
  j.paso(3, a); j.paso(4, a, [mio({ nivel: 13 }), rival(1)]); j.paso(3, a, [mio({ nivel: 15, pp: 30 }), rival(1)]); j.paso(3, b); j.est.x++; j.paso(8, b); assert.equal(j.pasados().length, 0);
  j.paso(4, b, [rival(2)]); j.paso(2, [mio({ nivel: 15, pp: 29 }), otro]); assert.equal(j.pasados().length, 1);
});

test('contra un líder manda el suyo, y su medalla no cambia el del combate en que se gana', () => {
  // A nivel 33: vale en general (35, Yasmina) y contra Aníbal (33), pero no contra Fredo (31)
  for (const [quien, veces] of [[32, 1], [34, 0], [99, 0]]) {
    const j = juego(), a = [mio({ nivel: 33 }), otro], b = [mio({ nivel: 33, pp: 30 }), otro]; j.est.medallas = 0xF;
    j.paso(3, a); j.paso(4, a, [rival(1), rivalHGSS(quien)]); j.paso(2, b); assert.equal(j.pasados().length, veces, String(quien));
  }
  const j = juego(); j.paso(3); j.paso(4, undefined, [rival(1), rivalHGSS(20)]); j.est.medallas = 1; j.paso(2, [mio({ pp: 30 }), otro]);
  assert.equal(j.pasados()[0].tope, 13);
});

test('no avisa: en el máximo justo, sin pelear, curarse, veneno, copias viejas, reinicio o sin los datos de la ROM', () => {
  let j = juego(); j.paso(3, [mio({ nivel: 13 }), otro]); j.paso(4, [mio({ nivel: 13 }), otro], [rival(1)]); j.paso(3, [mio({ nivel: 13, pp: 30 }), otro]); assert.equal(j.pasados().length, 0);
  j = juego(); j.paso(3); j.paso(8, undefined, [mio(), rival(1)]); j.est.x++; j.paso(8); assert.equal(j.pasados().length, 0);
  j = juego(); j.paso(3, [mio({ pp: 10, ps: 5 }), otro]); j.paso(3); assert.equal(j.pasados().length, 0);
  j = juego(); j.paso(3, [mio({ estado: 8 }), otro]); j.paso(3, [mio({ ps: 15, estado: 8 }), otro]); assert.equal(j.pasados().length, 0);
  const gastado = [mio({ pp: 20, ps: 9 }), otro]; j = juego(); j.paso(3, gastado, [mio()]); j.paso(3, gastado, [mio(), rival(1)]); j.paso(3, gastado, [mio({ pp: 20, ps: 9 }), rival(1)]); assert.equal(j.pasados().length, 0);
  j = juego(); j.paso(3); j.est.tiempo = 10; j.paso(3, [mio({ pp: 20 }), otro]); assert.equal(j.pasados().length, 0);
  j = juego({ topes: null }); j.paso(3); j.paso(4, undefined, [rival(1)]); j.paso(3, [mio({ pp: 30 }), otro]); assert.equal(j.pasados().length, 0);
});

test('el que se enseña: el de la partida, y en un combate el que manda en él', () => {
  const j = juego(); assert.equal(j.r.tope, undefined);   // aún sin partida
  j.paso(3); assert.deepEqual(j.r.tope, { nivel: 13, de: 20 });
  j.paso(4, undefined, [mio(), rival(1)]); assert.deepEqual(j.r.tope, { nivel: 13, de: 20 });
  assert.equal(juego({ topes: null }).r.tope, undefined); const s = juego({ topes: null }); s.paso(3); assert.equal(s.r.tope, null);
});
