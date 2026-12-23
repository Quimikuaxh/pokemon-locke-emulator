import { test, expect, abrir, jugar, elegirRom, esperarJuego } from './apoyo.js';
import { partida, pokemon } from '../pruebas/fabrica.js';

const SAVE = Buffer.from(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7, habilidad: 66, nivel: 14 })], medallas: 1, tiempo: 5400 }));

/** Apunta lo que se ve en la pestaña Red: lo enviado y lo recibido del servidor. */
const espiarRed = page => page.evaluate(() => {
  const f = window.fetch; window.red = [];
  window.fetch = async (u, o) => { const r = await f(u, o); if (o?.body) red.push({ ...JSON.parse(o.body), respuesta: await r.clone().json() }); return r; };
});
/** Emulador de mentira: así se comprueba la página sin depender de que un juego guarde. `guardar(save)` hace de guardado del juego. */
const falso = page => page.route('**/js/emulador.js', r => r.fulfill({ contentType: 'text/javascript', body: `
  export async function arrancar({ partida }) {
    let save = partida; window.falso = { recibida: partida, guardar: s => { save = s; } };
    return { emu: { paused: false }, ram: () => null, partida: () => save, pausar() {}, volumen: () => 0.5, abrirControles() {}, enfocar() {}, pulsar() {} };
  }` }));
const gzip = b64 => b64.startsWith('H4sI') || Buffer.from(b64, 'base64').subarray(12, 14).equals(Buffer.from([0x1F, 0x8B]));

test('la partida se guarda y vuelve, y por la red solo pasa cifrada @humo', async ({ page }) => {
  await falso(page);
  await abrir(page);
  await espiarRed(page);
  await elegirRom(page);
  await esperarJuego(page);
  await page.evaluate(b => falso.guardar(Uint8Array.from(atob(b), c => c.charCodeAt(0))), SAVE.toString('base64'));
  await expect(page.locator('.mando .estado').first()).toContainText('Partida guardada en el servidor', { timeout: 20_000 });
  const enviada = await page.evaluate(() => red.find(x => x.accion === 'guardar').datos);
  expect(enviada.length).toBeGreaterThan(100);
  expect(gzip(enviada)).toBe(false);

  await abrir(page);
  await espiarRed(page);
  await elegirRom(page);
  await esperarJuego(page);
  await expect(page.locator('.mando .estado').first()).toContainText('Partida cargada');
  const recibida = await page.evaluate(() => red.find(x => x.accion === 'iniciar').respuesta.partida);
  expect(gzip(recibida)).toBe(false);
  const cargada = await page.evaluate(() => { let s = ''; for (const x of falso.recibida) s += String.fromCharCode(x); return btoa(s); });
  expect(Buffer.from(cargada, 'base64').equals(SAVE)).toBe(true);

  await page.goto('/admin.html');
  await expect(page.getByRole('row', { name: /Cyndaquil 14/ })).toBeVisible();
});

test('el servidor no acepta partidas sin cifrar ni de otra sesión', async ({ page }) => {
  await jugar(page);
  const r = await page.evaluate(async b => {
    const { llamar } = await import('/js/api.js'), c = await import('/js/nucleo/cifrado.js');
    const gz = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b), x => x.charCodeAt(0))]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    const entrar = async () => { const par = await c.crearPar(), rom = (await (await import('/js/api.js')).sb.from('config').select('*').single()).data.rom_sha256, p = await llamar('iniciar', { rom, publica: par.publica }); return { id: p.sesion, llave: await c.recibirLlave(par.privada, p.entrega, p.sesion) }; };
    const una = await entrar(), dos = await entrar();
    const prueba = datos => llamar('guardar', { sesion: dos.id, eventos: [], datos }).then(() => 'bien', e => e.codigo);
    return [await prueba(c.aB64(gz)), await prueba(await c.cifrar(una.llave, gz, una.id, 'subir')), await prueba(await c.cifrar(dos.llave, gz, dos.id, 'subir')),
      await llamar('iniciar', { rom: 'x' }).then(() => 'bien', e => e.message)];
  }, SAVE.toString('base64'));
  expect(r).toEqual(['invalida', 'invalida', 'bien', 'La página está anticuada. Recárgala para jugar.']);
});

test('la página no deja nada del emulador en las variables globales', async ({ page }) => {
  await abrir(page);
  const antes = await page.evaluate(() => Object.getOwnPropertyNames(window));
  await jugar(page);
  // Lo único nuevo: el enganche de las ventanitas, nuestro sustituto de MediaRecorder donde no existe, y restos sin valor que el navegador no deja borrar
  expect(await page.evaluate(antes => Object.getOwnPropertyNames(window).filter(k => !antes.includes(k) && window[k] !== undefined && k !== 'MediaRecorder'), antes)).toEqual(['__xd']);
});
