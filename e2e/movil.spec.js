import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrir, deGba, jugar, sobra, colorDeArriba } from './apoyo.js';

for (const [nombre, width, height] of [['vertical', 360, 740], ['vertical pequeño', 375, 553], ['horizontal', 844, 390], ['horizontal pequeño', 667, 331], ['tableta', 768, 1024]]) test(`en móvil ${nombre} todo cabe sin scroll`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await jugar(page);
  expect(await sobra(page)).toEqual({ alto: 0, ancho: 0, panel: 0 });
  await page.evaluate(() => __xd.avisar({ titulo: 'Puedes atrapar un Pokémon', texto: 'Es tu primera vez en la Ruta 29.', dura: 0 }));
  await expect(page.locator('.ventanita')).toBeInViewport({ ratio: 1 });
});

/** Toques de verdad, con varios dedos a la vez. `dedos` son elementos o puntos {x, y} que quedan apoyados. */
async function manos(page) {
  const cdp = await page.context().newCDPSession(page);
  const punto = async d => { if (!d.boundingBox) return d; const c = await d.boundingBox(); return { x: c.x + c.width / 2, y: c.y + c.height / 2 }; };
  return async (type, ...dedos) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: await Promise.all(dedos.map(async (d, id) => ({ ...await punto(d), id }))) });
}
/** Solo los botones, sin juego, apuntando lo que mandan: '+8' al pulsar el botón 8 y '-8' al soltarlo. */
async function soloBotones(page) {
  await abrir(page);
  await page.evaluate(async () => {
    const { crearMandos } = await import('/js/mandos.js'); window.pulsados = [];
    const mesa = document.createElement('div'); mesa.className = 'mesa'; mesa.append(crearMandos((n, si) => pulsados.push((si ? '+' : '-') + n)).nodo);
    document.body.classList.add('jugando', 'tactil'); document.querySelector('#app').replaceChildren(mesa);
  });
  return () => page.evaluate(() => pulsados.splice(0));
}

const tecla = (page, nombre) => page.getByRole('button', { name: nombre, exact: true });

test('los botones en pantalla llegan al juego @humo', async ({ page }) => {
  await jugar(page);
  const tocar = await manos(page), quieto = await colorDeArriba(page), colores = new Set();
  // X, Y, L y R no cambian el color del juego de prueba: se miran en el test siguiente
  for (const nombre of ['A', 'B', 'Start', 'Select']) {
    await tocar('touchStart', tecla(page, nombre));
    await expect.poll(() => colorDeArriba(page), { message: nombre }).not.toBe(quieto);
    colores.add(await colorDeArriba(page));
    await tocar('touchEnd');
    await expect.poll(() => colorDeArriba(page)).toBe(quieto);
  }
  expect(colores.size).toBe(4);
});

test('cada botón manda su número', async ({ page }) => {
  const llegado = await soloBotones(page), tocar = await manos(page);
  for (const [nombre, n] of [['A', 8], ['B', 0], ['X', 9], ['Y', 1], ['L', 10], ['R', 11], ['Start', 3], ['Select', 2]]) {
    await tocar('touchStart', tecla(page, nombre));
    await tocar('touchEnd');
    expect(await llegado(), nombre).toEqual(['+' + n, '-' + n]);
  }
});

test('la cruceta gira sin levantar el dedo y se puede correr con B', async ({ page }) => {
  const llegado = await soloBotones(page), tocar = await manos(page), c = await page.locator('.cruceta').boundingBox();
  const en = (x, y) => ({ x: c.x + c.width * x, y: c.y + c.height * y }), b = tecla(page, 'B');
  await tocar('touchStart', en(.5, .1));
  await tocar('touchMove', en(.9, .5));
  await tocar('touchStart', en(.9, .5), b);
  await tocar('touchMove', en(.5, .9), b);
  await tocar('touchMove', en(.1, .5), b);
  await tocar('touchEnd');
  expect((await llegado()).join(' ')).toMatch(/^\+4 -4 \+7 \+0 -7 \+5 -5 \+6 (-6 -0|-0 -6)$/);
});

test('al salir de la página con el dedo puesto, el botón se suelta', async ({ page }) => {
  await jugar(page);
  const tocar = await manos(page), quieto = await colorDeArriba(page);
  await tocar('touchStart', tecla(page, 'A'));
  await expect.poll(() => colorDeArriba(page)).not.toBe(quieto);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect.poll(() => colorDeArriba(page)).toBe(quieto);
});

test('los ajustes se despliegan y se cierran al volver al juego', async ({ page }) => {
  await jugar(page);
  const ajustes = page.getByRole('button', { name: 'Ajustes' }), volumen = page.getByRole('slider', { name: 'Volumen' });
  await expect(volumen).toBeHidden();
  for (const [width, height] of [[360, 740], [667, 331]]) {
    await page.setViewportSize({ width, height });
    await ajustes.tap();
    await expect(page.locator('.opciones')).toBeInViewport({ ratio: 1 });
    if (width === 360) expect((await new AxeBuilder({ page }).exclude('#juego').analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
    await tecla(page, 'A').tap();
    await expect(volumen).toBeHidden();
  }
});

test('no salen los botones del emulador ni tapan la pantalla táctil', async ({ page }) => {
  await jugar(page);
  await expect(page.locator('.ejs_virtualGamepad_parent')).toBeHidden();
  expect(await page.evaluate(() => { const c = document.querySelector('.consola').getBoundingClientRect(); return document.elementFromPoint(c.x + c.width / 2, c.y + c.height * .75).tagName; })).toBe('CANVAS');
});

test('a pantalla completa siguen los botones', async ({ page }) => {
  await jugar(page);
  await page.getByRole('button', { name: 'Ajustes' }).tap();
  await page.getByRole('button', { name: 'Pantalla completa' }).tap();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toBe('mesa');
  await expect(tecla(page, 'A')).toBeInViewport({ ratio: 1 });
});

test('al cerrar el juego se sale del emulador y vuelve la cabecera para ir al panel', async ({ page }) => {
  await jugar(page);
  page.on('dialog', d => d.accept());
  await expect(page.locator('.cab')).toBeHidden();
  await page.getByRole('button', { name: 'Ajustes' }).tap();
  await page.getByRole('button', { name: 'Cerrar el juego' }).tap();
  await expect(page.getByRole('heading', { name: 'Juego cerrado' })).toBeVisible();
  await expect(page.locator('#juego')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Volver a jugar' })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.cab').getByRole('link', { name: 'Jugar' })).toBeInViewport({ ratio: 1 });
  for (const [n, width, height] of [['v', 360, 740], ['h', 740, 360]]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/fin-${n}.png` });
  }
  await page.getByRole('link', { name: 'Ver la administración' }).tap();
  await expect(page.getByRole('cell', { name: 'Cierra el juego' })).toBeVisible();
});

for (const [nombre, rom] of Object.entries(deGba)) test(`con ${nombre}, de GBA, solo salen sus botones, llegan al juego y todo cabe`, async ({ page }) => {
  await jugar(page, rom); const tocar = await manos(page);
  for (const n of ['A', 'B', 'L', 'R', 'Start', 'Select']) await expect(tecla(page, n)).toBeVisible();
  for (const n of ['X', 'Y']) await expect(tecla(page, n)).toHaveCount(0);
  const quieto = await colorDeArriba(page), [a, b] = await Promise.all(['A', 'B'].map(n => tecla(page, n).boundingBox()));
  expect(a.x >= b.x + b.width || a.y + a.height <= b.y, 'A y B no se pisan').toBe(true);
  await tocar('touchStart', tecla(page, 'A')); await expect.poll(() => colorDeArriba(page)).not.toBe(quieto); await tocar('touchEnd');
  for (const [width, height] of [[360, 740], [844, 390]]) { await page.setViewportSize({ width, height }); expect(await sobra(page)).toEqual({ alto: 0, ancho: 0, panel: 0 }); }
});
