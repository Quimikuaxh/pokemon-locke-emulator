// «Mis Pokémon»: el jugador ve los IV y EV de los suyos mientras juega, si el locke lo permite.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrir, elegirRom, esperarJuego } from './apoyo.js';
import { partida, pokemon } from '../pruebas/fabrica.js';

const SAVE = Buffer.from(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7, habilidad: 66, nivel: 14, evs: [0, 6, 0, 12, 0, 0] })], cajas: [pokemon({ pid: 0x3333, especie: 25, lugar: 9, exp: 125 }), pokemon({ pid: 0x4444, especie: 175, lugar: 9, huevo: true })], medallas: 1, tiempo: 5400 })).toString('base64');
const falso = page => page.route('**/js/emulador.js*', r => r.fulfill({ contentType: 'text/javascript', body: `export async function arrancar({ partida }) { let save = partida; window.falso = { guardar: s => { save = s; } };
  return { emu: { paused: false }, ram: () => new Uint8Array(16), partida: () => save, pausar() {}, turbo() {}, volumen: () => 0.5, abrirControles() {}, enfocar() { window.enfocado = true; }, pulsar() {} }; }` }));
// En el juego lleva ya más EV que al guardar, y 31 en todo
const HILO = `onmessage = ({ data }) => postMessage({ ram: data.ram, r: { ocupada: false, mons: [], rivales: [], general: { perfil: 'hgss', gen: 4, base: 0, tiempo: 6000, tid: 1, lugar: 126, medallas: 1, insignias: 1, liga: false, pos: '1', dinero: 0, mochila: null, vencidos: null, hayPokemon: true,
  equipo: [{ clave: '1234abcd-d4313039', especie: 155, nivel: 14, nivelCaptura: 5, naturaleza: 13, habilidad: 66, gen: 4, lugar: 7, ps: 30, psMax: 38, exp: 3000, objeto: 17, movs: [33, 52, 0, 0], pps: [35, 25, 0, 0], ivs: 0x3FFFFFFF, evs: 90, ev: [0, 60, 0, 30, 0, 0], mote: 'Fuego', variocolor: true, esHuevo: false, valores: [38, 25, 20, 31, 22, 24] }] } } }, [data.ram]);`;

test('se ven el equipo de ahora y las cajas del último guardado, sin tocar el juego', async ({ page }) => {
  await falso(page); await page.route('**/generado/trabajador.js*', r => r.fulfill({ contentType: 'text/javascript', body: HILO })); await abrir(page); await elegirRom(page); await esperarJuego(page);
  const boton = page.getByRole('button', { name: 'Mis Pokémon' }), d = page.getByRole('dialog', { name: 'Mis Pokémon' }), f = d.locator('.ficha-pk'), fila = n => f.getByRole('row', { name: new RegExp('^' + n) });
  await page.waitForTimeout(2500); await boton.click(); await expect(d).toContainText('Como está ahora mismo.'); await expect(d).toContainText('Las cajas se verán cuando guardes en el juego.');
  await expect(f.getByRole('heading', { name: 'Fuego' })).toBeVisible(); await expect(f).toContainText('Alegre (+Velocidad −At. esp.)'); await expect(f).toContainText('Placaje, Ascuas'); await expect(f).toContainText('Poción');
  await expect(fila('Ataque').getByRole('cell')).toHaveText(['25', '31', '60']); await expect(fila('Total').getByRole('cell')).toHaveText(['', '', '186', '90/510']);
  await page.evaluate(() => { window.enfocado = false; }); await d.getByRole('button', { name: 'Cerrar' }).click(); await expect(d).toHaveCount(0); expect(await page.evaluate(() => window.enfocado)).toBe(true);

  await page.evaluate(b => falso.guardar(Uint8Array.from(atob(b), c => c.charCodeAt(0))), SAVE); await boton.click();
  const caja = d.getByRole('group', { name: 'Caja', exact: true }); await expect(d.getByLabel('Caja a la vista')).toContainText('Caja 1 (2 de 30)'); await caja.getByRole('button', { name: /Pikachu/ }).click(); await expect(f.getByRole('heading', { name: 'Pikachu' })).toBeFocused();
  await caja.getByRole('button', { name: 'Huevo' }).click(); await expect(f).toContainText('Sus datos se verán cuando nazca.'); await expect(d).not.toContainText('Togepi');   // qué hay dentro no se dice
  await d.getByRole('button', { name: 'Fuego, Cyndaquil, nivel 14, variocolor' }).click(); expect(await d.locator('input').count()).toBe(0);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  for (const [n, width, height] of [['esc', 1280, 800], ['mov', 360, 740], ['tum', 740, 360]]) { await page.setViewportSize({ width, height }); expect(await d.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0); if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/mis-${n}.png` }); }
  await page.keyboard.press('Escape'); await expect(d).toHaveCount(0);
});

test('el administrador lo quita en los ajustes', async ({ page }) => {
  await falso(page); await abrir(page); await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Ajustes del locke' }).click();
  const casilla = page.getByLabel('Que los jugadores vean los IV y EV de sus Pokémon mientras juegan'); await expect(casilla).toBeChecked(); await casilla.uncheck(); await page.getByRole('button', { name: 'Guardar ajustes' }).click(); await expect(page.getByText('Ajustes guardados.')).toBeVisible();
  await page.goto('/jugar.html'); await elegirRom(page); await esperarJuego(page); await expect(page.getByRole('button', { name: 'Abrir un ticket' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Mis Pokémon' })).toHaveCount(0);
});
