// Cartas que piden elegir, que van al azar, que afectan a otro jugador o que aplica la administración.
import { test, expect } from './apoyo.js';
import { partida, pokemon } from '../pruebas/fabrica.js';
import { abrirPartida } from '../docs/js/nucleo/premios.js';

const OTRO = '00000000-0000-4000-8000-000000000009';
const lleno = abrirPartida(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7, habilidad: 77, ps: 0, psMax: 30 }), pokemon({ pid: 0x2234ABCC, especie: 16, lugar: 7, habilidad: 51, ps: 20, psMax: 20 })], tiempo: 600, dinero: 3000 }), 'hgss');
lleno.objeto(328, 1); lleno.objeto(4, 990); const save = Buffer.from(lleno.cerrar());
async function preparar(page, cartas, { muertos = [] } = {}) {
  await page.goto('/jugar.html'); await expect(page.getByRole('button', { name: /Elegir/ })).toBeVisible();
  await page.evaluate(async ({ s, cartas, OTRO, muertos }) => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { analizarPartida } = await import('/js/nucleo/partida.js'), momento = new Date().toISOString(), sav = Uint8Array.from(atob(s), c => c.charCodeAt(0)), a = analizarPartida(sav, 'hgss');
    const especie = () => ({ c: 3, s: 127, a: 70, h: [51, 77], b: [55, 55, 50, 55, 45, 65], n: [1, 33], q: [300, 301] });
    await sb.storage.from('partidas').upload(JUGADOR + '/p.sav.gz', await flujo(sav, new CompressionStream('gzip')));
    await transaccion(d => {
      Object.assign(d.config[0], { rom_sha256: 'a'.repeat(64), rom_nombre: 'prueba.nds', perfil: 'hgss' });
      d.datos_rom.push({ sha256: 'a'.repeat(64), datos: { v: 2, gen: 4, pp: Array(600).fill(35), especies: [null, ...Array.from({ length: 493 }, especie)] } });
      d.jugadores.push({ ...d.jugadores[0], id: OTRO, nick: 'Vera', correo: 'vera@prueba.local' });
      d.partidas.push({ id: crypto.randomUUID(), orden: 1, jugador: JUGADOR, sesion: null, archivo: JUGADOR + '/p.sav.gz', sha256: 'x', tiempo: 600, medallas: 0, avisos: [], momento });
      a.equipo.forEach((m, i) => d.capturas.push({ id: 1 + i, jugador: JUGADOR, clave: m.clave, especie: m.especie, especie_nombre: 'x', especie_actual: 'x', nivel: 5, nivel_actual: 5, naturaleza: 'x', habilidad: 'x', lugar: 7, ruta: 'Ruta 29', origen: 'otro', variocolor: false, momento }));
      for (const i of muertos) d.muertes.push({ id: 50 + i, jugador: JUGADOR, clave: a.equipo[i].clave, especie_nombre: 'Cyndaquil', nivel: 5, ruta: 'x', anulada: false, momento });
      cartas.forEach((carta, i) => d.cartas_jugador.push({ id: 100 + i, jugador: JUGADOR, cofre: null, carta: { texto: '', color: '#3f7fc4', rareza: 'comun', ...carta }, usada: null })); d.sec = 500;
    });
  }, { s: save.toString('base64'), cartas, OTRO, muertos });
  await page.reload();
}
const estado = page => page.evaluate(async () => {
  const { transaccion } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { analizarPartida } = await import('/js/nucleo/partida.js');
  const d = await transaccion(x => structuredClone(x)), u = d.partidas.sort((a, b) => b.orden - a.orden)[0], { data } = await sb.storage.from('partidas').download(u.archivo);
  return { ...d, a: analizarPartida(await flujo(new Uint8Array(await data.arrayBuffer()), new DecompressionStream('gzip')), 'hgss') };
});
/** Usa una carta eligiendo en cada campo, y espera lo que dice. */
async function usar(page, nombre, elegir, dice) {
  await page.getByRole('button', { name: 'Usar la carta ' + nombre, exact: true }).click(); const d = page.getByRole('dialog');
  for (const [campo, que] of Object.entries(elegir)) { const s = d.getByRole('combobox', { name: campo, exact: true }); await s.selectOption(typeof que === 'number' ? { index: que } : que); }
  await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(page.locator('.aviso.bien')).toHaveText(dice); await expect(d).toHaveCount(0);
}

test('objetos: una baya a elegir, una MT que falte y uno al azar', async ({ page }) => {
  await preparar(page, [{ nombre: 'Baya', efecto: { tipo: 'objetos', objetos: [{ l: 'bayas', c: 2 }], modo: 'elige' } }, { nombre: 'Una MT', efecto: { tipo: 'objetos', objetos: [{ l: 'mt', c: 1 }], modo: 'elige' } }, { nombre: 'Piedra', efecto: { tipo: 'objetos', objetos: [{ l: 'piedras', c: 1 }], modo: 'azar' } }, { nombre: 'Pocion', efecto: { tipo: 'objetos', objetos: [{ l: 'pocion', c: 1 }] } }]);
  await expect(page.locator('.enmano').first()).toContainText('Eliges una baya ×2.');
  await usar(page, 'Baya', { Objeto: 'Baya Zidra ×2' }, 'Recibes Baya Zidra ×2.');
  await page.getByRole('button', { name: 'Usar la carta Una MT' }).click(); await expect(page.getByRole('option', { name: 'MT02' })).toHaveCount(1); await expect(page.getByRole('option', { name: 'MT01' })).toHaveCount(0); await page.getByRole('button', { name: 'Ahora no' }).click();
  await usar(page, 'Una MT', { Objeto: 'MT13' }, 'Recibes MT13.'); await usar(page, 'Piedra', {}, /^Recibes Piedra /); await usar(page, 'Pocion', {}, 'Recibes Poción.');
  const { a } = await estado(page); expect(a.valida).toBe(true); expect([a.mochila[158], a.mochila[340], a.mochila[17]]).toEqual([2, 1, 1]);
});

test('naturaleza, habilidad y revivir', async ({ page }) => {
  await preparar(page, [{ nombre: 'Menta', efecto: { tipo: 'naturaleza' } }, { nombre: 'Capsula', efecto: { tipo: 'habilidad' } }, { nombre: 'Resucita', efecto: { tipo: 'revivir' } }, { nombre: 'Azarosa', efecto: { tipo: 'naturaleza', azar: true } }], { muertos: [0] });
  await usar(page, 'Menta', { 'Pokémon': 1, 'Naturaleza nueva': 'Modesta' }, 'Tu Pidgey ahora tiene naturaleza Modesta.');
  await usar(page, 'Capsula', { 'Pokémon': 1 }, /^Tu Pidgey cambia .+ por .+\.$/);
  await usar(page, 'Resucita', { 'Pokémon': 1 }, 'Cyndaquil vuelve a la vida.');
  await usar(page, 'Azarosa', { 'Pokémon': 2 }, /^Tu Pidgey ahora tiene naturaleza /);
  const e = await estado(page), [quil, pidgey] = e.a.equipo;
  expect(e.a.valida).toBe(true); expect([quil.ps, quil.psMax, pidgey.habilidad]).toEqual([30, 30, 77]); expect(e.muertes).toEqual([]); expect(e.jugadores[0].vidas).toBe(9);   // la vida sigue perdida
  expect(e.capturas.length).toBe(2); expect(e.capturas.map(c => c.clave)).toEqual([quil.clave, pidgey.clave]); expect(e.capturas[1].variocolor).toBe(false);
});

test('con otro jugador: dar una vida, regalar una carta y las dos partes', async ({ page }) => {
  const objetos = [{ n: 17, c: 1 }];
  await preparar(page, [{ nombre: 'Comparte', efecto: { tipo: 'dar_vida' } }, { nombre: 'Pack', efecto: { tipo: 'objetos', objetos, reparto: 'elige' } }, { nombre: 'Pack2', efecto: { tipo: 'objetos', objetos, reparto: 'elige' } }, { nombre: 'Ambos', efecto: { tipo: 'objetos', objetos, reparto: 'ambos' } }, { nombre: 'Duelo', texto: 'Desafía a alguien', efecto: { tipo: 'manual', jugador: true } }]);
  await usar(page, 'Comparte', { Jugador: 'Vera' }, 'Das una vida a Vera.'); await usar(page, 'Pack', { 'Para quién': 'Vera' }, 'Se la das a Vera.'); await usar(page, 'Pack2', { 'Para quién': 'Para mí' }, 'Recibes Poción.');
  await usar(page, 'Ambos', { Jugador: 'Vera' }, 'Recibes Poción. Vera recibe otra igual.'); await usar(page, 'Duelo', { Jugador: 'Vera' }, 'Con Vera. La administración se encarga: ya tiene el aviso.');
  const e = await estado(page); expect(e.jugadores.map(j => j.vidas)).toEqual([9, 11]); expect(e.a.mochila[17]).toBe(2);
  expect(e.cartas_jugador.filter(c => c.jugador === OTRO).map(c => [c.carta.nombre, c.carta.efecto.reparto, c.usada])).toEqual([['Pack', undefined, null], ['Ambos', undefined, null]]);
  await page.goto('/admin.html'); await expect(page.getByRole('button', { name: 'Notificaciones: 1 sin leer' })).toBeVisible(); await expect(page.getByText('La carta «Pack», de Nacho')).toBeVisible();
});

test('sorteo: sale una de las opciones, y si falla no se puede volver a tirar', async ({ page }) => {
  await preparar(page, [{ nombre: 'Suerte', efecto: { tipo: 'sorteo', efectos: [{ tipo: 'premios', que: 'cofres', n: 1, cartas: 2 }, { tipo: 'premios', que: 'cofres', n: 1, cartas: 2 }] } }, { nombre: 'Falla', efecto: { tipo: 'sorteo', efectos: [{ tipo: 'objetos', objetos: [{ n: 4, c: 99 }] }, { tipo: 'objetos', objetos: [{ n: 4, c: 99 }] }] } }, { nombre: 'Pierde', efecto: { tipo: 'vida', cantidad: -1 } }]);
  await usar(page, 'Suerte', {}, 'Recibes 1 cofre.'); await usar(page, 'Pierde', {}, 'Pierdes una vida.');
  await page.getByRole('button', { name: 'Usar la carta Falla' }).click(); const d = page.getByRole('dialog'); await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(d.getByText('No caben más en la mochila.')).toBeVisible();
  const e = await estado(page); expect(e.cofres.map(c => c.cartas)).toEqual([2]); expect(e.jugadores[0].vidas).toBe(9);
  expect(e.cartas_jugador.find(c => c.carta.nombre === 'Falla')).toMatchObject({ usada: null, carta: { efecto: { tipo: 'objetos' } } });
});

test('la administración crea una carta con una lista y otra con un sorteo', async ({ page }) => {
  await preparar(page, []); await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click();
  const nueva = page.locator('.panel', { has: page.getByRole('heading', { name: 'Nueva carta' }) });
  await nueva.getByLabel('Nombre', { exact: true }).fill('Baya a elección'); await nueva.getByLabel('Objeto', { exact: true }).fill('Lista: Bayas'); await nueva.getByLabel('Cuáles se lleva').selectOption('elige');
  await expect(nueva.locator('.muestra')).toContainText('Eliges una baya.'); await nueva.getByRole('button', { name: 'Crear carta' }).click(); await expect(page.getByText('Carta creada.')).toBeVisible();
  await nueva.getByLabel('Nombre', { exact: true }).fill('Vida o muerte'); await nueva.getByRole('combobox', { name: 'Qué da', exact: true }).selectOption('sorteo'); await nueva.getByRole('combobox', { name: 'Qué da este' }).nth(1).selectOption('vida'); await nueva.getByRole('spinbutton', { name: 'Vidas' }).nth(1).fill('-1');
  await expect(nueva.locator('.muestra')).toContainText('1) Recuperas una vida. 2) Pierdes una vida.'); await nueva.getByRole('button', { name: 'Crear carta' }).click(); await expect(page.locator('.enmano')).toHaveCount(2);
  const e = await estado(page); expect(e.cartas.map(c => c.efecto)).toEqual([{ tipo: 'objetos', objetos: [{ l: 'bayas', c: 1 }], modo: 'elige' }, { tipo: 'sorteo', efectos: [{ tipo: 'vida', cantidad: 1 }, { tipo: 'vida', cantidad: -1 }] }]);
  await page.getByRole('button', { name: 'Cambiar Baya a elección' }).click(); await expect(page.getByLabel('Objeto', { exact: true }).first()).toHaveValue('Lista: Bayas');
});

test('repetir una captura fallida: solo se ofrecen las fallidas, y vale para esa especie en esa ruta', async ({ page }) => {
  await preparar(page, [{ nombre: 'Segunda', efecto: { tipo: 'ruta', mismo: true } }, { nombre: 'Otra', efecto: { tipo: 'ruta', mismo: true } }, { nombre: 'Descarte', efecto: { tipo: 'ruta' } }]);
  const evento = (tipo, datos) => page.evaluate(async ([tipo, datos]) => { const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'); await transaccion(d => { d.eventos.push({ id: ++d.sec, uid: crypto.randomUUID(), jugador: JUGADOR, sesion: null, tipo, datos, momento: new Date().toISOString() }); }); }, [tipo, datos]);
  const rutas = () => page.evaluate(async () => { const { llamar } = await import('/js/api.js'), { crearPar } = await import('/js/nucleo/cifrado.js'), r = await llamar('iniciar', { rom: 'a'.repeat(64), publica: (await crearPar()).publica }); await llamar('cerrar', { sesion: r.sesion, eventos: [] }); return [r.rutas.sort(), r.segundas]; });
  await evento('salvaje', { ruta: 'Ruta 29', primero: true, clave: '00000001-00000001', especie: 16 }); await evento('salvaje', { ruta: 'Ruta 30', primero: true, clave: '00000002-00000001', especie: 19 }); await evento('captura', { ruta: 'Ruta 30', clave: '00000002-00000001', especie: 19 });
  await page.getByRole('button', { name: 'Usar la carta Segunda' }).click(); await expect(page.getByRole('dialog').getByRole('option')).toHaveText(['Elige', 'Pidgey, en Ruta 29']); await page.getByRole('button', { name: 'Ahora no' }).click();
  await usar(page, 'Segunda', { 'Captura fallida': 1 }, 'Puedes volver a capturar a Pidgey en Ruta 29. Solo a Pidgey: los demás que salgan allí no cuentan.');
  expect(await rutas()).toEqual([['Ruta 29', 'Ruta 30'], [{ ruta: 'Ruta 29', especie: 16 }]]);
  await page.getByRole('button', { name: 'Usar la carta Otra' }).click(); await expect(page.getByText('No tienes ninguna captura de ruta fallida.')).toBeVisible(); await page.getByRole('button', { name: 'Ahora no' }).click();   // ya está pedida
  await evento('salvaje', { ruta: 'Ruta 29', primero: true, segunda: true, clave: '00000003-00000001', especie: 16 }); expect(await rutas()).toEqual([['Ruta 29', 'Ruta 30'], []]);   // al salir, se gasta
  await usar(page, 'Descarte', { Ruta: 'Ruta 30' }, 'Puedes volver a capturar en Ruta 30.'); expect(await rutas()).toEqual([['Ruta 29'], []]);
});
