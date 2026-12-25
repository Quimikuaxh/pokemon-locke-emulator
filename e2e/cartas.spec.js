// Cofres y cartas: el administrador las crea y da cofres; el jugador los abre, usa las cartas y el premio queda en su partida.
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './apoyo.js';
import { partida, pokemon } from '../pruebas/fabrica.js';

const save = Buffer.from(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], tiempo: 600, mochila: { 17: 5 }, dinero: 3000 }));
const panel = (page, n) => page.locator('.panel', { has: page.getByRole('heading', { name: n }) });
/** Deja el locke con una ROM ya leída (datos inventados), un jugador con partida y, si se pide, cartas en la mano. */
async function preparar(page, { cartas = [], cofres = 0, ruleta = [], jugador = {} } = {}) {
  await page.goto('/jugar.html'); await expect(page.getByRole('button', { name: /Elegir/ })).toBeVisible();
  await page.evaluate(async ({ s, cartas, cofres, ruleta, jugador }) => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), momento = new Date().toISOString();
    const especie = () => ({ c: 3, s: 127, a: 70, h: [51, 77], b: [55, 55, 50, 55, 45, 65], n: [1, 33, 1, 28, 9, 16, 13, 98, 17, 18], q: [300, 301] });
    await sb.storage.from('partidas').upload(JUGADOR + '/p.sav.gz', await flujo(Uint8Array.from(atob(s), c => c.charCodeAt(0)), new CompressionStream('gzip')));
    await transaccion(d => {
      Object.assign(d.config[0], { rom_sha256: 'a'.repeat(64), rom_nombre: 'prueba.nds', perfil: 'hgss' });
      d.datos_rom.push({ sha256: 'a'.repeat(64), datos: { v: 2, gen: 4, pp: Array(600).fill(35), especies: [null, ...Array.from({ length: 493 }, especie)] } });
      d.partidas.push({ id: crypto.randomUUID(), orden: 1, jugador: JUGADOR, sesion: null, archivo: JUGADOR + '/p.sav.gz', sha256: 'x', tiempo: 600, medallas: 0, avisos: [], momento });
      d.capturas.push({ id: 1, jugador: JUGADOR, clave: '1234abcd-d4313039', especie: 155, especie_nombre: 'Cyndaquil', especie_actual: 'Cyndaquil', nivel: 5, nivel_actual: 5, naturaleza: 'Firme', habilidad: 'x', lugar: 7, ruta: 'Ruta 29', origen: 'otro', variocolor: false, momento });
      cartas.forEach((carta, i) => d.cartas_jugador.push({ id: 100 + i, jugador: JUGADOR, cofre: 1, carta: { texto: '', color: '#3f7fc4', rareza: 'comun', ...carta }, usada: null }));
      for (let i = 0; i < cofres; i++) d.cofres.push({ id: 200 + i, jugador: JUGADOR, dado: momento, abierto: null });
      ruleta.forEach((p, i) => d.ruleta.push({ id: 300 + i, color: '#3f7fc4', peso: 10, activa: true, ...p })); Object.assign(d.jugadores[0], jugador);
      d.sec = 500;
    });
  }, { s: save.toString('base64'), cartas, cofres, ruleta, jugador });
}
/** La partida que tendría el jugador al entrar, ya leída, y el registro. */
const estado = page => page.evaluate(async () => {
  const { transaccion } = await import('/js/prueba/falso.js'), { sb } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { analizarPartida } = await import('/js/nucleo/partida.js');
  const d = await transaccion(x => structuredClone(x)), u = d.partidas.sort((a, b) => b.orden - a.orden)[0], { data } = await sb.storage.from('partidas').download(u.archivo);
  const a = analizarPartida(await flujo(new Uint8Array(await data.arrayBuffer()), new DecompressionStream('gzip')), 'hgss');
  return { valida: a.valida, mochila: a.mochila, dinero: a.dinero, equipo: a.equipo, cajas: a.cajas, partidas: d.partidas.length, capturas: d.capturas, eventos: d.eventos, vidas: d.jugadores[0].vidas, jugador: d.jugadores[0], manos: d.cartas_jugador };
});
const usar = async (page, nombre) => { await page.getByRole('button', { name: 'Usar la carta ' + nombre }).click(); return page.getByRole('dialog'); };

test('el administrador crea una carta, da un cofre y el jugador se la queda y la usa', async ({ page }) => {
  await preparar(page);
  await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click();
  const nueva = panel(page, 'Nueva carta');
  await nueva.getByLabel('Nombre', { exact: true }).fill('Merienda'); await nueva.getByLabel('Rareza').selectOption('rara');
  await nueva.getByLabel('Objeto', { exact: true }).fill('Objeto inventado'); await nueva.getByRole('button', { name: 'Crear carta' }).click();
  await expect(page.getByText('no es un objeto que se pueda dar')).toBeVisible();
  await nueva.getByLabel('Objeto', { exact: true }).fill('Poción'); await nueva.getByLabel('Cantidad').fill('3'); await nueva.getByRole('spinbutton', { name: 'Dinero' }).fill('500');
  await expect(nueva.locator('.muestra')).toContainText('Recibes Poción ×3, 500 ₽.');
  await nueva.getByRole('button', { name: 'Crear carta' }).click(); await expect(page.getByText('Carta creada.')).toBeVisible();
  await expect(panel(page, '1 carta')).toContainText('Merienda');
  await page.setViewportSize({ width: 360, height: 740 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.setViewportSize({ width: 1280, height: 720 });
  const dar = panel(page, 'Dar premios'); await dar.getByLabel('Nacho').check(); await dar.getByRole('button', { name: 'Dar', exact: true }).click();
  await expect(page.getByText('1 cofre para 1 jugador.')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);

  await page.goto('/jugar.html'); await page.getByRole('button', { name: /Abrir un cofre/ }).click();
  // Con una sola carta en el mazo, salen las tres iguales
  await expect(page.getByRole('dialog')).toContainText('Has conseguido 3 cartas'); await page.getByRole('button', { name: 'Guardarlas' }).click();
  await expect(page.locator('.enmano')).toHaveCount(3); await expect(page.getByRole('button', { name: /Abrir un cofre/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Usar la carta Merienda' }).first().click(); await page.getByRole('dialog').getByRole('button', { name: 'Usar la carta' }).click();
  await expect(page.getByText('Recibes Poción ×3, 500 ₽.', { exact: true }).first()).toBeVisible(); await expect(page.locator('.enmano')).toHaveCount(2);
  const e = await estado(page);
  expect([e.valida, e.mochila[17], e.dinero, e.partidas]).toEqual([true, 8, 3500, 2]);
  expect(e.eventos.map(x => x.tipo)).toEqual(['cofres_dados', 'cofre_abierto', 'carta_usada']);

  await page.goto('/admin.html'); await expect(page.getByText('Merienda. Recibes Poción ×3, 500 ₽.')).toBeVisible();
  await page.getByRole('tab', { name: 'Jugadores' }).click(); await page.getByRole('button', { name: 'Ver ficha' }).click();
  await expect(panel(page, 'Premios')).toContainText('Cartas sin usar: Merienda, Merienda.');
});

test('un Pokémon, uno que pasa a variocolor y una vida; varias seguidas no echan las copias del jugador', async ({ page }) => {
  await preparar(page, { cartas: [{ nombre: 'Regalo', efecto: { tipo: 'pokemon', especie: 133, nivel: 20, variocolor: true } }, { nombre: 'Brillo', efecto: { tipo: 'variocolor' } }, { nombre: 'Otra vida', efecto: { tipo: 'vida', cantidad: 1 } }] });
  await page.reload();
  let d = await usar(page, 'Regalo'); await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(page.getByText('Eevee te espera en la caja 1 del PC.')).toBeVisible();
  d = await usar(page, 'Brillo'); await expect(d.getByRole('option')).toHaveText(['Elige', /^Cyndaquil Nv\. 5, de /]); await d.getByLabel('Pokémon').selectOption({ index: 1 });
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(page.getByText('Tu Cyndaquil ahora es variocolor.')).toBeVisible();
  d = await usar(page, 'Otra vida'); await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(page.locator('.aviso.bien')).toHaveText('Recuperas una vida.'); await expect(d).toHaveCount(0);
  const e = await estado(page), eevee = e.cajas[0], quil = e.equipo[0];
  expect([eevee.especie, eevee.exp, eevee.nivelCaptura, eevee.movs, eevee.habilidad, eevee.variocolor]).toEqual([133, 0, 1, [33, 28, 16, 98], 51, true]);
  expect([quil.especie, quil.variocolor, e.vidas, e.partidas]).toEqual([155, true, 11, 2]);
  // Sigue siendo el mismo para el locke, y el regalo se apunta como premio
  expect(e.capturas.map(c => [c.clave, c.origen, c.variocolor])).toEqual([[quil.clave, 'otro', true], [eevee.clave, 'premio', true]]);
  expect(e.eventos.map(x => x.tipo)).toEqual(['carta_usada', 'carta_usada', 'carta_usada']);
});

test('la probabilidad de cada rareza se cambia en el panel, y con 0 no sale', async ({ page }) => {
  await preparar(page, { cofres: 1 });
  await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { ['comun', 'rara', 'legendaria'].forEach((rareza, i) => d.cartas.push({ id: i + 1, nombre: 'Carta ' + rareza, texto: '', color: '#4b9a5b', rareza, activa: true, efecto: { tipo: 'vida', cantidad: 1 } })); }); });
  await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click();
  const f = panel(page, 'Qué sale de un cofre'), mazo = panel(page, '3 cartas');
  await expect(mazo).toContainText('Probabilidad: 67 %');   // 60 de 90: no hay épicas
  await f.getByLabel('Normal').fill('0'); await expect(f.getByText('Suman 40 %, y tienen que sumar 100.')).toBeVisible(); await f.getByRole('button', { name: 'Guardar' }).click(); await expect(page.getByText('Las cuatro probabilidades tienen que sumar 100.')).toBeVisible();
  await f.getByLabel('Rara').fill('0'); await f.getByLabel('Épica').fill('20'); await f.getByLabel('Legendaria').fill('80'); await f.getByRole('button', { name: 'Guardar' }).click(); await expect(page.getByText('Guardado.')).toBeVisible();
  await expect(mazo).toContainText('Probabilidad: 100 %'); await expect(mazo.getByText('No sale')).toHaveCount(2);
  await page.setViewportSize({ width: 360, height: 740 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.goto('/jugar.html'); await page.getByRole('button', { name: /Abrir un cofre/ }).click(); await expect(page.getByRole('dialog')).toContainText('Has conseguido 3 cartas');
  expect((await estado(page)).manos.map(m => m.carta.nombre)).toEqual(Array(3).fill('Carta legendaria'));
});

test('una carta de Pokémon a elegir entre los iniciales y otra al azar', async ({ page }) => {
  await preparar(page); await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click();
  const nueva = panel(page, 'Nueva carta');
  await nueva.getByLabel('Nombre', { exact: true }).fill('Tu inicial'); await nueva.getByLabel('Qué da').selectOption('pokemon'); await nueva.getByLabel('Cuál').selectOption('lista');
  await expect(nueva.getByRole('button', { name: /^Iniciales de/ })).toHaveCount(4);   // en la 4.ª no hay de la 5.ª
  await nueva.getByLabel('Pokémon entre los que elige').fill('Eevee, Inventado'); await nueva.getByRole('button', { name: 'Crear carta' }).click(); await expect(page.getByText('«Inventado» no es un Pokémon de este juego.')).toBeVisible();
  await nueva.getByLabel('Pokémon entre los que elige').fill(''); await nueva.getByRole('button', { name: 'Iniciales de 2.ª' }).click();
  await expect(nueva.locator('.muestra')).toContainText('Eliges un Pokémon de nivel 1: Chikorita, Cyndaquil o Totodile.');
  await page.setViewportSize({ width: 360, height: 740 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.setViewportSize({ width: 1280, height: 720 });
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  await nueva.getByRole('button', { name: 'Crear carta' }).click(); await expect(page.getByText('Carta creada.')).toBeVisible();
  // Lo guardado vuelve tal cual al cambiarla
  await page.getByRole('button', { name: 'Cambiar Tu inicial' }).click(); await expect(page.getByLabel('Pokémon entre los que elige')).toHaveValue('Chikorita, Cyndaquil, Totodile');
  await page.evaluate(async () => { const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'); await transaccion(d => { const { id, activa, ...c } = d.cartas[0]; d.cartas_jugador.push({ id: 100, jugador: JUGADOR, cofre: null, carta: c, usada: null }, { id: 101, jugador: JUGADOR, cofre: null, carta: { ...c, nombre: 'Sorpresa', efecto: { tipo: 'pokemon', azar: true, legendarios: false, nivel: 10 } }, usada: null }); }); });
  await page.goto('/jugar.html'); let d = await usar(page, 'Tu inicial'); await expect(d.getByRole('option')).toHaveText(['Elige', 'Chikorita', 'Cyndaquil', 'Totodile']);
  await d.getByLabel('Pokémon').selectOption('Totodile'); await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(page.getByText('Totodile te espera en la caja 1 del PC.')).toBeVisible();
  // Uno que no está en la carta no cuela, y no se gasta
  expect(await page.evaluate(() => import('/js/api.js').then(async m => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.cartas_jugador.push({ ...d.cartas_jugador[0], id: 102, usada: null }); }); return m.llamar('usar_carta', { carta: 102, objetivo: '150' }).catch(e => e.message); }))).toBe('Elige uno de los Pokémon de la carta');
  d = await usar(page, 'Sorpresa'); await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(page.locator('.aviso.bien')).toContainText('te espera en la caja 1 del PC.'); await expect(d).toHaveCount(0);
  const e = await estado(page); expect(e.cajas.map(m => m.especie)[0]).toBe(158); expect(e.cajas).toHaveLength(2); expect(e.manos.filter(m => !m.usada).map(m => m.id)).toEqual([102]); expect(e.eventos.at(-1).datos.pokemon).toBeTruthy();
});

test('repetir una ruta, y con el juego abierto no se puede ni se pierde la carta', async ({ page }) => {
  await preparar(page, { cartas: [{ nombre: 'Segunda oportunidad', efecto: { tipo: 'ruta' } }] });
  const evento = (tipo, datos) => page.evaluate(async ([tipo, datos]) => { const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'); await transaccion(d => { d.eventos.push({ id: ++d.sec, uid: crypto.randomUUID(), jugador: JUGADOR, sesion: null, tipo, datos, momento: new Date().toISOString() }); }); }, [tipo, datos]);
  await page.reload(); let d = await usar(page, 'Segunda oportunidad');
  await expect(d.getByText('Todavía no has gastado la captura de ninguna ruta.')).toBeVisible(); await d.getByRole('button', { name: 'Ahora no' }).click();
  await evento('salvaje', { ruta: 'Ruta 29', primero: true }); await evento('salvaje', { ruta: 'Ruta 30', primero: true });
  const sesion = si => page.evaluate(async si => { const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'); await transaccion(d => { d.sesiones = si ? [{ id: crypto.randomUUID(), jugador: JUGADOR, inicio: new Date().toISOString(), latido: new Date().toISOString(), fin: null, motivo: null }] : []; }); }, si);
  await sesion(true); d = await usar(page, 'Segunda oportunidad'); await d.getByLabel('Ruta').selectOption('Ruta 29'); await d.getByRole('button', { name: 'Usar la carta' }).click();
  await expect(d.getByText('Tienes el juego abierto')).toBeVisible(); expect((await estado(page)).manos[0].usada).toBeNull();
  await sesion(false); await d.getByRole('button', { name: 'Usar la carta' }).click(); await expect(page.getByText('Puedes volver a capturar en Ruta 29.')).toBeVisible();
  const rutas = await page.evaluate(async () => { const { llamar } = await import('/js/api.js'), { crearPar } = await import('/js/nucleo/cifrado.js'); return (await llamar('iniciar', { rom: 'a'.repeat(64), publica: (await crearPar()).publica })).rutas; });
  expect(rutas).toEqual(['Ruta 30']);
});

test('la ruleta: se crea en el panel, se dan tiradas y una vida se aplica al momento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await preparar(page);
  await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click();
  const nuevo = page.locator('form', { has: page.getByRole('heading', { name: 'Nuevo premio' }) });
  await nuevo.getByLabel('Nombre', { exact: true }).fill('Vida extra'); await nuevo.getByLabel('Qué da').selectOption('vida'); await nuevo.getByRole('button', { name: 'Añadir premio' }).click();
  await expect(page.getByText('Premio añadido.')).toBeVisible(); await expect(panel(page, 'Ruleta').getByRole('table')).toContainText('100 %');
  await page.setViewportSize({ width: 360, height: 740 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); await page.setViewportSize({ width: 1280, height: 720 });
  const dar = panel(page, 'Dar premios'); await dar.getByLabel('Nacho').check(); await dar.getByRole('combobox', { name: 'Qué' }).selectOption('tiradas'); await dar.getByRole('button', { name: 'Dar', exact: true }).click();
  await expect(page.getByText('1 tirada para 1 jugador.')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  await page.goto('/jugar.html'); await page.getByRole('button', { name: /Girar la ruleta/ }).click();
  const d = page.getByRole('dialog'), son = d.getByRole('button', { name: 'Música y sonidos' }); await expect(son).toHaveAttribute('aria-pressed', 'true'); await expect(d.getByRole('button', { name: 'Girar' })).toBeFocused();
  // El silencio se recuerda para la próxima vez
  await son.click(); await expect(son).toHaveAttribute('aria-pressed', 'false'); await page.keyboard.press('Escape'); await page.getByRole('button', { name: /Girar la ruleta/ }).click(); await expect(son).toHaveAttribute('aria-pressed', 'false');
  await d.getByRole('button', { name: 'Girar' }).click(); await expect(d.getByText('¡Vida extra! Recuperas una vida.')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  await d.getByRole('button', { name: 'Cerrar' }).click(); await expect(page.getByRole('button', { name: /Girar la ruleta/ })).toHaveCount(0);
  await expect(page.locator('.enmano')).toHaveCount(0);
  const e = await estado(page); expect([e.vidas, e.jugador.tiradas]).toEqual([11, 0]); expect(e.eventos.map(x => x.tipo)).toEqual(['premios_dados', 'ruleta']);
});

test('la ruleta: un cofre se puede abrir en el acto, y una menta se guarda para usarla después', async ({ page }) => {
  const girar = async dice => { await page.getByRole('button', { name: /Girar la ruleta/ }).click(); const d = page.getByRole('dialog'); await d.getByRole('button', { name: 'Girar' }).click(); await expect(d.getByText(dice)).toBeVisible(); await d.getByRole('button', { name: 'Cerrar' }).click(); };
  await page.emulateMedia({ reducedMotion: 'reduce' }); await preparar(page, { ruleta: [{ nombre: 'Cofre de 2', efecto: { tipo: 'premios', que: 'cofres', n: 1, cartas: 2 } }], jugador: { tiradas: 2 } }); await page.reload();
  await girar('¡Cofre de 2! Recibes 1 cofre.'); await expect(page.getByRole('button', { name: /Abrir un cofre/ })).toBeVisible(); await expect(page.locator('.enmano')).toHaveCount(0);
  await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.ruleta = [{ id: 1, nombre: 'Menta firme', color: '#3f7fc4', peso: 1, activa: true, efecto: { tipo: 'naturaleza', naturaleza: 3 } }]; }); });
  await page.reload(); await girar('¡Menta firme! Guardado en «Premios de la ruleta»: úsalo cuando quieras.');
  await expect(page.getByRole('region', { name: 'Premios de la ruleta' }).locator('.enmano')).toHaveCount(1); await expect(page.getByRole('region', { name: 'Cartas', exact: true })).toHaveCount(0);
});

test('si no toca nada, se gasta la tirada y no deja carta; y sin tiradas no se puede', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await preparar(page, { ruleta: [{ nombre: 'Nada', efecto: { tipo: 'nada' } }], jugador: { tiradas: 1 } }); await page.reload();
  await page.getByRole('button', { name: /Girar la ruleta/ }).click(); const d = page.getByRole('dialog'); await d.getByRole('button', { name: 'Girar' }).click();
  await expect(d.getByText('Nada. Otra vez será.')).toBeVisible(); await d.getByRole('button', { name: 'Cerrar' }).click(); await expect(page.locator('.enmano')).toHaveCount(0);
  expect(await page.evaluate(() => import('/js/api.js').then(m => m.llamar('girar')).catch(e => e.message))).toBe('No te quedan tiradas.');
});

test('wondertrade: da uno vivo y recibe otro en su hueco; con el juego abierto no se gasta', async ({ page }) => {
  await preparar(page, { jugador: { intercambios: 2 } });
  const sesion = si => page.evaluate(async si => { const { transaccion, JUGADOR } = await import('/js/prueba/falso.js'); await transaccion(d => { d.sesiones = si ? [{ id: crypto.randomUUID(), jugador: JUGADOR, inicio: new Date().toISOString(), latido: new Date().toISOString(), fin: null, motivo: null }] : []; }); }, si);
  await sesion(true); await page.reload(); await page.getByRole('button', { name: /Hacer un wondertrade/ }).click();
  const d = page.getByRole('dialog'); await d.getByLabel('Pokémon que das').selectOption({ index: 1 }); await d.getByRole('button', { name: 'Intercambiar' }).click();
  await expect(d.getByText('Tienes el juego abierto')).toBeVisible(); expect((await estado(page)).jugador.intercambios).toBe(2);
  await sesion(false); await d.getByRole('button', { name: 'Intercambiar' }).click(); await expect(d.getByText(/¡Recibes un /)).toBeVisible(); await expect(d.getByText(/Está en tu equipo, donde estaba tu Cyndaquil\./)).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  await d.getByRole('button', { name: 'Cerrar' }).click(); await expect(page.getByText('Tienes 1')).toBeVisible();
  const e = await estado(page), m = e.equipo[0];
  expect([e.valida, e.equipo.length, e.jugador.intercambios, e.partidas]).toEqual([true, 1, 1, 2]); expect(m.especie).not.toBe(155); expect([m.movs, m.habilidad]).toEqual([[33, 28, 16, 98], 51]); expect(m.ps).toBe(m.psMax);
  expect(e.capturas.find(c => c.clave === m.clave).origen).toBe('wondertrade'); expect(e.eventos.map(x => x.tipo)).toEqual(['wondertrade']);
});

test('una medalla nueva da premios una sola vez, y las de antes no cuentan', async ({ page }) => {
  await preparar(page, { jugador: { medallas_premiadas: 1 } });
  const r = await page.evaluate(async savs => {
    const { transaccion } = await import('/js/prueba/falso.js'), { llamar } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { crearPar, cifrar, recibirLlave } = await import('/js/nucleo/cifrado.js');
    await transaccion(d => { Object.assign(d.config[0], { medalla_tiradas: 2, medalla_intercambios: 1 }); });
    const par = await crearPar(), p = await llamar('iniciar', { rom: 'a'.repeat(64), publica: par.publica }), llave = await recibirLlave(par.privada, p.entrega, p.sesion), r = [];
    for (const s of savs) {
      const gz = await flujo(Uint8Array.from(atob(s), c => c.charCodeAt(0)), new CompressionStream('gzip'));
      await llamar('guardar', { sesion: p.sesion, eventos: [], datos: await cifrar(llave, gz, p.sesion, 'subir') });
      r.push(await transaccion(d => [d.jugadores[0].tiradas, d.jugadores[0].intercambios, d.jugadores[0].medallas_premiadas]));
    }
    return r;
  }, [1, 3, 2, 3].map((n, i) => Buffer.from(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], tiempo: 700 + i, medallas: 2 ** n - 1 })).toString('base64')));
  expect(r).toEqual([[0, 0, 1], [4, 2, 3], [4, 2, 3], [4, 2, 3]]);
});

test('premios por entrenador: se configuran, y se cobran al guardar tras ganarle', async ({ page }) => {
  await preparar(page); await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click();
  const f = panel(page, 'Premios por ganar a un entrenador');
  for (const [i, [quien, n, que, cuando]] of [['Líder Pegaso', '2', 'cofres', 'una'], ['Rival Plata', '3', 'tiradas', 'cada'], ['Alto Mando Mento', '1', 'intercambios', 'una']].entries()) {
    await f.getByRole('button', { name: 'Añadir premio' }).click();
    await f.getByLabel('Entrenador', { exact: true }).nth(i).selectOption(quien); await f.getByLabel('Cantidad').nth(i).fill(n); await f.getByLabel('Qué da').nth(i).selectOption(que); await f.getByLabel('Cuándo').nth(i).selectOption(cuando);
  }
  await page.setViewportSize({ width: 360, height: 740 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await f.getByRole('button', { name: 'Guardar premios' }).click(); await expect(page.getByText('Premios por entrenador guardados.')).toBeVisible(); await expect(f.getByLabel('Entrenador', { exact: true }).nth(1)).toHaveValue('Rival Plata');
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);

  const gana = n => ({ tipo: 'combate_fin', datos: { resultado: 'ganado', entrenadores: [n], lugar: 126 } }), pierde = { tipo: 'combate_fin', datos: { resultado: 'perdido', entrenadores: [245], lugar: 126 } }, reinicio = { tipo: 'reinicio', datos: { tiempo_antes: 9, tiempo_ahora: 5 } };
  // Lo que pasa antes de cada guardado, y a quién da por vencido la partida
  const pasos = [[[gana(263), reinicio], []], [[pierde], [20]], [[gana(263)], [20]], [[gana(712), gana(264)], [20]], [[gana(264)], [20, 712]]];
  await page.goto('/jugar.html');
  const r = await page.evaluate(async pasos => {
    const { transaccion } = await import('/js/prueba/falso.js'), { llamar } = await import('/js/api.js'), { flujo } = await import('/js/util.js'), { crearPar, cifrar, recibirLlave } = await import('/js/nucleo/cifrado.js');
    const par = await crearPar(), p = await llamar('iniciar', { rom: 'a'.repeat(64), publica: par.publica }), llave = await recibirLlave(par.privada, p.entrega, p.sesion), r = [];
    for (const [eventos, sav] of pasos) {
      const gz = await flujo(Uint8Array.from(atob(sav), c => c.charCodeAt(0)), new CompressionStream('gzip'));
      await llamar('guardar', { sesion: p.sesion, eventos: eventos.map(e => ({ ...e, uid: crypto.randomUUID(), momento: new Date().toISOString() })), datos: await cifrar(llave, gz, p.sesion, 'subir') });
      r.push(await transaccion(d => [d.cofres.length, d.jugadores[0].tiradas, d.jugadores[0].intercambios, d.jugadores[0].entrenadores_ganados]));
    }
    return r;
  }, pasos.map(([e, vencidos], i) => [e, Buffer.from(partida('hgss', { equipo: [pokemon({ pid: 0x1234ABCD, especie: 155, lugar: 7 })], tiempo: 700 + i, vencidos })).toString('base64')]));
  expect(r).toEqual([[0, 0, 0, ''], [2, 0, 0, '20'], [2, 3, 0, '20,263'], [2, 6, 0, '20,263,264,712'], [2, 6, 0, '20,263,264,712']]);
  await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Registro' }).click(); await expect(page.getByText('2 cofres, por ganar a Líder Pegaso')).toBeVisible();
});

test('objetos iniciales: se ponen en los ajustes y cada partida los recibe una vez, al volver a entrar', async ({ page }) => {
  await preparar(page); await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Ajustes del locke' }).click();
  const f = panel(page, 'Objetos con los que se empieza');
  await f.getByLabel('Objeto', { exact: true }).fill('Caramelo Raro'); await f.getByLabel('Cantidad').fill('999'); await f.getByRole('button', { name: 'Añadir otro objeto' }).click();
  await f.getByLabel('Objeto', { exact: true }).nth(1).fill('Escama Corazón'); await f.getByLabel('Cantidad').nth(1).fill('5');
  await page.setViewportSize({ width: 360, height: 740 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await f.getByRole('button', { name: 'Guardar objetos' }).click(); await expect(page.getByText('Objetos iniciales guardados.')).toBeVisible(); await expect(f.getByLabel('Cantidad').first()).toHaveValue('999');
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  await page.goto('/jugar.html');
  const entrar = () => page.evaluate(async () => { const { llamar } = await import('/js/api.js'), { crearPar } = await import('/js/nucleo/cifrado.js'); return (await llamar('iniciar', { rom: 'a'.repeat(64), publica: (await crearPar()).publica })).iniciales; });
  expect(await entrar()).toEqual({ dados: ['Caramelo Raro ×999', 'Escama Corazón ×5'] }); expect(await entrar()).toBeNull();
  let e = await estado(page); expect([e.valida, e.mochila[50], e.mochila[93], e.mochila[17], e.partidas]).toEqual([true, 999, 5, 5, 2]); expect(e.eventos.filter(x => x.tipo === 'objetos_iniciales')).toHaveLength(1);
  // Con otra partida, otra vez: primero hay que guardar
  await page.evaluate(() => import('/js/api.js').then(m => m.llamar('borrar_partida'))); expect(await entrar()).toEqual({ esperan: ['Caramelo Raro ×999', 'Escama Corazón ×5'] });
  e = await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); return transaccion(d => d.jugadores[0].iniciales_dados); }); expect(e).toBe(false);
});

test('una carta con imagen propia: se elige en el panel, sale del cofre con ella y se puede quitar', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await preparar(page, { cofres: 1 });
  const foto = await page.evaluate(() => { const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 900 }), p = c.getContext('2d'); const g = p.createLinearGradient(0, 0, 1200, 900); g.addColorStop(0, '#e0457b'); g.addColorStop(1, '#2b59c3'); p.fillStyle = g; p.fillRect(0, 0, 1200, 900); p.fillStyle = '#fff'; p.beginPath(); p.arc(600, 450, 260, 0, 7); p.fill(); return c.toDataURL('image/png').split(',')[1]; });
  const nueva = page.locator('form', { has: page.getByRole('heading', { name: 'Nueva carta' }) }), cambiar = page.locator('form', { has: page.getByRole('heading', { name: 'Cambiar carta' }) }), mazo = page.locator('.enmano'), ver = x => x.locator('.propia');
  const abrirPanel = async () => { await page.goto('/admin.html'); await page.getByRole('tab', { name: 'Premios' }).click(); }, guardados = () => page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); return transaccion(d => d.dibujos.map(x => [x.id, x.datos.length])); });
  await abrirPanel();
  await nueva.getByLabel('Nombre', { exact: true }).fill('Carta con foto'); await nueva.getByLabel('Qué da').selectOption('vida');
  await expect(nueva.getByRole('button', { name: 'Quitar imagen' })).toBeHidden();
  await nueva.getByLabel('Imagen (opcional)').setInputFiles({ name: 'nota.png', mimeType: 'image/png', buffer: Buffer.from('no soy una imagen') });
  await expect(page.getByText('No se ha podido leer la imagen.')).toBeVisible(); await expect(ver(nueva)).toHaveCount(0);
  await nueva.getByLabel('Imagen (opcional)').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(foto, 'base64') });
  await expect(ver(nueva)).toHaveAttribute('src', /^data:image\/(webp|jpeg)/); await expect(nueva.getByRole('button', { name: 'Quitar imagen' })).toBeVisible();
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 900, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await nueva.screenshot({ path: `${process.env.CAPTURAS}/i-${n}.png` }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0); }
  await nueva.getByRole('button', { name: 'Crear carta' }).click(); await expect(page.getByText('Carta creada.')).toBeVisible();
  const d = await guardados(); expect(d).toHaveLength(1); expect(d[0][0]).toMatch(/^[0-9a-f]{64}$/); expect(d[0][1]).toBeLessThan(2e5);
  // Sin tocar la imagen, sigue siendo la misma
  await mazo.getByRole('button', { name: 'Cambiar Carta con foto' }).click(); await expect(ver(cambiar)).toHaveCount(1); await cambiar.getByLabel('Texto').fill('Con foto'); await cambiar.getByRole('button', { name: 'Guardar cambios' }).click(); await expect(page.getByText('Carta cambiada.')).toBeVisible(); await expect(ver(mazo)).toHaveCount(1);
  await page.goto('/jugar.html'); await page.getByRole('button', { name: /Abrir un cofre/ }).click();
  await expect(ver(page.getByRole('dialog')).first()).toHaveJSProperty('complete', true); expect(await ver(page.getByRole('dialog')).first().evaluate(x => x.naturalWidth)).toBe(640);
  if (process.env.CAPTURAS) for (const [w, a, n] of [[1280, 800, 'esc'], [360, 740, 'mov']]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/j-${n}.png` }); }
  await page.getByRole('dialog').getByRole('button', { name: /Guardarlas?/ }).click(); await expect(ver(mazo).first()).toBeVisible();
  // Al volver a entrar sale de la copia del navegador, sin pedirla: el servidor ya no la tiene. Los contextos temporales de WebKit la pierden al recargar; con un perfil normal se conserva
  const quitados = await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); return transaccion(d => d.dibujos.splice(0)); });
  await page.reload(); if (browserName !== 'webkit') await expect(ver(mazo).first()).toBeVisible();
  await page.evaluate(async l => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.dibujos = l; }); }, quitados);
  // Se quita del mazo, pero la que ya tiene el jugador conserva la suya, aunque haya pasado tiempo
  await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.dibujos[0].creado = '2020-01-01T00:00:00.000Z'; }); });
  await abrirPanel(); await mazo.getByRole('button', { name: 'Cambiar Carta con foto' }).click(); await cambiar.getByRole('button', { name: 'Quitar imagen' }).click(); await expect(ver(cambiar)).toHaveCount(0); await cambiar.getByRole('button', { name: 'Guardar cambios' }).click(); await expect(page.getByText('Carta cambiada.')).toBeVisible(); await expect(ver(mazo)).toHaveCount(0);
  expect(await guardados()).toHaveLength(1);
  await page.evaluate(async () => { const { transaccion } = await import('/js/prueba/falso.js'); await transaccion(d => { d.cartas_jugador = []; }); });
  page.on('dialog', x => x.accept()); await mazo.getByRole('button', { name: 'Borrar Carta con foto' }).click(); await expect(page.getByText('Carta borrada.')).toBeVisible(); expect(await guardados()).toHaveLength(0);
});
