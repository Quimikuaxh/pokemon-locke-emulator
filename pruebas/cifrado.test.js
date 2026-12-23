import test from 'node:test'; import assert from 'node:assert/strict';
import { crearPar, llaveDeSesion, entregarLlave, recibirLlave, cifrar, descifrar, aB64, deB64 } from '../docs/js/nucleo/cifrado.js';

const SESION = crypto.randomUUID(), datos = crypto.getRandomValues(new Uint8Array(60000));
async function entrar(sesion = SESION) {
  const par = await crearPar(), servidor = await llaveDeSesion('secreta', sesion);
  return { par, servidor, entrega: await entregarLlave(servidor, par.publica, sesion) };
}

test('la partida va y vuelve cifrada', async () => {
  const { par, servidor, entrega } = await entrar(), web = await recibirLlave(par.privada, entrega, SESION);
  assert.deepEqual(await descifrar(web, await cifrar(servidor, datos, SESION, 'bajar'), SESION, 'bajar'), datos);
  // En otra petición el servidor vuelve a calcular la llave, no la recuerda
  const subida = await cifrar(web, datos, SESION, 'subir');
  assert.deepEqual(await descifrar(await llaveDeSesion('secreta', SESION), subida, SESION, 'subir'), datos);
  assert.notEqual(subida, await cifrar(web, datos, SESION, 'subir'));
});
test('la llave del navegador no se puede sacar', async () => {
  const { par, entrega } = await entrar(), web = await recibirLlave(par.privada, entrega, SESION);
  assert.equal(web.extractable, false); assert.equal(par.privada.extractable, false);
  await assert.rejects(crypto.subtle.exportKey('raw', web));
});
test('no vale para otra sesión, otro sentido, otra clave ni si se toca', async () => {
  const { par, servidor, entrega } = await entrar(), otra = crypto.randomUUID(), c = await cifrar(servidor, datos, SESION, 'bajar');
  await assert.rejects(descifrar(servidor, c, SESION, 'subir'));
  await assert.rejects(descifrar(servidor, c, otra, 'bajar'));
  await assert.rejects(descifrar(await llaveDeSesion('secreta', otra), c, SESION, 'bajar'));
  await assert.rejects(descifrar(await llaveDeSesion('otra', SESION), c, SESION, 'bajar'));
  const b = deB64(c); b[500] ^= 1; await assert.rejects(descifrar(servidor, aB64(b), SESION, 'bajar'));
  await assert.rejects(recibirLlave((await crearPar()).privada, entrega, SESION));
  await assert.rejects(recibirLlave(par.privada, entrega, otra));
  assert.throws(() => llaveDeSesion('', SESION));
});
