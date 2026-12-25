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
const falso = page => page.route('**/js/emulador.js*', r => r.fulfill({ contentType: 'text/javascript', body: `
  export async function arrancar({ partida }) {
    let save = partida; window.falso = { recibida: partida, guardar: s => { save = s; } };
    return { emu: { paused: false }, ram: () => window.falso.ram?.slice() ?? null, partida: () => save, pausar() {}, turbo() {}, volumen: () => 0.5, abrirControles() {}, enfocar() {}, pulsar() {} };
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
  await expect(aviso).toBeVisible();   // el recordatorio sigue mientras dura el encuentro
  await poner(R30);
  await expect(aviso).toHaveCount(0);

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

const poner = (page, b) => page.evaluate(x => falso.guardar(Uint8Array.from(atob(x), c => c.charCodeAt(0))), Buffer.from(b).toString('base64'));
const entrar = async page => { await abrir(page); await elegirRom(page); await esperarJuego(page); };

test('una partida a medio guardar no se envía hasta que el juego termina', async ({ page }) => {
  await falso(page);
  await entrar(page);
  await espiarRed(page);
  const estado = page.locator('.mando .estado').first(), P = PERFILES.hgss, medias = new Uint8Array(0x80000).fill(0xFF);
  medias.set(SAVE.subarray(0, P.alm + P.almTam - 0x10));   // falta el cierre de las cajas
  await poner(page, medias);
  await expect(estado).toHaveText('El juego está guardando. No cierres la página.');
  await page.waitForTimeout(6000);
  expect(await page.evaluate(() => red.some(x => x.accion === 'guardar'))).toBe(false);
  await poner(page, SAVE);
  await expect(estado).toContainText('Partida guardada en el servidor', { timeout: 20_000 });
});

test('borrar la partida: el jugador la suya y el administrador cualquiera', async ({ page }) => {
  page.on('dialog', d => d.accept());
  await falso(page);
  const estado = page.locator('.mando .estado').first(), borrar = page.getByRole('button', { name: 'Borrar mi partida' });
  const guardar = async () => { await entrar(page); await expect(estado).toContainText('Partida nueva'); await poner(page, SAVE); await expect(estado).toContainText('Partida guardada en el servidor', { timeout: 20_000 }); };
  await abrir(page); await borrar.click();
  await expect(page.getByRole('alert')).toHaveText('No hay ninguna partida guardada.');
  await guardar();
  await abrir(page);
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 800, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/b-${n}.png` }); }
  await borrar.click();
  await expect(page.getByText('Partida borrada')).toBeVisible();
  await guardar();
  await page.goto('/admin.html');
  await expect(page.getByRole('row', { name: /La borró el propio jugador. Tenía 1:30 jugadas y 1 medalla/ })).toBeVisible();
  await page.getByRole('tab', { name: 'Jugadores' }).click();
  await page.getByRole('button', { name: 'Ver ficha' }).click();
  if (process.env.CAPTURAS) { await page.setViewportSize({ width: 1280, height: 800 }); await expect(page.getByRole('button', { name: 'Borrar partida' })).toBeVisible(); await page.screenshot({ path: process.env.CAPTURAS + '/f-esc.png' }); }
  await page.getByRole('button', { name: 'Borrar partida' }).click();
  await expect(page.getByText('Partida borrada.')).toBeVisible();
  await entrar(page);
  await expect(estado).toContainText('Partida nueva');
});

test('de cada jugador solo se conservan las 3 últimas partidas', async ({ page }) => {
  await jugar(page);
  const saves = [1, 2, 3, 4, 5].map(n => Buffer.from(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], tiempo: n * 60 })).toString('base64'));
  const quedan = await page.evaluate(async saves => {
    const { llamar, sb } = await import('/js/api.js'), { crearPar, recibirLlave, cifrar } = await import('/js/nucleo/cifrado.js');
    const rom = (await sb.from('config').select('*').single()).data.rom_sha256, par = await crearPar(), p = await llamar('iniciar', { rom, publica: par.publica }), llave = await recibirLlave(par.privada, p.entrega, p.sesion);
    for (const x of saves) {
      const gz = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(x), c => c.charCodeAt(0))]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
      await llamar('guardar', { sesion: p.sesion, eventos: [], datos: await cifrar(llave, gz, p.sesion, 'subir') });
    }
    return (await sb.from('partidas').select('*').order('orden', { ascending: false })).data.map(x => x.tiempo);
  }, saves);
  expect(quedan).toEqual([300, 240, 180]);
});

test('una partida cambiada por fuera avisa a los administradores, y una normal no', async ({ page }) => {
  await falso(page);
  await entrar(page);
  const mon = nivel => pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7, nivel, nivelCaptura: 5 });
  const una = partida('hgss', { equipo: [mon(5)], tiempo: 30, mochila: { 4: 5 } });
  const dos = partida('hgss', { equipo: [mon(6)], tiempo: 60, mochila: { 4: 4 } }, { copia: 1, contador: 2, previa: una });
  const tres = partida('hgss', { equipo: [mon(50)], tiempo: 90, mochila: { 4: 4, 1: 99 } }, { copia: 0, contador: 3, previa: dos });
  await espiarRed(page);
  for (const [i, b] of [una, dos, tres].entries()) {
    await poner(page, b);
    await expect.poll(() => page.evaluate(() => red.filter(x => x.accion === 'guardar' && x.respuesta.ok).length), { timeout: 20_000 }).toBe(i + 1);
  }
  await page.goto('/admin.html');
  const filas = page.getByRole('row', { name: /Guarda la partida/ });
  await expect(filas).toHaveCount(3);
  await expect(filas.nth(0)).toContainText('OJO: ha subido niveles demasiado deprisa (Cyndaquil); objetos que no se vieron conseguir (Master Ball ×99)');
  for (const n of [1, 2]) await expect(filas.nth(n)).not.toContainText('OJO');
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 800, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/m-${n}.png` }); }
});

test('mientras el juego escribe un guardado no se sube la partida de antes', async ({ page }) => {
  await falso(page);
  await entrar(page);
  await espiarRed(page);
  const equipo = [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], antes = partida('hgss', { equipo, tiempo: 100 }), escribiendo = antes.slice(); escribiendo[0x7F000] ^= 0xFF;
  const envios = () => page.evaluate(() => red.filter(x => x.accion === 'guardar').length), estado = page.locator('.mando .estado').first();
  await poner(page, antes);
  await expect.poll(envios, { timeout: 20_000 }).toBe(1);
  // El chip ha cambiado, pero la partida buena sigue siendo la misma: el juego está a medias
  await poner(page, escribiendo);
  await expect(estado).toContainText('El juego está guardando');
  await page.waitForTimeout(8000);
  expect(await envios()).toBe(1);
  await poner(page, partida('hgss', { equipo, tiempo: 160 }));
  await expect.poll(envios, { timeout: 20_000 }).toBe(2);
  await expect(estado).toContainText('Partida guardada en el servidor');
});

test('dos envíos de la misma partida no hacen sospechosa a la siguiente', async ({ page }) => {
  await jugar(page);
  const equipo = [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], una = partida('hgss', { equipo, tiempo: 100 }), otra = una.slice(); otra[0x7F000] ^= 0xFF;
  const avisos = await page.evaluate(async saves => {
    const { llamar, sb } = await import('/js/api.js'), { crearPar, recibirLlave, cifrar } = await import('/js/nucleo/cifrado.js');
    const rom = (await sb.from('config').select('*').single()).data.rom_sha256, par = await crearPar(), p = await llamar('iniciar', { rom, publica: par.publica }), llave = await recibirLlave(par.privada, p.entrega, p.sesion);
    const guardar = async (b, eventos = []) => { const gz = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
      await llamar('guardar', { sesion: p.sesion, tiempo: 1, eventos, datos: await cifrar(llave, gz, p.sesion, 'subir') }); };
    await guardar(saves[0]);
    // Como si hubieran pasado 12 minutos jugando
    const hace = new Date(Date.now() - 12 * 60000).toISOString();
    await sb.from('sesiones').update({ inicio: hace }).eq('id', p.sesion); for (const t of ['eventos', 'partidas']) await sb.from(t).update({ momento: hace }).eq('sesion', p.sesion);
    await llamar('latido', { sesion: p.sesion, tiempo: 1, eventos: [{ uid: crypto.randomUUID(), tipo: 'objeto', datos: { objeto: 17, cantidad: 5 }, momento: new Date().toISOString() }] });
    await guardar(saves[1]);
    await guardar(saves[2]);
    return (await sb.from('eventos').select('*').eq('tipo', 'partida_guardada')).data.map(x => x.datos.avisos);
  }, [una, otra, partida('hgss', { equipo, tiempo: 817, mochila: { 17: 5 } })].map(b => Buffer.from(b).toString('base64')));
  expect(avisos).toEqual([[], [], []]);
});
