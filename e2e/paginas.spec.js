import AxeBuilder from '@axe-core/playwright';
import { test, expect, jugar } from './apoyo.js';

const graves = async page => (await new AxeBuilder({ page }).exclude('#juego').analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`);

for (const [ruta, texto] of [['/jugar.html', 'Elige la ROM del locke'], ['/admin.html', 'Registro'], ['/privacidad.html', 'Política de privacidad']]) test(`${ruta} carga y es accesible`, async ({ page }) => {
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.goto(ruta);
  await expect(page.locator('main')).toContainText(texto);
  expect(await graves(page)).toEqual([]);
  expect(errores).toEqual([]);
});

test('la página de juego es accesible', async ({ page }) => {
  await jugar(page);
  await page.evaluate(() => { for (const tipo of ['', 'bien', 'mal']) __xd.avisar({ titulo: 'Aviso', texto: 'Texto', tipo, dura: 0 }); });
  await page.waitForTimeout(400);
  expect(await graves(page)).toEqual([]);
});

const JUGADOR = { medallas: 3, insignias: 0b10011, vidas: 10, tiempo: 5400 };
const abrirClasificacion = async page => { await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Clasificación' }).click(); };
/** Un jugador con medallas salteadas, capturas y muertes, en una ventana estrecha si se pide. */
async function conDatos(page, ancho) {
  await page.setViewportSize({ width: ancho, height: 800 });
  await abrirClasificacion(page);
  await expect(page.locator('.jug')).toHaveCount(1);
  await page.evaluate(async cambios => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'), momento = new Date().toISOString();
    await transaccion(d => {
      Object.assign(d.jugadores[0], cambios);
      ['Mareep', 'Zubat'].forEach((n, i) => d.capturas.push({ id: ++d.sec, jugador: JUGADOR, clave: 'c' + i, especie: 1, especie_nombre: n, especie_actual: n, nivel: 5, naturaleza: 'Audaz', habilidad: 'Fuga', ruta: 'Ruta 32', variocolor: !i, origen: 'salvaje', momento }));
      for (let i = 1; i < 9; i++) d.muertes.push({ id: ++d.sec, jugador: JUGADOR, clave: 'c' + i, especie_nombre: 'Zubat', nivel: 5, ruta: 'Ruta 32', anulada: false, momento });
    });
  }, JUGADOR);
  await page.reload(); await page.getByRole('tab', { name: 'Clasificación' }).click();
}

test('la clasificación dibuja las medallas que tiene cada uno, las vidas y los Pokémon', async ({ page }) => {
  await conDatos(page, 1280);
  const medallas = page.getByRole('img', { name: '3 de 8 medallas: Medalla Céfiro, Medalla Colmena, Medalla Tormenta' });
  await expect(medallas.locator('i')).toHaveCount(8);
  expect(await medallas.locator('i').evaluateAll(l => l.map(e => +e.classList.contains('si')).join(''))).toBe('11001000');
  expect(await medallas.locator('.si').first().evaluate(e => getComputedStyle(e).backgroundImage)).toContain('medallas.webp');
  await expect(page.locator('.barra')).toHaveClass('barra baja');   // 2 de 10
  await page.locator('.jug>button').click();
  await expect(page.locator('.capturas .poke-i')).toHaveCount(2);
});

test('en pantallas estrechas las tablas pasan a fichas y nada se sale de lado', async ({ page }) => {
  await conDatos(page, 360);
  const cabe = async () => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(await page.locator('.desliza').evaluateAll(l => l.map(e => e.scrollWidth - e.clientWidth).filter(n => n > 0))).toEqual([]);
    expect(await graves(page)).toEqual([]);
  };
  await page.locator('.jug>button').click();
  await expect(page.getByRole('row', { name: /Zubat/ })).toBeVisible();   // sigue siendo una tabla para los lectores de pantalla
  await cabe();
  await page.getByRole('tab', { name: 'Capturas por ruta' }).click(); await expect(page.getByRole('row', { name: /Mareep/ })).toBeVisible(); await cabe();
  await page.getByRole('tab', { name: 'Jugadores' }).click(); await expect(page.getByRole('row', { name: /Nacho/ })).toBeVisible(); await cabe();
  await page.getByRole('button', { name: 'Ver ficha' }).click(); await expect(page.getByRole('row', { name: /Zubat/ }).first()).toBeVisible(); await cabe();
});

test('la portada lleva a jugar y no enseña a los jugadores', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page).toHaveURL(/jugar\.html$/);
  await expect(page.getByRole('heading', { name: 'Elige la ROM del locke' })).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Nacho');
  await expect(page.getByRole('link', { name: 'Clasificación' })).toHaveCount(0);
});

test('las páginas piden cada script y estilo con su versión, para no mezclar archivos viejos y nuevos', async ({ page }) => {
  const pedidos = []; page.on('request', r => { const u = new URL(r.url()); if (/^\/(js|css|vendor)\//.test(u.pathname)) pedidos.push(u.pathname + u.search); });
  for (const p of ['/admin.html', '/jugar.html', '/privacidad.html']) { await page.goto(p); await expect(page.locator('.pie strong').first()).toBeVisible(); }
  expect(pedidos.length).toBeGreaterThan(10); expect(pedidos.filter(x => !/\?v=\w{10}$/.test(x))).toEqual([]);
});
