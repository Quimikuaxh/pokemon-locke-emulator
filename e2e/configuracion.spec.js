// Cartas, ruleta y ajustes de un locke a otro: qué hay que adaptar al juego nuevo, y el archivo para llevárselos.
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './apoyo.js';

const panel = (page, n) => page.locator('.panel', { has: page.getByRole('heading', { name: n }) });
const PUNTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const base = { texto: '', color: '#3f7fc4', activa: true }, objeto = n => ({ tipo: 'objetos', objetos: [{ n, c: 1 }] });
const CARTAS = [{ nombre: 'Merienda', efecto: objeto(17) }, { nombre: 'Escama', efecto: objeto(537) }, { nombre: 'Ataque', efecto: objeto(351) }].map(c => ({ ...base, rareza: 'comun', juego: 'bw', ...c }));
const RULETA = [{ nombre: 'Vida', efecto: { tipo: 'vida', cantidad: 1 } }, { nombre: 'Snivy', efecto: { tipo: 'pokemon', especie: 495 } }].map(({ ...p }) => ({ color: '#3f7fc4', peso: 10, activa: true, juego: 'bw', ...p }));
const ENTRENADORES = [{ e: 'Líder Aloe', que: 'cofres', n: 2, cada: false }];

const db = (page, f, x) => page.evaluate(async ([f, x]) => { const { transaccion } = await import('/js/prueba/falso.js'); return transaccion(d => new Function('d', 'x', f)(d, x)); }, [f, x]);
/** Un locke de ese juego con lo que venía de otro de Negro. */
async function preparar(page, perfil) {
  await page.goto('/admin.html'); await expect(page.getByRole('tab', { name: 'Premios' })).toBeVisible();
  const id = await page.evaluate(async p => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p)))].map(x => x.toString(16).padStart(2, '0')).join(''), PUNTO);
  await db(page, `Object.assign(d.config[0], { rom_sha256: 'a'.repeat(64), rom_nombre: 'x.nds', perfil: x.perfil, vidas_iniciales: 7, medalla_tiradas: 2, premios_entrenadores: x.e, objetos_iniciales: [{ n: 537, c: 1 }, { n: 17, c: 5 }] });
    d.cartas = x.c.map((c, i) => ({ id: 10 + i, dibujo: i ? null : x.id, ...c })); d.ruleta = x.r.map((p, i) => ({ id: 20 + i, ...p })); d.dibujos = [{ id: x.id, datos: x.punto, creado: new Date().toISOString() }]; d.sec = 500`, { perfil, c: CARTAS, r: RULETA, e: ENTRENADORES, id, punto: PUNTO });
  await page.reload(); return id;
}
const sinFallos = async page => expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => [v.id, ...v.nodes.map(n => n.html.slice(0, 150))])).toEqual([]);

test('lo que no vale en el juego nuevo queda marcado y no sale hasta adaptarlo', async ({ page }) => {
  await preparar(page, 'hgss');
  await page.getByRole('tab', { name: 'Premios' }).click();
  await expect(page.getByText('Hay que adaptar a este juego 2 cartas y 1 premio de la ruleta.')).toBeVisible();
  const mazo = panel(page, '3 cartas'), carta = n => mazo.locator('.enmano', { hasText: n });
  await expect(carta('Merienda')).toContainText('Probabilidad: 100 %'); await expect(carta('Escama')).toContainText('Escama Bella no se puede dar en este juego'); await expect(carta('Ataque')).toContainText('MT24 puede enseñar otro ataque');
  await expect(panel(page, 'Ruleta').getByRole('row', { name: /^Snivy/ })).toContainText('no existe en este juego'); await expect(panel(page, 'Ruleta').getByRole('row', { name: /^Vida/ })).toContainText('100 %');
  await expect(panel(page, 'Premios por ganar a un entrenador')).toContainText('Hay 1 premio por entrenadores de otro juego'); await sinFallos(page);
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 900, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/premios-${n}.png`, fullPage: true }); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  // De los cofres y la ruleta solo sale lo que vale
  await db(page, `const j = d.jugadores[0]; d.cofres.push({ id: 200, jugador: j.id, dado: new Date().toISOString(), abierto: null, cartas: 10 }); j.tiradas = 3`);
  await page.goto('/jugar.html'); await page.getByRole('button', { name: /Abrir un cofre/ }).click(); await expect(page.getByRole('dialog')).toContainText('Has conseguido 10 cartas');
  expect(await db(page, `return [...new Set(d.cartas_jugador.map(c => c.carta.nombre))]`)).toEqual(['Merienda']);
  const giros = await page.evaluate(async () => { const { llamar } = await import('/js/api.js'), r = []; for (let i = 0; i < 3; i++) r.push((await llamar('girar')).sale); return r; }); expect(giros).toEqual([20, 20, 20]);

  // La MT se da por buena tal cual; la que no existe hay que cambiarla
  await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click();
  await expect(page.getByRole('button', { name: 'Dejar así Escama' })).toHaveCount(0); await page.getByRole('button', { name: 'Dejar así Ataque' }).click(); await expect(page.getByText('Carta revisada.')).toBeVisible();
  await expect(carta('Ataque')).toContainText('Probabilidad: 50 %');
  await page.getByRole('button', { name: 'Cambiar Escama' }).click(); const editor = panel(page, 'Cambiar carta'); await editor.getByLabel('Objeto', { exact: true }).fill('Poción'); await editor.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByText('Hay que adaptar a este juego 1 premio de la ruleta.')).toBeVisible();
  const e = panel(page, 'Premios por ganar a un entrenador'); await expect(e.getByLabel('Entrenador')).toHaveValue('Líder Aloe');
  await e.getByLabel('Entrenador').selectOption('Líder Pegaso'); await e.getByRole('button', { name: 'Guardar premios' }).click(); await expect(page.getByText('Premios por entrenador guardados.')).toBeVisible();
  await expect(e).not.toContainText('otro juego'); expect(await db(page, 'return d.config[0].premios_entrenadores[0].e')).toBe('Líder Pegaso');
});

test('los objetos iniciales que no existen en el juego se avisan', async ({ page }) => {
  await preparar(page, 'hgss'); await page.getByRole('tab', { name: 'Ajustes' }).click();
  await expect(panel(page, 'Objetos con los que se empieza')).toContainText('En este juego no se pueden dar: Escama Bella.');
});

test('la configuración se descarga y se carga en un locke de otro juego', async ({ page }) => {
  page.on('dialog', d => d.accept());
  const id = await preparar(page, 'bw'), p = panel(page, 'Guardar o cargar la configuración');
  await page.getByRole('tab', { name: 'Ajustes' }).click();
  const [d] = await Promise.all([page.waitForEvent('download'), p.getByRole('button', { name: 'Descargar configuración' }).click()]);
  expect(d.suggestedFilename()).toMatch(/^XDESEROS-configuracion-\d{4}-\d\d-\d\d\.json$/);
  const buffer = readFileSync(await d.path()), j = JSON.parse(buffer); expect(j).toMatchObject({ juego: 'bw', ajustes: { vidas_iniciales: 7 }, premios: { premios_entrenadores: ENTRENADORES }, dibujos: { [id]: PUNTO } });
  expect(buffer.toString()).not.toMatch(/rom_|a{64}|nacho/i); await sinFallos(page);
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 900, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await p.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.CAPTURAS}/config-${n}.png` }); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  const cargar = async (name, contenido, modo) => { await p.getByLabel('Archivo para cargar').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(contenido) }); if (modo) await p.getByLabel('Las cartas y la ruleta del archivo').selectOption(modo); await p.getByRole('button', { name: 'Cargar archivo' }).click(); };
  const hay = () => db(page, 'return { cartas: d.cartas.map(c => c.nombre), ruleta: d.ruleta.map(c => c.nombre), dibujos: d.dibujos.length, vidas: d.config[0].vidas_iniciales, tiradas: d.config[0].medalla_tiradas }');
  await cargar('otro.json', '{"a":1}'); await expect(p.getByRole('status')).toHaveText('Ese archivo no es una configuración descargada de aquí.');

  // Locke nuevo de otro juego, con una carta ya puesta
  await db(page, `Object.assign(d.config[0], { perfil: 'hgss', vidas_iniciales: 10, medalla_tiradas: 0, premios_entrenadores: [], objetos_iniciales: [] }); d.cartas = [{ ...d.cartas[0], id: 90 }, { ...d.cartas[0], id: 91, nombre: 'Propia', dibujo: null, juego: 'hgss' }]; d.ruleta = []; d.dibujos = d.dibujos.slice()`); await page.reload(); await page.getByRole('tab', { name: 'Ajustes' }).click();
  // Un archivo con algo mal no guarda nada
  await cargar('mal.json', JSON.stringify({ ...j, ruleta: [{ ...j.ruleta[0], efecto: { tipo: 'vida', cantidad: 0 } }] })); await expect(p.getByRole('status')).toContainText('Premio «Vida»'); expect((await hay()).cartas).toEqual(['Merienda', 'Propia']);
  // Añadir: la repetida no se duplica
  await cargar('c.json', buffer); await expect(page.getByText('Archivo cargado: 2 cartas nuevas y 2 premios nuevos en la ruleta. Hay que adaptar al juego 2 cartas y 1 premio de la ruleta: están en «Premios».')).toBeVisible();
  expect(await hay()).toEqual({ cartas: ['Merienda', 'Propia', 'Escama', 'Ataque'], ruleta: ['Vida', 'Snivy'], dibujos: 1, vidas: 7, tiradas: 2 });
  // Sustituir, solo las cartas
  for (const n of [/^Ruleta/, /^Premios por medalla/, /^Vidas, reglas/]) await p.getByRole('checkbox', { name: n }).uncheck();
  await db(page, 'd.config[0].vidas_iniciales = 3'); await cargar('c.json', buffer, 'si'); await expect(page.getByText('Archivo cargado: 3 cartas nuevas.')).toBeVisible();
  expect(await hay()).toEqual({ cartas: ['Merienda', 'Escama', 'Ataque'], ruleta: ['Vida', 'Snivy'], dibujos: 1, vidas: 3, tiradas: 2 }); expect(await db(page, 'return d.cartas[0].dibujo')).toBe(id);
});
