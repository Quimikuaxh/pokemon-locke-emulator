import { test as base, expect } from '@playwright/test';
import { juegoDeGba, juegoDePrueba } from '../pruebas/juego-de-prueba.js';

export { expect };
export const test = base.extend({
  page: async ({ page }, usar) => {
    // Aunque config.js tenga los datos reales, las pruebas nunca hablan con el servidor de verdad
    await page.route('**/js/config.js*', r => r.fulfill({ contentType: 'text/javascript', body: "export const SUPABASE_URL = '', CLAVE_PUBLICA = '', CLIENTE_GOOGLE = '';" }));
    await page.route(/supabase\.co/, r => r.abort());
    await usar(page);
  }
});

const juego = Buffer.from(juegoDePrueba());
export const deGba = { Esmeralda: Buffer.from(juegoDeGba('esm')), 'Rojo Fuego': Buffer.from(juegoDeGba('rfvh')) };
export const elegirRom = (page, contenido = juego) => page.locator('input[type=file]').setInputFiles({ name: Object.values(deGba).includes(contenido) ? 'prueba.gba' : 'prueba.nds', mimeType: 'application/octet-stream', buffer: contenido });

export async function esperarJuego(page) {
  // En táctil los ajustes están plegados: se mira el grupo, no un botón visible
  await expect(page.locator('.ajustes:enabled')).toHaveCount(1, { timeout: 60_000 });
  await expect(page.locator('.telon')).toHaveCount(0);
}
/** Abre la página de juego y espera a que esté lista: el servidor de prueba y la pantalla se montan después de cargar. */
export async function abrir(page) {
  await page.goto('/jugar.html');
  await expect(page.getByRole('button', { name: /Elegir/ })).toBeVisible();
}
export async function jugar(page, contenido) {
  await abrir(page);
  await elegirRom(page, contenido);
  await esperarJuego(page);
}

/** Un punto de la pantalla de arriba: el juego de prueba la cambia de color con los botones. */
export async function colorDeArriba(page) {
  const c = await page.locator('.consola').boundingBox();
  return (await page.screenshot({ clip: { x: Math.round(c.x + c.width / 2), y: Math.round(c.y + c.height * 0.4), width: 2, height: 2 } })).toString('base64');
}
export const enElJuego = page => page.evaluate(() => document.activeElement.classList.contains('ejs_parent'));
/** Lo que sobresale la página de la ventana, y el panel de su caja. */
export const sobra = page => page.evaluate(() => {
  const d = document.documentElement, m = document.querySelector('.mando');
  return { alto: d.scrollHeight - innerHeight, ancho: d.scrollWidth - innerWidth, panel: m.scrollHeight - m.clientHeight };
});
