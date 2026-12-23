import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './apoyo.js';

const SUCESOS = [
  ['sesion_inicio', { partida: 'nueva' }],
  ['captura', { especie: 161, pokemon: 'Sentret', nivel: 3, naturaleza: 'Audaz', habilidad: 'Fuga', ruta: 'Ruta 29' }],
  ['salvaje', { especie: 479, pokemon: 'Rotom', nivel: 15, naturaleza: 'Miedosa', habilidad: 'Levitación', ruta: 'Ruta 30', variocolor: true }],
  ['muerte', { especie: 152, pokemon: 'Chikorita', nivel: 8, ruta: 'Ruta 31' }],
  ['muerte_anulada', { pokemon: 'Nidoran♀' }],
  ['partida_guardada', { tiempo: 5400, medallas: 1, ruta: 'Ciudad Malva', equipo: ['Cyndaquil 14', 'Mr. Mime 12', 'Nidoran♂ 9', 'Pidgey 11', 'Geodude 10', 'Zubat 8'] }]
];
async function registro(page) {
  await page.goto('/admin.html');
  await expect(page.locator('main')).toContainText('Registro');
  await page.evaluate(async sucesos => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js');
    await transaccion(d => { for (const [tipo, datos] of sucesos) d.eventos.push({ id: ++d.sec, uid: crypto.randomUUID(), sesion: null, jugador: JUGADOR, tipo, datos, momento: new Date().toISOString() }); });
  }, SUCESOS);
  await page.reload();
  await expect(page.getByRole('row', { name: /Cyndaquil/ })).toBeVisible();
}
const posicion = l => l.evaluate(e => e.style.backgroundPosition);

test('el registro pone a cada Pokémon su icono @humo', async ({ page }) => {
  const hoja = page.waitForResponse(/img\/pokemon\.webp/);
  await registro(page);
  expect((await hoja).ok()).toBe(true);
  const iconos = texto => page.getByRole('row', { name: texto }).locator('.poke-i');
  // 12 iconos de 40×30 por fila: Sentret, 161 = fila 13, columna 5
  expect(await posicion(iconos(/Sentret/))).toBe('-200px -390px');
  // Sin número de especie en el suceso, por el nombre: Nidoran♀, 29
  expect(await posicion(iconos(/Nidoran♀/))).toBe('-200px -60px');
  await expect(iconos(/Cyndaquil/)).toHaveCount(6);
  await expect(iconos(/Partida nueva/)).toHaveCount(0);
});

test('los detalles del registro quedan en columna y sin problemas graves de accesibilidad', async ({ page }) => {
  await registro(page);
  const x = await page.locator('.suceso>div').evaluateAll(l => l.map(e => Math.round(e.getBoundingClientRect().x)));
  expect(new Set(x).size).toBe(1);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.CAPTURAS) { await page.setViewportSize({ width: 1280, height: 640 }); await page.screenshot({ path: process.env.CAPTURAS + '/r-esc.png' }); await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: process.env.CAPTURAS + '/r-mov.png' }); }
});
