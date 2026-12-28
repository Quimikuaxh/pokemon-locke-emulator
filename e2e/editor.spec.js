// El editor de partidas: el administrador cambia la de un jugador en la web o con un archivo, y al jugador le sale al volver a entrar.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, elegirRom, esperarJuego } from './apoyo.js';
import { partida, pokemon } from '../pruebas/fabrica.js';
import { juegoDePrueba } from '../pruebas/juego-de-prueba.js';
import { createHash } from 'node:crypto';

const ROM = createHash('sha256').update(Buffer.from(juegoDePrueba())).digest('hex');
const DATOS = { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7, exp: 125, ps: 9 }), pokemon({ pid: 0x2222, especie: 19, lugar: 7, exp: 125 })], cajas: [pokemon({ pid: 0x3333, especie: 25, lugar: 9, exp: 125 })], tiempo: 600, mochila: { 17: 5 }, dinero: 3000 };
const panel = (page, n) => page.locator('.panel', { has: page.getByRole('heading', { name: n, exact: true }) });
const foto = (page, n) => process.env.CAPTURAS && page.screenshot({ path: `${process.env.CAPTURAS}/${n}-${page.viewportSize().width}.png`, fullPage: true });
const graves = async page => (await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id);

/** Un jugador con partida y la ROM ya leída (datos inventados). */
async function preparar(page, { sesion = false } = {}) {
  await page.goto('/jugar.html'); await expect(page.getByRole('button', { name: /Elegir/ })).toBeVisible();
  await page.evaluate(async ({ s, rom, sesion }) => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), momento = new Date().toISOString();
    const especie = () => ({ c: 3, s: 127, a: 70, h: [51, 77], b: [55, 55, 50, 55, 45, 65], n: [1, 33, 1, 28, 9, 16, 13, 98, 17, 18], q: [300, 301] });
    await sb.storage.from('partidas').upload(JUGADOR + '/p.sav.gz', await flujo(Uint8Array.from(atob(s), c => c.charCodeAt(0)), new CompressionStream('gzip')));
    await transaccion(d => {
      Object.assign(d.config[0], { rom_sha256: rom, rom_nombre: 'prueba.nds', perfil: 'hgss' });
      d.datos_rom.push({ sha256: rom, datos: { v: 2, gen: 4, pp: Array(600).fill(35), especies: [null, ...Array.from({ length: 493 }, especie)] } });
      d.partidas.push({ id: crypto.randomUUID(), orden: 1, jugador: JUGADOR, sesion: null, archivo: JUGADOR + '/p.sav.gz', sha256: 'x', tiempo: 600, medallas: 0, avisos: [], momento });
      ['1234abcd', '00002222', '00003333'].forEach((k, i) => d.capturas.push({ id: i + 1, jugador: JUGADOR, clave: k + '-d4313039', especie: [155, 19, 25][i], especie_nombre: ['Cyndaquil', 'Rattata', 'Pikachu'][i], especie_actual: ['Cyndaquil', 'Rattata', 'Pikachu'][i], nivel: 5, nivel_actual: 5, naturaleza: 'Firme', habilidad: 'x', lugar: 7, ruta: 'Ruta 29', origen: 'otro', variocolor: false, momento }));
      if (sesion) d.sesiones.push({ id: crypto.randomUUID(), jugador: JUGADOR, inicio: momento, latido: momento, fin: null, motivo: null });
      d.sec = 500;
    });
  }, { s: Buffer.from(partida('hgss', DATOS)).toString('base64'), rom: ROM, sesion });
}
const estado = page => page.evaluate(async () => {
  const { transaccion } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { abrirPartida } = await import('/js/nucleo/premios.js');
  const d = await transaccion(x => structuredClone(x)), l = d.partidas.sort((a, b) => b.orden - a.orden), { data } = await sb.storage.from('partidas').download(l[0].archivo);
  const f = abrirPartida(await flujo(new Uint8Array(await data.arrayBuffer()), new DecompressionStream('gzip')), 'hgss').foto(d.datos_rom[0].datos);
  return { ...f, partidas: l.map(p => p.avisos), capturas: d.capturas, sesiones: d.sesiones, muertes: d.muertes, eventos: d.eventos };
});
async function ficha(page) { await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Jugadores' }).click(); await page.getByRole('button', { name: 'Ver ficha' }).click(); await expect(panel(page, 'Cambiar su partida')).toBeVisible(); }

test('el editor cambia, añade y quita Pokémon, objetos y dinero, y el jugador lo ve al entrar', async ({ page }) => {
  await preparar(page); await ficha(page); await foto(page, 'ficha');
  await page.getByRole('button', { name: 'Abrir el editor' }).click();
  const poke = page.locator('.casillas'); await expect(poke.getByRole('button')).toHaveText([/Cyndaquil/, /Rattata/]); await expect(page.getByRole('button', { name: 'Guardar en su partida' })).toBeDisabled();
  await poke.getByRole('button', { name: /Cyndaquil/ }).click(); await foto(page, 'editar'); expect(await graves(page)).toEqual([]);
  const f = page.locator('.ficha-pk'); await f.getByLabel('Ataque 1').fill('Inventado'); await f.getByRole('button', { name: 'Aplicar' }).click(); await expect(f).toContainText('«Inventado» no es un ataque de este juego');
  await f.getByLabel('Ataque 1').fill('Placaje'); await f.getByLabel('Ataque 2').fill('Surf'); await f.getByLabel('Nivel').fill('30'); await f.getByLabel('Mote').fill('Fuego'); await f.getByLabel('Objeto que lleva').fill('Poción'); await f.getByLabel('Naturaleza').selectOption({ label: 'Alegre' });
  await f.getByLabel('EV de Ataque').fill('252'); await f.getByLabel('Variocolor').check(); await f.getByLabel(/Curarlo/).check(); await f.getByRole('button', { name: 'Aplicar' }).click();
  await expect(poke).toContainText('Fuego');
  await poke.getByRole('button', { name: /Rattata/ }).click(); await f.getByRole('button', { name: 'Quitar de la partida' }).click(); await expect(poke.getByRole('button')).toHaveCount(1);
  await page.getByRole('button', { name: 'Añadir un Pokémon' }).click(); await f.getByLabel('Pokémon', { exact: true }).fill('Eevee'); await f.getByLabel('Nivel').fill('12'); await f.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(page.getByLabel('Dónde')).toHaveValue('1'); await expect(poke.getByRole('button')).toHaveText([/Pikachu/, /Eevee/]);
  const m = panel(page, 'Mochila y dinero'); await m.getByLabel('Dinero').fill('9999'); await m.getByLabel('Objeto para añadir').fill('Bici'); await m.getByRole('button', { name: 'Añadir a la mochila' }).click(); await expect(m).toContainText('Objetos clave (1)');
  // Dentro de cada bolsillo, solo lo que va en él. El que ya tiene algo sale abierto
  const balls = m.locator('details', { has: page.locator('summary', { hasText: 'Poké Balls' }) }), otra = balls.getByLabel('Nuevo en Poké Balls'); await expect(otra).toBeHidden(); await balls.locator('summary').click();
  await expect(page.locator('body')).not.toContainText('[object'); expect(await otra.evaluate(i => [...i.list.options].map(o => o.value))).toEqual(expect.arrayContaining(['Poké Ball', 'Ultra Ball'])); expect(await otra.evaluate(i => [...i.list.options].some(o => o.value === 'Bici'))).toBe(false);
  await otra.fill('Bici'); await balls.getByRole('button', { name: 'Añadir a Poké Balls' }).click(); await expect(balls).toContainText('«Bici» no es un objeto de «Poké Balls»');
  for (const [n, c] of [['Poké Ball', '5'], ['Poké Ball', '2'], ['Ultra Ball', '1']]) { await otra.fill(n); await balls.getByLabel('Cuántos en Poké Balls').fill(c); await balls.getByRole('button', { name: 'Añadir a Poké Balls' }).click(); await expect(otra).toHaveValue(''); await expect(otra).toBeFocused(); }
  await balls.getByRole('button', { name: 'Quitar Ultra Ball' }).click(); await expect(balls).toContainText('Poké Balls (1)'); await expect(balls.getByLabel('Cantidad de Poké Ball')).toHaveValue('7');
  await m.getByLabel('Cantidad de Poción').fill('20'); await m.getByLabel('Cantidad de Poción').blur();
  const c = panel(page, 'Cambios sin guardar'); await expect(c.getByRole('listitem')).toHaveCount(7); await c.getByLabel(/Motivo/).fill('Se le corrompió la caja');
  await foto(page, 'cambios'); expect(await graves(page)).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect((await estado(page)).partidas).toHaveLength(1);   // hasta aquí no se ha guardado nada
  await c.getByRole('button', { name: 'Guardar en su partida' }).click(); await expect(page.getByText('Partida de Nacho cambiada.')).toBeVisible();

  const e = await estado(page), q = e.lista[0];
  expect([q.especie, q.nivel, q.mote, q.variocolor, q.objeto, q.ataques, q.naturaleza, q.evs[1], q.ps === q.psMax]).toEqual([155, 30, 'Fuego', true, 17, [33, 57, 0, 0], 13, 252, true]);
  expect(e.lista.map(x => x.especie)).toEqual([155, 25, 133]); expect([e.dinero, e.bolsa.find(o => o.n === 17).c, e.bolsa.some(o => o.bolsillo === 7), e.bolsa.filter(o => o.bolsillo === 2)]).toEqual([9999, 20, true, [{ n: 4, c: 7, bolsillo: 2 }]]);
  expect(e.partidas).toEqual([['editada'], []]); expect(e.muertes).toEqual([]);
  // Es el mismo Pokémon aunque cambie de clave; el quitado sale de las capturas y el nuevo se sabe de dónde viene
  expect(e.capturas.map(x => [x.id < 4 ? x.id : 'nueva', x.especie, x.origen, x.variocolor]).sort()).toEqual([[1, 155, 'otro', true], [3, 25, 'otro', false], ['nueva', 133, 'administrador', false]]); expect(e.capturas.find(x => x.id === 1).clave).toBe(q.clave);
  await page.getByRole('tab', { name: 'Registro' }).click(); await expect(page.getByText('Partida cambiada por un administrador').first()).toBeVisible(); await expect(page.getByText(/Motivo: Se le corrompió la caja/)).toBeVisible(); await foto(page, 'registro');

  await page.goto('/jugar.html'); await elegirRom(page); await esperarJuego(page);
  const aviso = page.locator('.ventanita', { hasText: 'Un administrador ha cambiado tu partida' }); await expect(aviso).toContainText('Motivo: Se le corrompió la caja'); await expect(aviso).toContainText('Y 2 cambios más'); await foto(page, 'jugador');
});

test('con el jugador dentro pregunta: esperar no toca nada y cerrar lo saca', async ({ page }) => {
  await preparar(page, { sesion: true }); await ficha(page); let acepta = false; const dicho = []; page.on('dialog', d => { dicho.push(d.message()); return acepta ? d.accept() : d.dismiss(); });
  await page.getByRole('button', { name: 'Abrir el editor' }).click(); await page.getByLabel('Dinero').fill('1'); await page.getByLabel('Dinero').blur();
  await page.getByRole('button', { name: 'Volver a la ficha' }).click(); expect(dicho.pop()).toContain('Hay cambios sin guardar'); await page.getByRole('tab', { name: 'Tickets' }).click(); expect(dicho.pop()).toContain('Hay cambios sin guardar');
  await page.getByRole('button', { name: 'Guardar en su partida' }).click(); await expect(page.getByText(/Sin guardar: Nacho sigue jugando/)).toBeVisible(); expect(dicho.pop()).toContain('Nacho está jugando');
  let e = await estado(page); expect([e.dinero, e.partidas.length, e.sesiones[0].fin]).toEqual([3000, 1, null]);
  acepta = true; await page.getByRole('button', { name: 'Guardar en su partida' }).click(); await expect(page.getByText('Partida de Nacho cambiada.')).toBeVisible();
  e = await estado(page); expect([e.dinero, e.partidas.length, e.sesiones[0].motivo]).toEqual([1, 2, 'edicion']);
});

test('subir un .sav cambiado fuera: se comprueba, y la anterior se puede restaurar', async ({ page }) => {
  await preparar(page); await ficha(page); page.on('dialog', d => d.accept());
  const p = panel(page, 'Cambiar su partida'), subir = async sav => { await p.getByLabel('Archivo .sav').setInputFiles({ name: 'main.sav', mimeType: 'application/octet-stream', buffer: Buffer.from(sav) }); await p.getByRole('button', { name: 'Subir partida' }).click(); };
  await subir(new Uint8Array(100)); await expect(p).toContainText('no es una partida de Nintendo DS'); await subir(new Uint8Array(0x80000)); await expect(p).toContainText('No se puede leer');
  await subir(partida('hgss', { ...DATOS, tid: 1 })); await expect(p).toContainText('Esa partida es de otro entrenador');
  const roto = pokemon({ pid: 0x4444, especie: 25 }); roto[20] ^= 1; await subir(partida('hgss', { ...DATOS, cajas: [roto] })); await expect(p).toContainText('Hay un Pokémon dañado en la caja 1, hueco 1');
  expect((await estado(page)).partidas).toHaveLength(1);
  // El Pikachu cambia de número interno: por el sitio y el origen se sabe que es el mismo
  await subir(partida('hgss', { ...DATOS, dinero: 42, medallas: 1, cajas: [pokemon({ pid: 0x7777, especie: 25, lugar: 9, exp: 125 })] })); await expect(page.getByText('Partida de Nacho cambiada.')).toBeVisible();
  let e = await estado(page); expect([e.dinero, e.capturas.length, e.capturas.find(c => c.id === 3).clave]).toEqual([42, 3, '00007777-d4313039']);
  expect(e.eventos.find(x => x.tipo === 'partida_editada').datos.cambios).toEqual(expect.arrayContaining(['Dinero: 3000 → 42', 'Medallas: 0 → 1', 'Partida cambiada con un archivo']));
  await page.getByRole('button', { name: 'Restaurar' }).last().click(); await expect.poll(async () => (await estado(page)).dinero).toBe(3000);
});
