import AxeBuilder from '@axe-core/playwright';
import { test, expect, jugar } from './apoyo.js';

const graves = async page => (await new AxeBuilder({ page }).exclude('#juego').analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`);

for (const [ruta, texto] of [['/index.html', 'Nacho'], ['/jugar.html', 'Elige la ROM del locke'], ['/admin.html', 'Registro']]) test(`${ruta} carga y es accesible`, async ({ page }) => {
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
