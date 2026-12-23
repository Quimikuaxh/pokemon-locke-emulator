import { test, expect, jugar, sobra } from './apoyo.js';

for (const [nombre, width, height] of [['vertical', 360, 740], ['horizontal', 844, 390]]) test(`en móvil ${nombre} todo cabe sin scroll`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await jugar(page);
  expect(await sobra(page)).toEqual({ alto: 0, ancho: 0, panel: 0 });
  await page.evaluate(() => __xd.avisar({ titulo: 'Puedes atrapar un Pokémon', texto: 'Es tu primera vez en la Ruta 29.', dura: 0 }));
  await expect(page.locator('.ventanita')).toBeInViewport({ ratio: 1 });
});
