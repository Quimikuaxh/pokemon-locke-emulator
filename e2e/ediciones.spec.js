// Fin de un locke: exportar los datos, enteros o por partes, y dejarlo todo limpio para el siguiente.
import { execFileSync } from 'node:child_process';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './apoyo.js';
import { partida, pokemon } from '../pruebas/fabrica.js';
import { juegoDePrueba } from '../pruebas/juego-de-prueba.js';

const base = Buffer.from(juegoDePrueba()), nueva = Buffer.from(base); nueva.fill(7, 0x3000, 0x3100);
const save = Buffer.from(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], tiempo: 60 }));
const archivo = (name, buffer) => ({ name, mimeType: 'application/octet-stream', buffer });
const leerZip = f => JSON.parse(execFileSync('python3', ['-c', 'import zipfile,sys,json,base64;z=zipfile.ZipFile(sys.argv[1]);print(json.dumps({n:base64.b64encode(z.read(n)).decode() for n in z.namelist()}))', f], { maxBuffer: 1e8 }));
const texto = b => Buffer.from(b, 'base64').toString('utf8');
const panel = (page, n) => page.locator('section', { has: page.getByRole('heading', { name: n }) });

async function preparar(page) {
  await page.goto('/admin.html');
  await page.getByRole('tab', { name: 'Ajustes' }).click();
  await page.getByLabel('Archivo de la ROM').setInputFiles(archivo('base.nds', base));
  await expect(page.getByText('ROM leída')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar ajustes' }).click();
  await expect(page.getByText('Ajustes guardados.')).toBeVisible();
  await page.getByRole('tab', { name: 'Jugadores' }).click();
  await page.getByRole('button', { name: 'Ver ficha' }).click();
  await page.getByLabel('ROM randomizada').setInputFiles(archivo('n.nds', nueva));
  const b = page.getByLabel('ROM del locke, sin randomizar'); if (await b.count()) await b.setInputFiles(archivo('base.nds', base));
  await page.getByRole('button', { name: 'Cargar', exact: true }).click();
  await expect(page.getByText('Nacho ya tiene su ROM randomizada.')).toBeVisible({ timeout: 20_000 });
  await page.evaluate(async s => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), momento = new Date().toISOString();
    await sb.storage.from('partidas').upload(JUGADOR + '/p.sav.gz', await flujo(Uint8Array.from(atob(s), c => c.charCodeAt(0)), new CompressionStream('gzip')));
    await transaccion(d => {
      d.partidas.push({ id: crypto.randomUUID(), orden: 1, jugador: JUGADOR, sesion: null, archivo: JUGADOR + '/p.sav.gz', sha256: 'x', tiempo: 60, medallas: 0, avisos: [], momento });
      d.muertes.push({ id: 1, jugador: JUGADOR, clave: 'a', especie_nombre: 'Rattata', nivel: 5, ruta: '=Ruta; 29', anulada: false, momento });
    });
  }, save.toString('base64'));
  await page.getByRole('tab', { name: 'Ajustes' }).click();
  const pide = page.getByLabel('ROM del locke, para incluir'); await page.waitForTimeout(300);
  if (await pide.isVisible()) await pide.setInputFiles(archivo('base.nds', base));
}
async function descargar(page, boton) {
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 30_000 }), panel(page, 'Exportar los datos').getByRole('button', { name: boton, exact: true }).click()]);
  return { nombre: d.suggestedFilename(), datos: leerZip(await d.path()) };
}

test('exportar todo junto o por partes', async ({ page }) => {
  await preparar(page);
  const t = await descargar(page, 'Descargar todo');
  expect(t.nombre).toMatch(/^XDESEROS-todo-\d{4}-\d\d-\d\d\.zip$/);
  const nombres = Object.keys(t.datos), sav = nombres.find(n => n.endsWith('.sav'));
  expect(nombres.map(n => n.endsWith('.sav') ? 'sav' : n).sort()).toEqual(['jugadores.csv', 'randomizados/LEEME.txt', 'randomizados/Nacho.bps', 'registro/capturas.csv', 'registro/muertes.csv', 'registro/registro.csv', 'sav']);
  expect(sav).toMatch(/^partidas\/Nacho\//);
  expect(Buffer.from(t.datos[sav], 'base64').equals(save)).toBe(true);
  expect(texto(t.datos['jugadores.csv'])).toContain('Nacho;nacho@prueba.local;Sí;10;1;');
  expect(texto(t.datos['registro/registro.csv'])).toContain('Nacho;ROM randomizada cargada;n.nds');
  expect(texto(t.datos['registro/muertes.csv'])).toContain(`"'=Ruta; 29"`);   // Excel no lo toma por una fórmula
  expect(texto(t.datos['randomizados/Nacho.bps']).slice(0, 4)).toBe('BPS1');
  expect(Object.keys((await descargar(page, 'Jugadores')).datos)).toEqual(['jugadores.csv']);
  expect(Object.keys((await descargar(page, 'Partidas')).datos)).toEqual([sav]);
  await expect(panel(page, 'Exportar los datos').getByRole('status')).toHaveText('Descarga lista.');
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 900, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await panel(page, 'Empezar otro locke').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${process.env.CAPTURAS}/x-${n}.png`, fullPage: true }); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('empezar otro locke lo borra todo menos los ajustes y los administradores, y solo si se escribe el título', async ({ page }) => {
  await preparar(page);
  await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.config[0].vidas_iniciales = 7; }); });
  const estado = () => page.evaluate(async () => {
    const { transaccion } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js');
    return transaccion(d => ({ filas: ['jugadores', 'sesiones', 'eventos', 'partidas', 'capturas', 'muertes', 'randomizados'].map(t => d[t].length), admins: d.admins.length, rom: d.config[0].rom_sha256, perfil: d.config[0].perfil, vidas: d.config[0].vidas_iniciales })).then(async r => ({ ...r, archivos: (await sb.storage.from('partidas').list('')).data.length }));
  });
  let escribe = 'otra cosa'; page.on('dialog', d => d.accept(escribe));
  const boton = page.getByRole('button', { name: 'Borrar todo y empezar otro' });
  await boton.click();
  await expect(page.getByText('No se ha borrado nada.')).toBeVisible();
  expect((await estado()).filas[0]).toBe(1);
  escribe = 'XDESEROS';
  await boton.click();
  await expect(page.getByText('Todo limpio: 1 jugador borrado.')).toBeVisible();
  expect(await estado()).toEqual({ filas: [0, 0, 0, 0, 0, 0, 0], admins: 1, rom: null, perfil: null, vidas: 7, archivos: 0 });
  await page.getByRole('tab', { name: 'Jugadores' }).click();
  await expect(page.getByText('Todavía no has elegido la ROM del locke.')).toBeVisible();
});
