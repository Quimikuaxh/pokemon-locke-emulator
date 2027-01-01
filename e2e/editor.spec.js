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
async function preparar(page, { sesion = false, perfil = 'hgss', datos = DATOS } = {}) {
  await page.goto('/jugar.html'); await expect(page.getByRole('button', { name: /Elegir/ })).toBeVisible();
  await page.evaluate(async ({ s, rom, sesion, perfil }) => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { especiesDe } = await import('/js/nucleo/adaptar.js'), momento = new Date().toISOString();
    const especie = () => ({ c: 3, s: 127, a: 70, h: [51, 77], b: [55, 55, 50, 55, 45, 65], n: [1, 33, 1, 28, 9, 16, 13, 98, 17, 18], q: [300, 301] });
    await sb.storage.from('partidas').upload(JUGADOR + '/p.sav.gz', await flujo(Uint8Array.from(atob(s), c => c.charCodeAt(0)), new CompressionStream('gzip')));
    await transaccion(d => {
      Object.assign(d.config[0], { rom_sha256: rom, rom_nombre: 'prueba.nds', perfil }); const especies = [null]; for (const n of especiesDe(perfil)) especies[n] = especie();
      if (perfil === 'bb2') especies[1085].h = [307, 51, 310];
      d.datos_rom.push({ sha256: rom, datos: { v: 2, gen: perfil === 'bb2' ? 5 : 4, pp: Array(perfil === 'bb2' ? 920 : 600).fill(35), especies } });
      d.partidas.push({ id: crypto.randomUUID(), orden: 1, jugador: JUGADOR, sesion: null, archivo: JUGADOR + '/p.sav.gz', sha256: 'x', tiempo: 600, medallas: 0, avisos: [], momento });
      ['1234abcd', '00002222', '00003333'].forEach((k, i) => d.capturas.push({ id: i + 1, jugador: JUGADOR, clave: k + '-d4313039', especie: [155, 19, 25][i], especie_nombre: ['Cyndaquil', 'Rattata', 'Pikachu'][i], especie_actual: ['Cyndaquil', 'Rattata', 'Pikachu'][i], nivel: 5, nivel_actual: 5, naturaleza: 'Firme', habilidad: 'x', lugar: 7, ruta: 'Ruta 29', origen: 'otro', variocolor: false, momento }));
      if (sesion) d.sesiones.push({ id: crypto.randomUUID(), jugador: JUGADOR, inicio: momento, latido: momento, fin: null, motivo: null });
      d.sec = 500;
    });
  }, { s: Buffer.from(partida(perfil, datos)).toString('base64'), rom: ROM, sesion, perfil });
}
const estado = page => page.evaluate(async () => {
  const { transaccion } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { abrirPartida } = await import('/js/nucleo/premios.js');
  const d = await transaccion(x => structuredClone(x)), l = d.partidas.sort((a, b) => b.orden - a.orden), { data } = await sb.storage.from('partidas').download(l[0].archivo);
  const f = abrirPartida(await flujo(new Uint8Array(await data.arrayBuffer()), new DecompressionStream('gzip')), d.config[0].perfil).foto(d.datos_rom[0].datos);
  return { ...f, partidas: l.map(p => p.avisos), capturas: d.capturas, sesiones: d.sesiones, muertes: d.muertes, eventos: d.eventos };
});
async function ficha(page) { await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Jugadores' }).click(); await page.getByRole('button', { name: 'Ver ficha' }).click(); await expect(panel(page, 'Cambiar su partida')).toBeVisible(); }

test('el editor cambia, añade y quita Pokémon, objetos y dinero, y el jugador lo ve al entrar', async ({ page }) => {
  await preparar(page); await ficha(page); await foto(page, 'ficha');
  await page.getByRole('button', { name: 'Abrir el editor' }).click();
  const equipo = page.getByRole('group', { name: 'Equipo' }), caja = page.getByRole('group', { name: 'Caja', exact: true }), f = page.locator('.ficha-pk'), barra = page.locator('.barra-guardar'), revisar = barra.getByRole('button', { name: 'Revisar y guardar' });
  const elige = async (campo, texto) => { await campo.fill(texto); await campo.press('Enter'); await expect(campo).toHaveValue(texto); }, cambia = async (campo, v) => { await campo.fill(v); await campo.blur(); };
  // Se abre ya con el primero del equipo
  await expect(equipo.getByRole('button')).toHaveCount(2); await expect(f.getByRole('heading', { name: 'Cyndaquil' })).toBeVisible(); await expect(revisar).toBeDisabled(); await expect(barra).toContainText('Sin cambios'); await expect(page.locator('body')).not.toContainText('[object');
  await foto(page, 'editar'); expect(await graves(page)).toEqual([]);
  const a1 = f.getByLabel('Ataque 1'); await cambia(a1, 'Inventado'); await expect(barra).toContainText('«Inventado» no es un ataque de este juego'); await expect(a1).toHaveValue('Placaje'); await expect(barra).toContainText('Sin cambios');
  // Sin tildes y con las flechas
  await f.getByLabel('Ataque 2').fill('pocion'); await expect(f.locator('.busca li:visible')).toHaveCount(0); await f.getByLabel('Ataque 2').fill(''); await elige(f.getByLabel('Ataque 2'), 'Surf'); await expect(barra).toContainText('1 cambio sin guardar');
  await cambia(f.getByLabel('Nivel'), '101'); await expect(barra).toContainText('entre 1 y 100'); await expect(f.getByLabel('Nivel')).toHaveValue('5'); await cambia(f.getByLabel('Nivel'), '30'); await cambia(f.getByLabel('Mote'), 'Fuego');
  const lleva = f.getByLabel('Objeto que lleva'); await lleva.fill('pocion'); await foto(page, 'buscador'); await f.getByRole('option', { name: 'Poción', exact: false }).first().click(); await expect(lleva).toHaveValue('Poción');
  await f.getByLabel('Naturaleza').selectOption({ label: 'Alegre (+Velocidad −At. esp.)' }); await cambia(f.getByLabel('EV de Ataque'), '252'); await expect(f).toContainText('EV: 252 de 510'); await f.getByRole('button', { name: 'Variocolor' }).click(); await expect(f.getByRole('button', { name: 'Variocolor' })).toHaveAttribute('aria-pressed', 'true');
  await f.getByRole('button', { name: /^Curar/ }).click(); await expect(f.getByRole('button', { name: /^Curar/ })).toBeHidden(); await expect(equipo.getByRole('button', { name: 'Fuego, Cyndaquil, nivel 30, variocolor' })).toHaveAttribute('aria-pressed', 'true');
  // Quitar, deshacer y volver a quitar
  await equipo.getByRole('button', { name: /Rattata/ }).click(); await f.getByRole('button', { name: 'Quitar de la partida' }).click(); await expect(equipo.getByRole('button')).toHaveCount(1); await expect(barra).toContainText('2 cambios');
  await barra.getByRole('button', { name: 'Deshacer' }).click(); await expect(equipo.getByRole('button')).toHaveCount(2); await expect(f.getByRole('heading', { name: 'Rattata' })).toBeVisible(); await expect(barra).toContainText('1 cambio sin guardar'); await f.getByRole('button', { name: 'Quitar de la partida' }).click();
  // En el hueco que se pulsa
  await expect(caja.getByRole('button', { name: /Pikachu/ })).toBeVisible(); await caja.getByRole('button', { name: 'Añadir un Pokémon en el hueco 8' }).click(); await f.getByLabel('Pokémon', { exact: true }).fill('eev'); await f.getByLabel('Pokémon', { exact: true }).press('Enter'); await f.getByLabel('Nivel').fill('12'); await foto(page, 'nuevo'); await f.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(f.getByRole('heading', { name: 'Eevee' })).toBeVisible(); await expect(caja.getByRole('button', { name: 'Eevee, nivel 12' })).toHaveAttribute('aria-pressed', 'true'); await expect(f.getByLabel('IV de PS')).toHaveValue('31');
  await page.getByRole('button', { name: 'Caja siguiente' }).click(); await expect(page.getByLabel('Caja a la vista')).toHaveValue('2'); await expect(caja.getByRole('button', { name: /Pikachu/ })).toHaveCount(0);

  await page.getByRole('tab', { name: 'Mochila y dinero' }).click(); await expect(f).toBeHidden(); await cambia(page.getByLabel('Dinero'), '9999');
  const mas = page.getByLabel('Añadir un objeto'), cantidad = n => page.getByLabel('Cantidad de ' + n, { exact: true }), bolsillo = n => page.getByRole('group', { name: 'Bolsillos' }).getByRole('button', { name: n });
  await mas.fill('Bici'); await mas.press('Enter'); await expect(bolsillo('Objetos clave (1)')).toHaveAttribute('aria-pressed', 'true'); await expect(cantidad('Bici')).toBeFocused(); await expect(page.getByRole('button', { name: 'Uno más de Bici' })).toBeDisabled();
  await mas.fill('Ultra Ball'); await page.getByRole('option', { name: /Ultra Ball/ }).click(); await mas.fill('Poké Ball'); await mas.press('Enter'); await expect(cantidad('Poké Ball')).toBeFocused(); await cambia(cantidad('Poké Ball'), '5'); await page.getByRole('button', { name: 'Uno más de Poké Ball' }).click(); await page.getByRole('button', { name: 'Uno más de Poké Ball' }).click(); await expect(cantidad('Poké Ball')).toHaveValue('7');
  await cambia(cantidad('Poké Ball'), '1000'); await expect(barra).toContainText('entre 0 y 999'); await expect(cantidad('Poké Ball')).toHaveValue('7'); await page.getByRole('button', { name: 'Quitar Ultra Ball' }).click(); await expect(bolsillo('Poké Balls (1)')).toBeFocused();
  await mas.fill('Poción'); await mas.press('Enter'); await expect(cantidad('Poción')).toHaveValue('5'); await cambia(cantidad('Poción'), '20'); await foto(page, 'mochila'); expect(await graves(page)).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await revisar.click(); const c = page.getByRole('dialog', { name: 'Cambios sin guardar' }); await expect(c.getByRole('listitem')).toHaveCount(7); await c.getByLabel(/Motivo/).fill('Se le corrompió la caja');
  await foto(page, 'cambios'); expect(await graves(page)).toEqual([]);
  expect((await estado(page)).partidas).toHaveLength(1);   // hasta aquí no se ha guardado nada
  await c.getByRole('button', { name: 'Guardar en su partida' }).click(); await expect(page.getByText('Partida de Nacho cambiada.')).toBeVisible(); await expect(c).toHaveCount(0);

  const e = await estado(page), q = e.lista[0];
  expect([q.especie, q.nivel, q.mote, q.variocolor, q.objeto, q.ataques, q.naturaleza, q.evs[1], q.ps === q.psMax]).toEqual([155, 30, 'Fuego', true, 17, [33, 57, 0, 0], 13, 252, true]);
  expect(e.lista.map(x => [x.especie, x.caja, x.hueco])).toEqual([[155, 0, 1], [25, 1, 1], [133, 1, 8]]); expect([e.dinero, e.bolsa.find(o => o.n === 17).c, e.bolsa.some(o => o.bolsillo === 7), e.bolsa.filter(o => o.bolsillo === 2)]).toEqual([9999, 20, true, [{ n: 4, c: 7, bolsillo: 2 }]]);
  expect(e.partidas).toEqual([['editada'], []]); expect(e.muertes).toEqual([]);
  // Es el mismo Pokémon aunque cambie de clave; el quitado sale de las capturas y el nuevo se sabe de dónde viene
  expect(e.capturas.map(x => [x.id < 4 ? x.id : 'nueva', x.especie, x.origen, x.variocolor]).sort()).toEqual([[1, 155, 'otro', true], [3, 25, 'otro', false], ['nueva', 133, 'administrador', false]]); expect(e.capturas.find(x => x.id === 1).clave).toBe(q.clave);
  await page.getByRole('tab', { name: 'Registro' }).click(); await expect(page.getByText('Partida cambiada por un administrador').first()).toBeVisible(); await expect(page.getByText(/Motivo: Se le corrompió la caja/)).toBeVisible(); await foto(page, 'registro');

  await page.goto('/jugar.html'); await elegirRom(page); await esperarJuego(page);
  const aviso = page.locator('.ventanita', { hasText: 'Un administrador ha cambiado tu partida' }); await expect(aviso).toContainText('Motivo: Se le corrompió la caja'); await expect(aviso).toContainText('Y 2 cambios más'); await foto(page, 'jugador');
});

test('con el jugador dentro pregunta: esperar no toca nada y cerrar lo saca', async ({ page }) => {
  await preparar(page, { sesion: true }); await ficha(page); let acepta = false; const dicho = []; page.on('dialog', d => { dicho.push(d.message()); return acepta ? d.accept() : d.dismiss(); });
  await page.getByRole('button', { name: 'Abrir el editor' }).click(); await page.getByRole('tab', { name: 'Mochila y dinero' }).click(); await page.getByLabel('Dinero').fill('1'); await page.getByLabel('Dinero').blur();
  await page.getByRole('button', { name: 'Volver a la ficha' }).click(); expect(dicho.pop()).toContain('Hay cambios sin guardar'); await page.getByRole('tab', { name: 'Tickets' }).click(); expect(dicho.pop()).toContain('Hay cambios sin guardar');
  await page.getByRole('button', { name: 'Revisar y guardar' }).click(); await page.getByRole('button', { name: 'Guardar en su partida' }).click(); await expect(page.getByText(/Sin guardar: Nacho sigue jugando/)).toBeVisible(); expect(dicho.pop()).toContain('Nacho está jugando');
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

test('Boundless Black 2: el editor con sus Pokémon, ataques, objetos y MT nuevos', async ({ page }) => {
  const de = o => pokemon({ lugar: 30, exp: 125, gen: 5, ...o }); await preparar(page, { perfil: 'bb2', datos: { equipo: [de({ pid: 0x1234ABCD, especie: 1085, habilidad: 307 }), de({ pid: 0x2222, especie: 1 })], mts: [1024], mochila: { 639: 1 }, johto: 1, formas: 2 } }); await ficha(page);
  await expect(panel(page, 'Cambiar su partida')).toContainText('PKHeX no conoce'); await foto(page, 'bb2-ficha'); await page.getByRole('button', { name: 'Abrir el editor' }).click();
  const f = page.locator('.ficha-pk'), caja = page.getByRole('group', { name: 'Caja', exact: true }), elige = async (campo, t) => { await campo.fill(t); await campo.press('Enter'); await expect(campo).toHaveValue(t); };
  await expect(f.getByRole('heading', { name: 'Pecharunt' })).toBeVisible(); await expect(f).toContainText('Títere Tóxico'); await elige(f.getByLabel('Ataque 2'), 'Cadena Virul.'); await elige(f.getByLabel('Objeto que lleva'), 'Galette Luminalia'); await foto(page, 'bb2-editar');
  await page.getByLabel('Caja a la vista').selectOption('40'); await caja.getByRole('button', { name: 'Añadir un Pokémon en el hueco 30' }).click(); await f.getByLabel('Pokémon', { exact: true }).fill('Froakie'); await f.getByLabel('Pokémon', { exact: true }).press('Enter'); await f.getByLabel('Nivel').fill('9'); await f.getByRole('button', { name: 'Añadir', exact: true }).click(); await expect(caja.getByRole('button', { name: 'Froakie, nivel 9' })).toBeVisible();
  await page.getByRole('tab', { name: 'Mochila y dinero' }).click(); const mas = page.getByLabel('Añadir un objeto'); await mas.fill('MT194'); await mas.press('Enter'); await expect(page.getByLabel('Cantidad de MT194', { exact: true })).toHaveValue('1'); await page.getByRole('button', { name: 'Quitar MT96' }).click(); await foto(page, 'bb2-mochila'); expect(await graves(page)).toEqual([]);
  await page.getByRole('button', { name: 'Revisar y guardar' }).click(); await page.getByRole('button', { name: 'Guardar en su partida' }).click(); await expect(page.getByText('Partida de Nacho cambiada.')).toBeVisible();
  const e = await estado(page); expect(e.lista.map(x => [x.especie, x.caja, x.hueco, x.habilidad, x.objeto])).toEqual([[1085, 0, 1, 307, 1400], [1, 0, 2, 1, 0], [710, 40, 30, 51, 0]]); expect(e.lista[0].ataques).toEqual([33, 919, 0, 0]); expect(e.bolsa).toEqual([{ n: 639, c: 1, bolsillo: 0 }, { n: 1522, c: 1, bolsillo: 2 }]);
});
