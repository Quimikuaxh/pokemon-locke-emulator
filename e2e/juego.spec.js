import { test, expect, jugar, elegirRom, esperarJuego, colorDeArriba, enElJuego, sobra } from './apoyo.js';
import { juegoDeGba, juegoDePrueba } from '../pruebas/juego-de-prueba.js';

test('mantener una flecha llega al juego y no mueve la página @humo', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await jugar(page);
  await page.waitForTimeout(1000);
  const quieto = await colorDeArriba(page);
  // Repetir `down` sin `up` es lo que manda el teclado al dejar la tecla pulsada
  for (let i = 0; i < 8; i++) { await page.keyboard.down('ArrowDown'); await page.waitForTimeout(40); }
  await expect.poll(() => colorDeArriba(page)).not.toBe(quieto);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.up('ArrowDown');
  await expect.poll(() => colorDeArriba(page)).toBe(quieto);
});

test('no aparece la barra del emulador', async ({ page }) => {
  await jugar(page);
  const c = await page.locator('.consola').boundingBox();
  await page.mouse.move(c.x + 200, c.y + 100);
  await page.mouse.move(c.x + 200, c.y + c.height - 10, { steps: 10 });
  await expect(page.locator('.ejs_menu_bar')).toBeHidden();
});

test('el volumen se cambia, devuelve el foco al juego y se recuerda', async ({ page }) => {
  // Por dónde sale el sonido del juego: cada trozo tiene que pasar por un control de volumen
  await page.addInitScript(() => {
    window.salidas = []; const conectar = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (a, ...r) { if (this instanceof AudioBufferSourceNode) window.salidas.push(a.gain ? a.gain.value : 'directo'); return conectar.call(this, a, ...r); };
  });
  const suena = v => expect.poll(() => page.evaluate(() => { const l = window.salidas.splice(0); return l.length ? [...new Set(l.map(x => (typeof x === 'number' ? +x.toFixed(2) : x)))] : null; })).toEqual([v]);
  await jugar(page);
  const volumen = page.getByRole('slider', { name: 'Volumen' });
  await volumen.click();
  expect(await enElJuego(page)).toBe(true);
  await suena(0.5);
  await volumen.fill('0'); await suena(0);
  await expect(page.locator('.volumen output')).toHaveText('Sin sonido');
  await volumen.fill('80'); await suena(0.8);
  await jugar(page);
  await expect(volumen).toHaveValue('80'); await suena(0.8);
});

test('la ROM se recuerda y no hay que volver a elegirla', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Los contextos temporales de WebKit no guardan archivos en IndexedDB');
  await jugar(page);
  await page.goto('/jugar.html');
  await page.getByRole('button', { name: 'Continuar con prueba.nds' }).click();
  await esperarJuego(page);
});

test('los controles se abren desde el panel y se cierran con Escape', async ({ page }) => {
  await jugar(page);
  await page.getByRole('button', { name: 'Controles' }).click();
  await expect(page.locator('.ejs_control_body')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.ejs_control_body')).toBeHidden();
});

test('una tecla con el foco perdido lo devuelve al juego', async ({ page }) => {
  await jugar(page);
  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('ArrowUp');
  expect(await enElJuego(page)).toBe(true);
});

test('ventanitas: se quitan solas, se cierran y no pasan de tres', async ({ page }) => {
  await jugar(page);
  await page.evaluate(() => __xd.avisar({ titulo: 'Corto', dura: 1500 }));
  await expect(page.getByText('Corto')).toBeVisible();
  expect(await enElJuego(page)).toBe(true);
  await expect(page.getByText('Corto')).toHaveCount(0);
  await page.evaluate(() => { for (let i = 1; i <= 4; i++) __xd.avisar({ titulo: 'Aviso ' + i, dura: 0 }); });
  await expect(page.locator('.ventanita strong')).toHaveText(['Aviso 2', 'Aviso 3', 'Aviso 4']);
  await page.getByRole('button', { name: 'Cerrar el aviso: Aviso 4' }).click();
  await expect(page.locator('.ventanita')).toHaveCount(2);
  expect(await enElJuego(page)).toBe(true);
});

test('un recordatorio se recoge hasta su icono, se vuelve a desplegar y se cierra en los dos estados', async ({ page }) => {
  await jugar(page);
  const poner = () => page.evaluate(() => __xd.avisar({ titulo: 'Ruta 29: puedes capturar', texto: 'Solo cuenta el primer salvaje.', recordatorio: true, dura: 3000 }));
  const caja = page.locator('.ventanita'), texto = page.getByText('Ruta 29: puedes capturar'), icono = page.getByRole('button', { name: /^Aviso: Ruta 29/ }), cerrar = page.getByRole('button', { name: 'Cerrar el aviso: Ruta 29' });
  const foto = async n => { if (process.env.CAPTURAS) for (const [v, width, height] of [['esc', 1280, 800], ['mov', 360, 740], ['tum', 667, 331]]) { await page.setViewportSize({ width, height }); await page.locator('.consola').screenshot({ path: `${process.env.CAPTURAS}/${n}-${v}.png` }); } };
  await poner();
  await expect(texto).toBeVisible();
  await expect(texto).toBeHidden(); await expect(caja).toBeVisible(); await expect(icono).toHaveAttribute('aria-expanded', 'false');
  await foto('rec');
  await icono.click();
  await expect(texto).toBeVisible(); expect(await enElJuego(page)).toBe(true);
  await foto('des');
  await page.mouse.move(1, 1);
  await expect(texto).toBeHidden();
  await cerrar.click();
  await expect(caja).toHaveCount(0); expect(await enElJuego(page)).toBe(true);
  await poner();
  await cerrar.click();
  await expect(caja).toHaveCount(0);
});

test('las ventanitas se ven a pantalla completa', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit de Playwright no abre la pantalla completa');
  await jugar(page);
  await page.getByRole('button', { name: 'Pantalla completa' }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toBe('consola');
  await page.evaluate(() => __xd.avisar({ titulo: 'Se ve', dura: 0 }));
  await expect(page.getByText('Se ve')).toBeInViewport();
});

for (const [width, height] of [[1920, 1080], [1366, 768], [1024, 600]]) test(`todo cabe sin scroll a ${width}×${height}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await jugar(page);
  expect(await sobra(page)).toEqual({ alto: 0, ancho: 0, panel: 0 });
});

test('cerrar el juego apaga los ajustes y queda en el registro @humo', async ({ page }) => {
  await jugar(page);
  page.on('dialog', d => d.accept());
  await page.getByRole('button', { name: 'Cerrar el juego' }).click();
  await expect(page.getByRole('heading', { name: 'Juego cerrado' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Controles' })).toBeDisabled();
  await page.goto('/admin.html');
  await expect(page.getByRole('cell', { name: 'Cierra el juego' })).toBeVisible();
});

test('una ROM distinta de la del locke no entra', async ({ page }) => {
  await jugar(page);
  await page.goto('/jugar.html');
  await elegirRom(page, Buffer.alloc(0x100000, 1));
  await expect(page.getByRole('alert')).toContainText('Esa ROM no es la del locke');
});

test('hacer clic en la pantalla no captura el ratón y la táctil va por posición', async ({ page }) => {
  // Se asoma el emulador, que la página no deja a la vista
  await page.route('**/js/emulador.js*', async r => { const x = await r.fetch(), t = await x.text(), n = t.replace('const gm = emu.gameManager;', 'const gm = emu.gameManager; window.gm = gm;'); expect(n).not.toBe(t); await r.fulfill({ response: x, body: n }); });
  await jugar(page);
  await page.locator('.consola').click();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.pointerLockElement)).toBeNull();
  await page.getByRole('button', { name: 'Turbo', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Quitar turbo' })).toBeVisible();
  expect(await page.evaluate(() => gm.getCoreOptions())).toContain('desmume_pointer_type|touch;');
  expect(await page.evaluate(() => gm.getCoreOptions())).toContain('desmume_frameskip|2;');
  await page.getByRole('button', { name: 'Quitar turbo' }).click();
  expect(await page.evaluate(() => gm.getCoreOptions())).toContain('desmume_frameskip|0;');
});

test('en ordenador no hay botones en pantalla', async ({ page }) => {
  await jugar(page);
  await expect(page.locator('.botones, .desplegar')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cerrar el juego' })).toBeVisible();
});

for (const [consola, rom, tam] of [['ds', juegoDePrueba(), 0x80000], ['gba', juegoDeGba(), 0x20000]]) test(`${consola}: el emulador arranca con la partida que se le da y la devuelve igual`, async ({ page }) => {
  await page.goto('/privacidad.html');
  const r = await page.evaluate(async ({ rom, consola, tam }) => {
    const caja = document.createElement('div'); caja.id = 'caja'; caja.style = 'width:256px;height:384px'; document.body.prepend(caja);
    const partida = new Uint8Array(tam).map((_, i) => i * 7 + (i >> 8)), { arrancar } = await import('/js/emulador.js');
    const j = await arrancar({ contenedor: caja, consola, rom: Uint8Array.from(atob(rom), c => c.charCodeAt(0)), partida });
    for (let i = 0; i < 4; i++) { await new Promise(ok => setTimeout(ok, 500)); j.partida(); }
    const v = j.partida(); return { largo: v.length, igual: v.every((x, i) => x === partida[i]), ram: !!j.ram() };
  }, { rom: Buffer.from(rom).toString('base64'), consola, tam });
  expect(r).toEqual({ largo: tam, igual: true, ram: true });   // en el servidor no debe acabar la ficha que añade el emulador
});
