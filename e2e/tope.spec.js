import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrir, elegirRom, esperarJuego } from './apoyo.js';
import { conEntrenadores } from '../pruebas/juego-de-prueba.js';

// El hilo que lee la memoria, cambiado por uno que cuenta un combate: un Cyndaquil de nivel 14 gasta PP a la quinta lectura
const HILO = `let n = 0; onmessage = ({ data }) => { n++; postMessage({ ram: data.ram, r: { ocupada: false, mons: [], rivales: [], general: {
  perfil: 'hgss', gen: 4, base: 0, tiempo: 100 + n, tid: 1, lugar: 126, medallas: 0, insignias: 0, liga: false, pos: '1', dinero: 0, mochila: null, vencidos: null, hayPokemon: false,
  equipo: [{ clave: '00000001-00000002', especie: 155, nivel: 14, nivelCaptura: 5, naturaleza: 3, habilidad: 66, gen: 4, lugar: 126, ps: 20, exp: 1, objeto: 0, movs: [33, 0, 0, 0], pps: [n < 5 ? 35 : 34, 0, 0, 0] }] } } }, [data.ram]); };`;

test('combatir por encima del level cap avisa al jugador y a los administradores', async ({ page }) => {
  await page.route('**/generado/trabajador.js*', r => r.fulfill({ contentType: 'text/javascript', body: HILO }));
  await abrir(page); await elegirRom(page, Buffer.from(conEntrenadores({ 20: [9, 13] }))); await esperarJuego(page);
  const aviso = page.locator('.ventanita.mal');
  await expect(aviso).toContainText('Has superado el level cap', { timeout: 30_000 });
  await expect(aviso).toContainText('Cyndaquil ha combatido a nivel 14 y el máximo es 13 (Líder Pegaso).');
  if (process.env.CAPTURAS) for (const [n, width] of [['esc', 1280], ['mov', 390]]) { await page.setViewportSize({ width, height: 800 }); await page.screenshot({ path: `${process.env.CAPTURAS}/tope-juego-${n}.png` }); }
  await expect.poll(() => page.evaluate(() => __xd.estado().cola), { timeout: 20_000 }).toBe(0);
  await page.goto('/admin.html');
  await expect(page.getByRole('row', { name: /OJO: supera el level cap.*Cyndaquil Nv\. 14.*el máximo era 13 \(Líder Pegaso\)/ })).toHaveCount(1);
  await page.getByRole('button', { name: /^Notificaciones:/ }).click();
  await expect(page.getByRole('region', { name: 'Notificaciones' }).getByRole('listitem').filter({ hasText: /OJO: supera el level cap.*Cyndaquil/ })).toHaveCount(1);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.CAPTURAS) for (const [n, width] of [['esc', 1280], ['mov', 390]]) { await page.setViewportSize({ width, height: 800 }); await page.screenshot({ path: `${process.env.CAPTURAS}/tope-admin-${n}.png` }); }
});
