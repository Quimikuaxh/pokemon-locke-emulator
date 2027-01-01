// Cartas y premios que vienen de un locke con otro juego.
import test from 'node:test';
import assert from 'node:assert/strict';
import { porAdaptar } from '../docs/js/nucleo/adaptar.js';
import { deArchivo, limpiarPorEntrenador, TODOS_PREMIABLES } from '../servidor/fuente/cartas.ts';

const falla = m => { throw new Error(m); };
const objetos = (...l) => ({ tipo: 'objetos', objetos: l });

test('solo hay que adaptar lo que no vale en el juego nuevo', () => {
  assert.equal(porAdaptar(objetos({ n: 17, c: 5 }, { l: 'mt', c: 1 }), 'bw', 'hgss'), null);
  for (const e of [{ tipo: 'vida', cantidad: 1 }, { tipo: 'ruta' }, { tipo: 'nada' }, { tipo: 'pokemon', azar: true }, { tipo: 'pokemon', especie: 25 }]) assert.equal(porAdaptar(e, 'bw', 'hgss'), null);
  assert.match(porAdaptar({ tipo: 'pokemon', especie: 495 }, 'hgss', 'bw'), /no existe en este juego/); assert.equal(porAdaptar({ tipo: 'pokemon', especie: 495 }, 'bw', 'bw'), null);
  assert.match(porAdaptar({ tipo: 'pokemon', especies: [1, 500] }, 'hgss', 'bw'), /no existe/); assert.match(porAdaptar({ tipo: 'pokemon', especie: 1, objeto: 537 }, 'hgss', 'bw'), /Escama Bella no se puede dar/);
  assert.match(porAdaptar(objetos({ n: 537, c: 1 }), 'hgss', 'bw'), /Escama Bella no se puede dar/);
  assert.match(porAdaptar({ tipo: 'sorteo', efectos: [{ tipo: 'nada' }, objetos({ n: 537, c: 1 })] }, 'hgss', 'bw'), /no se puede dar/);
  assert.equal(porAdaptar(objetos({ n: 537, c: 1 }), null, 'bw'), null);   // sin ROM elegida no se sabe
});
test('una MT concreta se revisa al cambiar de juego, y si está en el mismo no', () => {
  assert.match(porAdaptar(objetos({ n: 351, c: 1 }), 'bw', 'hgss'), /MT24 puede enseñar otro ataque/); assert.equal(porAdaptar(objetos({ n: 351, c: 1 }), 'bw', 'bw'), null);
  assert.match(porAdaptar(objetos({ n: 351, c: 3 }), 'bw', 'bw'), /caben 1/);
});
test('donde no se escribe en la partida, solo valen los premios de vidas y rutas', () => {
  for (const e of [objetos({ l: 'bayas', c: 1 }), { tipo: 'revivir' }, { tipo: 'premios', que: 'intercambios', n: 1 }]) assert.match(porAdaptar(e, 'dp', 'hgss'), /solo funcionan/);
  for (const e of [{ tipo: 'vida', cantidad: 1 }, { tipo: 'ruta' }, { tipo: 'manual' }]) assert.equal(porAdaptar(e, 'dp', 'hgss'), null);
});
test('de un archivo se acepta lo de cualquier juego, comprobado y sin nada de más', () => {
  const c = { id: 9, nombre: 'Bella', texto: '', color: '#aabbcc', rareza: 'rara', activa: true, juego: 'bw', efecto: { ...objetos({ n: 537, c: 1, x: 1 }), y: 2 } };
  assert.deepEqual(deArchivo([c], 'cartas', falla), [{ nombre: 'Bella', texto: '', color: '#aabbcc', rareza: 'rara', activa: true, dibujo: null, juego: 'bw', efecto: objetos({ n: 537, c: 1 }) }]);
  assert.equal(deArchivo([{ ...c, juego: 'otro' }], 'cartas', falla)[0].juego, null);
  assert.deepEqual(deArchivo([{ nombre: 'Nada', color: '#aabbcc', peso: 3, efecto: { tipo: 'nada' } }], 'ruleta', falla)[0], { nombre: 'Nada', color: '#aabbcc', peso: 3, activa: true, juego: null, efecto: { tipo: 'nada' } });
  for (const [x, m] of [[null, /Carta «sin nombre»/], [{ ...c, efecto: objetos({ n: 450, c: 1 }) }, /Carta «Bella».*no se puede dar/], [{ ...c, efecto: { tipo: 'pokemon', especie: 150 } }, /Mewtwo/], [{ ...c, color: 'red' }, /Color/]]) assert.throws(() => deArchivo([x], 'cartas', falla), m);
  assert.throws(() => deArchivo({}, 'cartas', falla), /no es válido/);
});
test('los premios por entrenadores de otro juego se conservan solo si ya estaban o vienen de un archivo', () => {
  const r = [{ e: 'Líder Aloe', que: 'cofres', n: 1, cada: false }];
  assert.throws(() => limpiarPorEntrenador(r, 'hgss', falla), /de este juego/);
  assert.deepEqual(limpiarPorEntrenador(r, 'hgss', falla, ['Líder Aloe']), r); assert.deepEqual(limpiarPorEntrenador(r, 'hgss', falla, TODOS_PREMIABLES), r);
});
