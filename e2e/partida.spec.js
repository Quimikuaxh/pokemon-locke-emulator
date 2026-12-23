import { test, expect, abrir, jugar, elegirRom, esperarJuego } from './apoyo.js';
import { PERFILES } from '../docs/js/nucleo/partida.js';
import { nombreLugar } from '../docs/js/nucleo/pk.js';
import { partida, pokemon, general } from '../pruebas/fabrica.js';

const { zonas, salvajes } = PERFILES.hgss, mapaDe = n => zonas.findIndex((l, i) => nombreLugar(l, 4) === n && salvajes.has(i));
const R29 = mapaDe('Ruta 29'), R30 = mapaDe('Ruta 30');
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
    return { emu: { paused: false }, ram: () => window.falso.ram?.slice() ?? null, partida: () => save, pausar() {}, volumen: () => 0.5, abrirControles() {}, enfocar() {}, pulsar() {} };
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

test('avisa al entrar en una ruta donde aún se puede capturar, y no después del primer salvaje', async ({ page }) => {
  const equipo = [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })];
  let tiempo = 100;
  const poner = (mapa, salvaje) => { const ram = new Uint8Array(0x60000); general(ram, 0x10000, 'hgss', { equipo, mapa, mochila: { 4: 5 }, tiempo: tiempo++ });
    if (salvaje) ram.set(pokemon({ pid: 77, especie: 16, nivel: 3 }), 0x40000);
    return page.evaluate(b => { falso.ram = Uint8Array.from(atob(b), c => c.charCodeAt(0)); }, Buffer.from(ram).toString('base64')); };
  const entrar = async () => { await abrir(page); await elegirRom(page); await esperarJuego(page); };
  const aviso = page.locator('.ventanita', { hasText: 'Ruta 29' });
  await falso(page);
  await entrar();
  await poner(R29);
  await expect(aviso).toContainText('puedes capturar');
  if (process.env.CAPTURAS) await page.addStyleTag({ content: '#juego{background:linear-gradient(135deg,#fff,#9ad67a,#fff)!important}' });
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 800, 'esc'], [360, 740, 'mov'], [667, 331, 'tum']]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/a-${n}.png` }); }
  await poner(R29, true);
  await page.waitForTimeout(4000);   // dos lecturas de memoria para darlo por cierto
  await expect.poll(() => page.evaluate(() => __xd.estado().cola), { timeout: 20_000 }).toBe(0);

  await entrar();
  await poner(R29);
  await page.waitForTimeout(5000);
  await expect(aviso).toHaveCount(0);
  await poner(R30);
  await expect(page.locator('.ventanita', { hasText: 'Ruta 30' })).toBeVisible();
});

test('salir sin guardar avisa a los administradores cuando el jugador vuelve', async ({ page }) => {
  await jugar(page);
  await page.evaluate(async save => {
    const { llamar, sb } = await import('/js/api.js'), { crearPar, recibirLlave, cifrar } = await import('/js/nucleo/cifrado.js');
    const rom = (await sb.from('config').select('*').single()).data.rom_sha256;
    const entrar = async () => { const par = await crearPar(), p = await llamar('iniciar', { rom, publica: par.publica }); return { ...p, llave: await recibirLlave(par.privada, p.entrega, p.sesion) }; };
    const e = (tipo, datos = {}) => ({ uid: crypto.randomUUID(), tipo, datos, momento: new Date().toISOString() });
    const bicho = { clave: '00000001-00000002', especie: 16, nivel: 3, lugar: 126, gen: 4 }, avisos = async () => (await sb.from('eventos').select('*').eq('tipo', 'sin_guardar')).data.map(x => x.datos);
    const guardar = async p => { const gz = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(save), c => c.charCodeAt(0))]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
      await llamar('guardar', { sesion: p.sesion, tiempo: 5400, eventos: [], datos: await cifrar(p.llave, gz, p.sesion, 'subir') }); };
    const pasos = window.pasos = [], apuntar = async () => pasos.push((await avisos()).length);
    let p = await entrar(); await llamar('latido', { sesion: p.sesion, tiempo: 20, eventos: [] });
    p = await entrar(); await apuntar();                                   // 20 segundos y nada registrado: no avisa
    await llamar('latido', { sesion: p.sesion, tiempo: 5000, eventos: [e('salvaje', bicho)] }); await guardar(p);
    await llamar('cerrar', { sesion: p.sesion, tiempo: 5430, eventos: [] });
    p = await entrar(); await apuntar();                                   // guardó y salió: no avisa
    await llamar('latido', { sesion: p.sesion, tiempo: 9000, eventos: [e('captura', bicho), e('reinicio', { tiempo_antes: 9000, tiempo_ahora: 5400 })] });
    await llamar('cerrar', { sesion: p.sesion, tiempo: null, eventos: [] });
    p = await entrar(); await apuntar();                                   // lo perdido fue un reinicio, que ya tiene su línea
    await llamar('latido', { sesion: p.sesion, tiempo: 6120, eventos: [e('salvaje', bicho), e('captura', bicho), e('combate', { rivales: [{ especie: 19, nivel: 4 }], lugar: 126, gen: 4 })] });
    await llamar('cerrar', { sesion: p.sesion, tiempo: 6180, eventos: [] });
    p = await entrar(); await apuntar();
    p = await entrar(); await apuntar();                                   // no se repite
  }, SAVE.toString('base64'));
  expect(await page.evaluate(() => pasos)).toEqual([0, 0, 0, 1, 1]);
  await page.goto('/admin.html');
  const fila = page.getByRole('row', { name: /Salió sin guardar/ });
  await expect(fila).toContainText('Perdió 13 min de juego: 1 captura, 1 encuentro salvaje, 1 combate con entrenador. Esa vez, lo cerró el jugador');
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 800, 'esc'], [390, 844, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await fila.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${process.env.CAPTURAS}/s-${n}.png` }); }
  await page.getByLabel('Mostrar').selectOption('sesiones');
  await expect(fila).toBeVisible();
});

test('la página envía el tiempo de juego que ve en la consola', async ({ page }) => {
  await falso(page);
  await abrir(page);
  await espiarRed(page);
  await elegirRom(page);
  await esperarJuego(page);
  const ram = new Uint8Array(0x60000); general(ram, 0x10000, 'hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], mapa: R29, tiempo: 777 });
  await page.evaluate(b => { falso.ram = Uint8Array.from(atob(b), c => c.charCodeAt(0)); }, Buffer.from(ram).toString('base64'));
  await expect.poll(() => page.evaluate(() => red.find(x => x.accion === 'latido')?.tiempo), { timeout: 20_000 }).toBe(777);
});
