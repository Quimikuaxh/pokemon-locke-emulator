// Lo que enseña el overlay de OBS y las imágenes que admite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { equipoDe, limpiarFondo, limpiarImagen, MAX_FONDO } from '../servidor/fuente/overlay.ts';
import { ANCHO, ALTO, ZONAS } from '../docs/js/plantilla.js';

test('del equipo solo sale lo que se dibuja, y nunca más de seis', () => {
  const m = { clave: 'a', especie: 155, nivel: 12, ps: 20, tid: 1234, ivs: [31] };
  assert.deepEqual(equipoDe([m, { ...m, ps: 0 }, { ...m, clave: 'b', variocolor: true }, { ...m, esHuevo: true }], new Set(['b'])),
    [{ especie: 155, nombre: 'Cyndaquil', nivel: 12 }, { especie: 155, nombre: 'Cyndaquil', nivel: 12, caido: true }, { especie: 155, nombre: 'Cyndaquil', nivel: 12, variocolor: true, caido: true }, { huevo: true }]);
  assert.equal(equipoDe(Array(9).fill(m)).length, 6);
  assert.deepEqual(equipoDe([null, 3, { especie: '<b>', nivel: 5 }, { especie: 9999 }]), []); assert.deepEqual(equipoDe('x'), []);
});
test('como imagen solo vale un PNG o un WebP', () => {
  const falla = m => { throw new Error(m); }, url = (tipo, b) => `data:image/${tipo};base64,${Buffer.from(b, 'latin1').toString('base64')}`;
  const png = url('png', '\x89PNG\r\n\x1a\n' + 'x'.repeat(30)), webp = url('webp', 'RIFF1234WEBPVP8 ' + 'x'.repeat(30));
  assert.equal(limpiarFondo(png, falla), png); assert.equal(limpiarFondo(webp, falla), webp);
  for (const x of [undefined, {}, 'https://x.es/a.png', url('svg+xml', '<svg/>'), url('png', '<html>' + 'x'.repeat(30)), png + '"', 'data:image/png;base64,' + 'A'.repeat(MAX_FONDO)]) assert.throws(() => limpiarFondo(x, falla), /imagen/);
});
test('ninguna zona de la plantilla se sale ni pisa a otra', () => {
  for (const { pokemon, ...z } of Object.values(ZONAS)) {
    const l = [...Object.values(z), ...pokemon]; assert.equal(pokemon.length, 6);
    l.forEach((a, i) => { assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= ANCHO && a.y + a.h <= ALTO); for (const b of l.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y); });
    assert.equal(z.juego.w / z.juego.h, 2 / 3);
  }
});

test('las imágenes de las cartas: también JPEG, y solo si lo son de verdad', () => {
  const falla = m => { throw new Error(m); }, url = (tipo, b) => `data:image/${tipo};base64,` + Buffer.from(b).toString('base64'), jpeg = url('jpeg', [0xFF, 0xD8, 0xFF, 0xE0, ...Array(30).fill(1)]);
  assert.equal(limpiarImagen(jpeg, ['webp', 'jpeg'], 2e5, falla), jpeg);
  for (const x of [url('jpeg', '<svg>' + 'x'.repeat(30)), url('gif', 'GIF89a' + 'x'.repeat(30)), 'data:image/constructor;base64,AAAA', jpeg + '"', jpeg + 'A'.repeat(2e5)]) assert.throws(() => limpiarImagen(x, ['webp', 'jpeg'], 2e5, falla), /imagen/);
  assert.throws(() => limpiarFondo(jpeg, falla), /imagen/);
});
