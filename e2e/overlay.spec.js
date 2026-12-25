// Overlay para OBS: el jugador crea su dirección, la página enseña su equipo y la administración carga la imagen de detrás.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrir } from './apoyo.js';

const poner = (page, equipo) => page.evaluate(async equipo => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.overlays[0].equipo = equipo; }); }, equipo);
const suceso = (page, tipo, datos) => page.evaluate(async ([tipo, datos]) => { const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'); await transaccion(d => { d.eventos.push({ id: ++d.sec, uid: crypto.randomUUID(), jugador: JUGADOR, sesion: null, tipo, datos, momento: new Date().toISOString() }); }); }, [tipo, datos]);
async function crear(page) {
  await abrir(page); await page.getByRole('heading', { name: 'Overlay para OBS' }).click();
  await page.getByRole('button', { name: 'Crear mi overlay' }).click();
  return page.getByLabel('Tu dirección').inputValue();
}
const EQUIPO = [{ especie: 155, nombre: 'Cyndaquil', nivel: 12 }, { especie: 16, nombre: 'Pidgey', nivel: 9, caido: true }, { huevo: true }];

test('el jugador crea su overlay, lo ajusta, cambia la dirección y lo quita', async ({ page }) => {
  const url = await crear(page); expect(url).toMatch(/\/obs\.html#[0-9a-f]{32}$/);
  expect((await new AxeBuilder({ page }).include('.plegado').analyze()).violations).toEqual([]);
  await page.getByLabel('Con hueco para la cámara').uncheck(); await expect(page.getByText('Guardado.')).toBeVisible();
  page.on('dialog', d => d.accept());
  await page.getByRole('button', { name: 'Cambiar la dirección' }).click(); await expect(page.getByText('Dirección cambiada.')).toBeVisible();
  const otra = await page.getByLabel('Tu dirección').inputValue(); expect(otra).not.toBe(url);
  await expect(page.getByLabel('Con hueco para la cámara')).not.toBeChecked();
  const vista = await page.context().newPage(); await vista.route('**/js/config.js*', r => r.fulfill({ contentType: 'text/javascript', body: "export const SUPABASE_URL = '', CLAVE_PUBLICA = '', CLIENTE_GOOGLE = '';" }));
  await vista.goto(url); await expect(vista.getByText('Esta dirección no vale.')).toBeVisible();
  await vista.goto(otra); await expect(vista.locator('#escena.sin .hueco-obs')).toHaveCount(6); await vista.close();
  await page.getByRole('button', { name: 'Quitar', exact: true }).click(); await expect(page.getByRole('button', { name: 'Crear mi overlay' })).toBeVisible();
});

test('la página de OBS enseña el equipo, las capturas y las muertes nuevas', async ({ page }) => {
  const url = await crear(page); await poner(page, EQUIPO); await suceso(page, 'captura', { especie: 19, pokemon: 'Rattata', nivel: 3 });
  await page.goto(url);
  await expect(page.locator('.poke')).toHaveCount(3); await expect(page.locator('.hueco-obs')).toHaveCount(3); await expect(page.locator('.caido')).toContainText('Pidgey');
  await expect(page.locator('.nick')).toHaveText('Nacho');
  expect(await page.evaluate(() => [document.documentElement, document.body].map(e => getComputedStyle(e).backgroundColor + getComputedStyle(e).backgroundImage))).toEqual(Array(2).fill('rgba(0, 0, 0, 0)none'));
  await expect(page.locator('.aviso-obs')).toBeHidden();   // la de antes de abrir no se enseña
  await suceso(page, 'captura', { especie: 163, pokemon: 'Hoothoot', nivel: 4 }); await expect(page.locator('.aviso-obs')).toContainText('Hoothoot · Nv. 4', { timeout: 10_000 });
  await suceso(page, 'muerte', { especie: 163, pokemon: 'Hoothoot', nivel: 4, no_cuenta: 'inicio' }); await suceso(page, 'muerte', { especie: 155, pokemon: 'Cyndaquil', nivel: 12 });
  await expect(page.locator('.aviso-obs.muerte')).toContainText('Cyndaquil', { timeout: 15_000 });
});

test('el equipo llega al overlay mientras se juega y al guardar', async ({ page }) => {
  await crear(page);
  const r = await page.evaluate(async () => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'), { llamar } = await import('/js/api.js'), s = crypto.randomUUID(), t = new Date().toISOString();
    await transaccion(d => { d.sesiones.push({ id: s, jugador: JUGADOR, inicio: t, latido: t, fin: null, motivo: null }); d.muertes.push({ id: 9, jugador: JUGADOR, clave: 'b', anulada: false }); });
    await llamar('latido', { sesion: s, tiempo: 5, eventos: [], equipo: [{ clave: 'a', especie: 155, nivel: 6, ps: 20 }, { clave: 'b', especie: 16, nivel: 4, ps: 15 }] });
    return transaccion(d => d.overlays[0].equipo);
  });
  expect(r).toEqual([{ especie: 155, nombre: 'Cyndaquil', nivel: 6 }, { especie: 16, nombre: 'Pidgey', nivel: 4, caido: true }]);
});

test('la administración carga la imagen y se le abren los huecos', async ({ page, browserName }) => {
  const url = await crear(page); await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Ajustes' }).click();
  const imagen = (w, h) => page.evaluate(async ([w, h]) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), p = c.getContext('2d'); p.fillStyle = '#336699'; p.fillRect(0, 0, w, h); return c.toDataURL().split(',')[1]; }, [w, h]);
  const cargar = async (w, h) => page.getByLabel('Imagen con cámara').setInputFiles({ name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(await imagen(w, h), 'base64') });
  await cargar(800, 800); await expect(page.getByText('tiene que ser de 1920×1080')).toBeVisible();
  await cargar(1920, 1080); await expect(page.getByRole('img', { name: 'Imagen del overlay con cámara' })).toBeVisible();
  const [baja] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Plantilla sin cámara' }).click()]); expect(baja.suggestedFilename()).toBe('plantilla-overlay-sin-camara.png');
  await page.goto(url); await expect(page.locator('#escena.propio .fondo')).toBeVisible();
  // Se repite: en WebKit, el primer dibujo en un lienzo sale a veces vacío aunque la imagen esté bien
  const alfa = () => page.evaluate(async () => { const f = document.querySelector('.fondo'); await f.decode(); const p = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }).getContext('2d'); p.drawImage(f, 0, 0); return [[1500, 500], [600, 300], [1180, 500]].map(([x, y]) => p.getImageData(x, y, 1, 1).data[3]); });
  await expect.poll(alfa).toEqual([0, 0, 255]);
});
