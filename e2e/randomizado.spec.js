// ROM randomizada de un jugador: el administrador la carga en la ficha, solo se sube el parche y el jugador la recibe al jugar.
import { createHash } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrir, elegirRom, esperarJuego } from './apoyo.js';
import { juegoDePrueba } from '../pruebas/juego-de-prueba.js';

const base = Buffer.from(juegoDePrueba()), nueva = Buffer.from(base);
nueva.writeUInt32LE(0x001F, base.indexOf(Buffer.from([0x10, 0x7E, 0, 0])));   // la pantalla de abajo pasa a roja
const archivo = (name, buffer) => ({ name, mimeType: 'application/octet-stream', buffer });
const sha = b => createHash('sha256').update(b).digest('hex');
const seccion = page => page.locator('section', { has: page.getByRole('heading', { name: 'ROM randomizada' }) });

async function fijarRom(page) {
  await page.goto('/admin.html');
  await page.getByRole('tab', { name: 'Ajustes' }).click();
  await page.getByLabel('Archivo de la ROM').setInputFiles(archivo('base.nds', base));
  await expect(page.getByText('ROM leída')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar ajustes' }).click();
  await expect(page.getByText('Ajustes guardados.')).toBeVisible();
}
async function ficha(page) {
  await page.goto('/admin.html');
  await page.getByRole('tab', { name: 'Jugadores' }).click();
  await page.getByRole('button', { name: 'Ver ficha' }).click();
  await expect(seccion(page)).toBeVisible();
}
/** Si el navegador no recuerda la ROM del locke (WebKit de pruebas, como una ventana privada de Safari), la ficha la pide. */
const cargar = async (page, b, conBase = base) => { const campo = page.getByLabel('ROM del locke, sin randomizar'); if (await campo.count()) await campo.setInputFiles(archivo('base.nds', conBase)); await page.getByLabel('ROM randomizada').setInputFiles(archivo('nacho.nds', b)); await seccion(page).getByRole('button', { name: /^Car|^Cambiar/ }).click(); };
/** Color de la pantalla de abajo del juego. */
async function abajo(page) {
  const c = await page.locator('.consola').boundingBox();
  const png = await page.screenshot({ clip: { x: Math.round(c.x + c.width / 2), y: Math.round(c.y + c.height * 0.75), width: 2, height: 2 } });
  return page.evaluate(async b => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()), x = Object.assign(document.createElement('canvas'), { width: 2, height: 2 }).getContext('2d'); x.drawImage(i, 0, 0); const [r, , a] = x.getImageData(0, 0, 1, 1).data; return r > 200 && a < 60 ? 'roja' : a > 200 ? 'azul' : 'otra'; }, png.toString('base64'));
}
const enNavegador = page => page.evaluate(async () => {
  const { leerRom, leerParche, huella } = await import('/js/almacen.js'), r = await leerRom(), p = await leerParche();
  return { rom: r && await huella(await r.archivo.arrayBuffer()), parche: p?.archivo.length ?? 0 };
});

test('el jugador juega con su ROM randomizada y en el navegador solo quedan la base y el parche @humo', async ({ page }) => {
  await fijarRom(page);
  await ficha(page);
  await cargar(page, nueva);
  await expect(page.getByText('Nacho ya tiene su ROM randomizada.')).toBeVisible({ timeout: 20_000 });
  await expect(seccion(page)).toContainText('nacho.nds');
  const pasos = async bajadas => {
    await abrir(page);
    await page.evaluate(() => { const f = window.fetch; window.bajadas = 0; window.fetch = (u, o) => { if (String(u).endsWith('#parche')) bajadas++; return f(u, o); }; });
    await elegirRom(page, base);
    await esperarJuego(page);
    expect(await page.evaluate(() => bajadas)).toBe(bajadas);
    await expect.poll(() => abajo(page), { timeout: 20_000 }).toBe('roja');
    const n = await enNavegador(page);
    if (n.rom) expect(n.rom).toBe(sha(base));
    expect(n.parche).toBeGreaterThan(0); expect(n.parche).toBeLessThan(2000);
  };
  await pasos(1);
  await pasos(0);   // la segunda vez no se descarga
});

test('la ficha explica por qué no vale una ROM y deja quitarla', async ({ page }) => {
  page.on('dialog', d => d.accept());
  await ficha(page);
  await expect(seccion(page)).toContainText('Antes hay que elegir la ROM del locke');
  await fijarRom(page);
  await ficha(page);
  await cargar(page, base);
  await expect(seccion(page).getByRole('status')).toHaveText('Esa es la ROM del locke sin randomizar.');
  const otro = Buffer.from(nueva); otro.write('IPGE', 12);
  await cargar(page, otro);
  await expect(seccion(page).getByRole('status')).toContainText('es de otro juego');
  // Sin la ROM del locke recordada, la pide
  await page.evaluate(async () => (await import('/js/almacen.js')).olvidarRom());
  await ficha(page);
  await expect(page.getByLabel('ROM del locke, sin randomizar')).toBeVisible();
  await cargar(page, nueva, nueva);
  await expect(seccion(page).getByRole('status')).toContainText('La ROM base no es la del locke');
  await cargar(page, nueva);
  await expect(seccion(page)).toContainText('Cargada', { timeout: 20_000 });
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 900, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await seccion(page).screenshot({ path: `${process.env.CAPTURAS}/r-${n}.png` }); }
  await seccion(page).getByRole('button', { name: 'Quitar' }).click();
  await expect(seccion(page)).toContainText('No tiene: juega con la ROM del locke tal cual.');
});

test('con la partida empezada no se cambia, y sin el parche no se puede entrar hasta volver a cargar el mismo', async ({ page }) => {
  await fijarRom(page);
  await ficha(page);
  await cargar(page, nueva);
  await expect(seccion(page)).toContainText('Cargada', { timeout: 20_000 });
  await page.evaluate(async () => { const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'); await transaccion(d => { d.partidas.push({ id: crypto.randomUUID(), orden: 1, jugador: JUGADOR, sesion: null, archivo: 'x', sha256: 'x', tiempo: 60, medallas: 0, avisos: [], momento: new Date().toISOString() }); }); });
  await ficha(page);
  await expect(seccion(page)).toContainText('Con la partida empezada no se puede cambiar');
  const subir = s => page.evaluate(async s => { const { llamar } = await import('/js/api.js'), { JUGADOR } = await import('/js/prueba/falso.js'); return llamar('admin_randomizado_subir', { jugador: JUGADOR, sha256: s }).then(() => 'bien', e => e.message); }, s);
  expect(await subir('0'.repeat(64))).toContain('ya tiene una partida guardada');
  // Como queda al restaurar una copia de seguridad
  await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.randomizados[0].archivo = null; d.randomizados[0].clave = null; }); });
  await abrir(page);
  await elegirRom(page, base);
  await expect(page.getByRole('alert')).toContainText('Falta cargar tu ROM randomizada');
  await ficha(page);
  await expect(seccion(page)).toContainText('Falta cargarla otra vez');
  await cargar(page, nueva);
  await expect(seccion(page).getByText('Cargada', { exact: true })).toBeVisible({ timeout: 20_000 });
});
