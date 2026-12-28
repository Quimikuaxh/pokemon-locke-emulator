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
  const tope = page.locator('.tope button'), aviso = page.locator('.ventanita.mal');
  await expect(tope).toHaveText(/Level cap: .*13.*Líder Pegaso/); await expect(tope).toHaveAttribute('aria-expanded', 'true');
  await expect(aviso).toContainText('Has superado el level cap', { timeout: 30_000 });
  await expect(aviso).toContainText('Cyndaquil ha combatido a nivel 14 y el máximo es 13 (Líder Pegaso).');
  if (process.env.CAPTURAS) for (const [n, width] of [['esc', 1280], ['mov', 390]]) { await page.setViewportSize({ width, height: 800 }); await page.screenshot({ path: `${process.env.CAPTURAS}/tope-juego-${n}.png` }); }
  await expect.poll(() => page.evaluate(() => __xd.estado().cola), { timeout: 20_000 }).toBe(0);
  await page.goto('/admin.html');
  await expect(page.getByRole('row', { name: /Supera el level cap.*Cyndaquil Nv\. 14.*el máximo era 13 \(Líder Pegaso\)/ })).toHaveCount(1);
  await page.getByRole('button', { name: /^Notificaciones:/ }).click();
  await expect(page.getByRole('region', { name: 'Notificaciones' }).getByRole('listitem').filter({ hasText: /Supera el level cap.*Cyndaquil/ })).toHaveCount(1);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.CAPTURAS) for (const [n, width] of [['esc', 1280], ['mov', 390]]) { await page.setViewportSize({ width, height: 800 }); await page.screenshot({ path: `${process.env.CAPTURAS}/tope-admin-${n}.png` }); }
});

/** Un juego falso: lo que se lee de su memoria se pone desde el test en window.leido. */
const HILO_FIJO = `onmessage = ({ data }) => { const c = new BroadcastChannel('leido'); c.onmessage = e => { c.close(); postMessage({ ram: data.ram, r: e.data }, [data.ram]); }; c.postMessage('dame'); };`;
const general = (insignias, liga = false) => ({ ocupada: false, mons: [], rivales: [], general: { perfil: 'hgss', gen: 4, base: 0, tiempo: 100, tid: 1, lugar: 126, medallas: 0, insignias, liga, pos: '1', dinero: 0, mochila: null, vencidos: null, hayPokemon: false, equipo: [] } });
test('el level cap se ve siempre: se recoge hasta el número, cambia con la medalla y se quita cuando no hay', async ({ page }) => {
  await page.route('**/generado/trabajador.js*', r => r.fulfill({ contentType: 'text/javascript', body: HILO_FIJO }));
  // Siempre contesta: si no, el hilo se quedaría esperando la primera lectura. Sin nada puesto, como en la pantalla del título
  await page.addInitScript(() => { const c = new BroadcastChannel('leido'); c.onmessage = e => { if (e.data !== 'dame') return; const l = window.leido; c.postMessage(l ? { ...l, general: { ...l.general, tiempo: 100 + Math.floor(performance.now() / 1000) } } : { general: null, ocupada: false, mons: [], rivales: [] }); }; });
  await abrir(page); await elegirRom(page, Buffer.from(conEntrenadores({ 20: [9, 13], 21: [17] }))); await esperarJuego(page);
  const tope = page.locator('.tope button'), poner = g => page.evaluate(g => { window.leido = g; }, g);
  const foto = async n => { if (process.env.CAPTURAS) for (const [v, width, height] of [['esc', 1280, 800], ['mov', 360, 740], ['tum', 667, 331]]) { await page.setViewportSize({ width, height }); await page.locator('.consola').screenshot({ path: `${process.env.CAPTURAS}/cap-${n}-${v}.png` }); } };
  await page.waitForTimeout(2500); await expect(tope).toHaveCount(0);   // en la pantalla del título de una partida nueva no se sabe
  await poner(general(0)); await expect(tope).toHaveText(/13.*Líder Pegaso/);
  await page.evaluate(() => __xd.avisar({ titulo: 'Ruta 29: puedes capturar', texto: 'Solo cuenta el primer salvaje.', recordatorio: true })); await foto('abierto');
  const [a, b] = await Promise.all([tope.boundingBox(), page.locator('.ventanita').boundingBox()]); expect(a.x + a.width).toBeLessThan(b.x); expect(Math.abs(a.height - b.height)).toBeLessThanOrEqual(1);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);

  await expect(tope).toHaveAttribute('aria-expanded', 'false', { timeout: 15_000 }); await expect(tope.locator('b')).toBeInViewport(); await foto('recogido');
  await tope.click(); await expect(tope).toHaveAttribute('aria-expanded', 'true'); await tope.click(); await expect(tope).toHaveAttribute('aria-expanded', 'false');
  await poner(general(1)); await expect(tope).toHaveText(/17.*Líder Antón/); await expect(tope).toHaveAttribute('aria-expanded', 'true');
  await poner(general(0xFFFF, true)); await expect(tope).toHaveCount(0);
});
