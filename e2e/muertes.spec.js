import AxeBuilder from '@axe-core/playwright';
import { test, expect, jugar } from './apoyo.js';

/** Manda sucesos como los de la página de jugar y devuelve cómo queda el jugador. Los datos llevan medallas y liga, como los del rastreador. */
const mandar = (page, sucesos) => page.evaluate(async sucesos => {
  const { llamar, sb } = await import('/js/api.js'), { crearPar } = await import('/js/nucleo/cifrado.js'), rom = (await sb.from('config').select('*').single()).data.rom_sha256;
  const entrar = async () => llamar('iniciar', { rom, publica: (await crearPar()).publica }), p = await entrar();
  const v = await llamar('latido', { sesion: p.sesion, eventos: sucesos.map(([tipo, n, medallas, liga = false]) => ({ uid: crypto.randomUUID(), tipo, momento: new Date().toISOString(),
    datos: { clave: `0000000${n}-00000002`, especie: 15 + n, nivel: 9, naturaleza: 3, habilidad: 66, lugar: 126, gen: 4, medallas, liga } })) });
  const q = await entrar();
  return { vidas: v.vidas, muertos: q.muertos, perdonados: q.perdonados, reglas: q.reglas };
}, sucesos);
const a = n => `0000000${n}-00000002`;

test('las muertes de la zona inicial y las de después de la liga no quitan vida, y salen marcadas', async ({ page }) => {
  await jugar(page);
  const r = await mandar(page, [['muerte', 1, 0], ['muerte', 2, 1], ['muerte', 3, 8, true]]);
  expect(r).toEqual({ vidas: 9, muertos: [a(2)], perdonados: [a(1), a(3)], reglas: { desde: 1, hastaLiga: true } });
  await page.goto('/admin.html');
  await expect(page.getByRole('row', { name: /Muerte \(no cuenta\).*Pidgey.*zona inicial/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Muerte \(no cuenta\).*Pidgeot.*se ha pasado la liga/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Muerte .*Pidgeotto/ })).toHaveClass(/muerte/);
  // Se cambia en los ajustes
  await page.getByRole('tab', { name: 'Ajustes del locke' }).click();
  await expect(page.getByLabel('Las muertes quitan vida')).toHaveValue('1');
  await page.getByLabel('Las muertes quitan vida').selectOption('0');
  await page.getByLabel(/Al pasarse la liga/).uncheck();
  await page.getByRole('button', { name: 'Guardar ajustes' }).click();
  await expect(page.getByText('Ajustes guardados.')).toBeVisible();
  await expect(page.getByLabel('Las muertes quitan vida')).toHaveValue('0');
  if (process.env.CAPTURAS) for (const [n, width] of [['esc', 1280], ['mov', 390]]) { await page.setViewportSize({ width, height: 900 }); await page.screenshot({ path: `${process.env.CAPTURAS}/aj-${n}.png`, fullPage: true }); }
  await page.goto('/jugar.html');
  expect((await mandar(page, [['muerte', 4, 0], ['muerte', 5, 8, true]])).vidas).toBe(7);
});

test('la campanita cuenta lo que está sin leer y se marca como leído', async ({ page }) => {
  await jugar(page);
  // Pidgey (1) murió de verdad; Pidgeotto (2) cayó cuando no contaba y Pidgeot (3) está vivo
  await mandar(page, [['muerte', 1, 1], ['muerto_pelea', 1, 1], ['muerte', 2, 0], ['muerto_pelea', 2, 1], ['muerto_pelea', 3, 1], ['muerto_pelea', 1, 8, true]]);
  await page.goto('/admin.html');
  const campana = page.getByRole('button', { name: /^Notificaciones:/ }), caja = page.getByRole('region', { name: 'Notificaciones' }), pelea = caja.getByRole('listitem').filter({ hasText: /OJO: pelea un muerto.*Pidgey/ }), sin = caja.getByRole('listitem').filter({ hasText: 'Salió sin guardar' });
  await expect(campana).toHaveAccessibleName('Notificaciones: 2 sin leer'); await expect(campana).toHaveText('2'); await expect(caja).toBeHidden();
  await expect(page.getByRole('row', { name: /OJO: pelea un muerto.*Pidgey/ })).toHaveCount(1);   // también está en el registro
  await campana.click(); await expect(caja.getByRole('listitem')).toHaveCount(2);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.CAPTURAS) for (const [n, width] of [['esc', 1280], ['mov', 390]]) { await page.setViewportSize({ width, height: 800 }); await page.screenshot({ path: `${process.env.CAPTURAS}/al-${n}.png` }); }
  await pelea.getByRole('button', { name: 'Marcar como leída' }).click();
  await expect(pelea).toContainText('Leída'); await expect(campana).toHaveText('1');
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/al-leida.png` });
  // Se cierra con Escape o pulsando fuera, y no la quita cambiar de pestaña
  await page.keyboard.press('Escape'); await expect(caja).toBeHidden(); await expect(campana).toBeFocused();
  await campana.click(); await expect(caja).toBeVisible(); await page.locator('#titulo').click(); await expect(caja).toBeHidden(); await page.getByRole('tab', { name: 'Jugadores' }).click(); await expect(campana).toHaveText('1');
  await page.reload(); await expect(campana).toHaveText('1'); await campana.click();
  await page.getByRole('button', { name: 'Marcar todas como leídas' }).click();
  await expect(sin).toContainText('Leída'); await expect(campana).toHaveAccessibleName('Notificaciones: ninguna sin leer');
  // Si un administrador anula la muerte, puede usarlo
  await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.muertes.forEach(m => { m.anulada = true; }); }); });
  await page.goto('/jugar.html'); await mandar(page, [['muerto_pelea', 1, 1]]);
  await page.goto('/admin.html'); await expect(page.getByRole('row', { name: /OJO: pelea un muerto/ })).toHaveCount(1);
});
