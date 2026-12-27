import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrir, elegirRom, esperarJuego } from './apoyo.js';
import { PERFILES } from '../docs/js/nucleo/partida.js';
import { nombreLugar } from '../docs/js/nucleo/pk.js';
import { pokemon, general } from '../pruebas/fabrica.js';

const { zonas, salvajes } = PERFILES.hgss, R29 = zonas.findIndex((l, i) => nombreLugar(l, 4) === 'Ruta 29' && salvajes.has(i));
const captura = async (page, n) => { if (process.env.CAPTURAS) for (const [t, w, a] of [['esc', 1280, 800], ['mov', 390, 800]]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/${n}-${t}.png` }); } };
const accesible = async page => expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
/** Emulador de mentira: la memoria la pone cada prueba, y cuenta las teclas que le llegan. */
async function jugarFalso(page) {
  await page.route('**/js/emulador.js*', r => r.fulfill({ contentType: 'text/javascript', body: `export async function arrancar({ partida }) { window.falso = {};
    return { emu: { paused: false }, ram: () => window.falso.ram?.slice() ?? null, partida: () => partida, pausar() {}, turbo() {}, volumen: () => 0.5, abrirControles() {}, enfocar() {}, pulsar() {} }; }` }));
  await abrir(page); await elegirRom(page); await esperarJuego(page);
}
let tiempo = 3600;
const poner = (page, { otros = [], x = 1 } = {}) => {
  const ram = new Uint8Array(0x60000); general(ram, 0x10000, 'hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], mapa: R29, mochila: { 4: 5 }, medallas: 1, tiempo: tiempo++, x }); otros.forEach((m, i) => ram.set(m, 0x40000 + i * 0x400));
  return page.evaluate(b => { falso.ram = Uint8Array.from(atob(b), c => c.charCodeAt(0)); }, Buffer.from(ram).toString('base64'));
};

test('capturar en una ruta ya gastada avisa al jugador', async ({ page }) => {
  await jugarFalso(page); await poner(page); const aviso = page.locator('.ventanita.mal');
  await expect(page.locator('.ventanita', { hasText: 'Ruta 29' })).toBeVisible();
  await poner(page, { otros: [pokemon({ pid: 77, especie: 16, nivel: 3 })] }); await page.waitForTimeout(3500);
  await poner(page, { x: 2 }); await page.waitForTimeout(2500); await expect(aviso).toHaveCount(0);
  await poner(page, { x: 2, otros: [pokemon({ pid: 78, especie: 163, nivel: 3 })] }); await page.waitForTimeout(3500); await expect(aviso).toHaveCount(0);
  await poner(page, { x: 2, otros: [pokemon({ pid: 78, especie: 163, nivel: 3, lugar: zonas[R29] })] });
  await expect(aviso).toContainText('Esta captura no cuenta'); await expect(aviso).toContainText('Ya habías gastado la captura de Ruta 29.');
  await captura(page, 'gastada');
});

test('un ticket sin estar jugando llega a los administradores, que lo resuelven', async ({ page }) => {
  await abrir(page); await page.getByRole('heading', { name: 'Abrir un ticket' }).click();
  await page.getByLabel('Descripción').fill('<b>No me deja</b> entrar\ncon mi ROM.'); await accesible(page); await captura(page, 'ticket-antes');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('Enviado. Los administradores ya pueden verlo.')).toBeVisible(); await expect(page.getByLabel('Descripción')).toHaveValue('');

  await page.goto('/admin.html');
  await expect(page.getByRole('row', { name: /Nacho.*Abre un ticket.*No me deja/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Notificaciones: 1 sin leer' })).toBeVisible();
  await page.getByRole('tab', { name: 'Tickets' }).click();
  const suya = page.getByRole('row', { name: /Nacho.*<b>No me deja<\/b> entrar.*con mi ROM\..*0 medallas, 0:00 jugadas, escrito sin jugar/ });
  await expect(suya).toBeVisible(); await accesible(page); await captura(page, 'ticket-admin');
  await suya.getByRole('button', { name: 'Marcar como resuelto el ticket de Nacho' }).click();
  await expect(page.getByText('No hay tickets pendientes.')).toBeVisible();
  await page.getByLabel('Mostrar').selectOption('Resueltos'); await expect(suya).toBeVisible();
  await suya.getByRole('button', { name: 'Volver a abrir el ticket de Nacho' }).click();
  await expect(page.getByText('Ninguno resuelto todavía.')).toBeVisible();
});

test('un ticket jugando lleva dónde está, y lo que se escribe no llega al juego', async ({ page }) => {
  await jugarFalso(page); await poner(page); await expect(page.locator('.ventanita', { hasText: 'Ruta 29' })).toBeVisible();
  await page.evaluate(() => { window.teclas = 0; addEventListener('keydown', () => { teclas++; }); });
  await captura(page, 'jugando');
  await page.getByRole('button', { name: 'Abrir un ticket' }).click();
  const ventana = page.getByRole('dialog', { name: 'Abrir un ticket' }); await expect(ventana.getByLabel('Descripción')).toBeFocused();
  await page.keyboard.type('Se ha quedado parado.'); expect(await page.evaluate(() => teclas)).toBe(0); await accesible(page); await captura(page, 'ticket-jugando');
  await ventana.getByRole('button', { name: 'Enviar' }).click();
  await expect(ventana).toHaveCount(0); await expect(page.locator('.ventanita.bien')).toContainText('Ticket enviado');
  await page.getByRole('button', { name: 'Abrir un ticket' }).click(); await page.keyboard.press('Escape'); await expect(ventana).toHaveCount(0);
  await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Tickets' }).click();
  await expect(page.getByRole('row', { name: /Se ha quedado parado\..*Ruta 29, 1 medalla, 1:00 jugadas, escrito jugando/ })).toBeVisible();
});

test('no se aceptan tickets vacíos, demasiado largos ni más de 5 sin resolver', async ({ page }) => {
  await abrir(page);
  const r = await page.evaluate(async () => { const { llamar } = await import('/js/api.js'), t = texto => llamar('ticket', { texto }).then(() => 'bien', e => e.message);
    const l = [await t('   '), await t('x'.repeat(1001))]; for (let i = 0; i < 6; i++) l.push(await t('Ticket número ' + i)); return l; });
  expect(r).toEqual(['Escribe qué ha pasado.', 'El texto es demasiado largo: el máximo son 1000 letras.', ...Array(5).fill('bien'), 'Ya tienes 5 tickets sin resolver. Espera a que los administradores los miren.']);
});
