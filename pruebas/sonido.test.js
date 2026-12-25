import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSonido, fundirBucle } from '../docs/js/sonido.js';

const caja = {}; globalThis.localStorage = { getItem: k => caja[k] ?? null, setItem: (k, v) => { caja[k] = v; } };
const espera = () => new Promise(r => setTimeout(r, 5));
/** Un AudioContext de mentira que apunta lo que se le pide. */
function banco() {
  const hecho = [], pedidos = [], param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime(v) { hecho.push('gana ' + v); } }), nodo = x => ({ connect() {}, gain: param(), frequency: param(), start() { hecho.push(x + (this.loop ? ' en bucle' : '')); }, stop() {} });
  class Contexto { currentTime = 1; destination = {}; createGain() { return nodo('gain'); } createBufferSource() { return nodo('suena'); } createOscillator() { return nodo('clic'); }
    async decodeAudioData() { return { duration: 3, numberOfChannels: 0, sampleRate: 48000, length: 48000 * 46 }; } async suspend() { hecho.push('calla'); } async resume() { hecho.push('sigue'); } async close() { hecho.push('fin'); } }
  const hoja = Object.assign(new EventTarget(), { hidden: false }), pedir = async u => { pedidos.push(u); return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }; };
  return { hecho, pedidos, hoja, opciones: { base: 'b/', Contexto, pedir, hoja } };
}

test('suena en bucle, se calla con el botón o al ocultar la página, y lo recuerda', async () => {
  const b = banco(), s = abrirSonido(b.opciones); await espera();
  assert.deepEqual(b.pedidos, ['b/premio.m4a', 'b/casino.m4a']); assert.deepEqual(b.hecho, ['suena en bucle']);
  b.hoja.hidden = true; b.hoja.dispatchEvent(new Event('visibilitychange')); b.hoja.hidden = false; b.hoja.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(b.hecho.slice(1), ['calla', 'sigue']);
  assert.equal(s.alternar(), false); s.clic(); await s.premio(); assert.deepEqual(b.hecho.slice(3), ['calla']);
  const otro = banco(), t = abrirSonido(otro.opciones); await espera();
  assert.equal(t.activo, false); assert.deepEqual(otro.pedidos, []);
  t.alternar(); await espera(); assert.deepEqual(otro.hecho, ['suena en bucle']); await t.premio(); assert.equal(otro.hecho[1], 'suena');
  s.cerrar(); t.cerrar();
});

test('sin archivos, sin Web Audio o si falla la descarga, se queda mudo sin fallar', async () => {
  caja['xd-sonido'] = 'si'; const b = banco(), avisar = console.warn; console.warn = () => {};
  for (const o of [{ base: '' }, { Contexto: undefined }, { pedir: async () => ({ ok: false }) }, { pedir: async () => { throw new Error('red'); } }]) { const s = abrirSonido({ ...b.opciones, ...o }); await espera(); s.clic(); await s.premio(); s.cerrar(); }
  console.warn = avisar; assert.ok(!b.hecho.some(x => x.startsWith('suena')));
});

test('el final del bucle acaba igual que lo que hay antes de su principio', () => {
  const d = Float32Array.from({ length: 1000 }, (_, i) => i); fundirBucle({ sampleRate: 1000, length: 1000, numberOfChannels: 1, getChannelData: () => d }, [.1, .9]);
  assert.equal(d[859], 859); assert.equal(d[860], 860); assert.ok(Math.abs(d[899] - 119) < 25); assert.equal(d[900], 900);
});
