import AxeBuilder from '@axe-core/playwright';
import { test, expect, jugar } from './apoyo.js';

const SUCESOS = [
  ['sesion_inicio', { partida: 'nueva' }],
  ['captura', { especie: 161, pokemon: 'Sentret', nivel: 3, naturaleza: 'Audaz', habilidad: 'Fuga', ruta: 'Ruta 29' }],
  ['salvaje', { especie: 479, pokemon: 'Rotom', nivel: 15, naturaleza: 'Miedosa', habilidad: 'Levitación', ruta: 'Ruta 30', variocolor: true }],
  ['muerte', { especie: 152, pokemon: 'Chikorita', nivel: 8, ruta: 'Ruta 31' }],
  ['muerte_anulada', { pokemon: 'Nidoran♀' }],
  ['partida_guardada', { tiempo: 5400, medallas: 1, ruta: 'Ciudad Malva', equipo: ['Cyndaquil 14', 'Mr. Mime 12', 'Nidoran♂ 9', 'Pidgey 11', 'Geodude 10', 'Zubat 8'] }]
];
async function registro(page) {
  await page.goto('/admin.html');
  await expect(page.locator('main')).toContainText('Registro');
  await page.evaluate(async sucesos => {
    const { transaccion, JUGADOR } = await import('/js/prueba/falso.js');
    await transaccion(d => { for (const [tipo, datos] of sucesos) d.eventos.push({ id: ++d.sec, uid: crypto.randomUUID(), sesion: null, jugador: JUGADOR, tipo, datos, momento: new Date().toISOString() }); });
  }, SUCESOS);
  await page.reload();
  await expect(page.getByRole('row', { name: /Cyndaquil/ })).toBeVisible();
}
const posicion = l => l.evaluate(e => e.style.backgroundPosition);

test('el registro pone a cada Pokémon su icono @humo', async ({ page }) => {
  const hoja = page.waitForResponse(/img\/pokemon\.webp/);
  await registro(page);
  expect((await hoja).ok()).toBe(true);
  const iconos = texto => page.getByRole('row', { name: texto }).locator('.poke-i');
  // 12 iconos de 40×30 por fila: Sentret, 161 = fila 13, columna 5
  expect(await posicion(iconos(/Sentret/))).toBe('-200px -390px');
  // Sin número de especie en el suceso, por el nombre: Nidoran♀, 29
  expect(await posicion(iconos(/Nidoran♀/))).toBe('-200px -60px');
  await expect(iconos(/Cyndaquil/)).toHaveCount(6);
  await expect(iconos(/Partida nueva/)).toHaveCount(0);
});

test('los detalles del registro quedan en columna y sin problemas graves de accesibilidad', async ({ page }) => {
  await registro(page);
  const x = await page.locator('.suceso>div').evaluateAll(l => l.map(e => Math.round(e.getBoundingClientRect().x)));
  expect(new Set(x).size).toBe(1);
  expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  if (process.env.CAPTURAS) { await page.setViewportSize({ width: 1280, height: 640 }); await page.screenshot({ path: process.env.CAPTURAS + '/r-esc.png' }); await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: process.env.CAPTURAS + '/r-mov.png' }); }
});

test('los sucesos del juego llegan al registro con los nombres que pone el servidor', async ({ page }) => {
  await jugar(page);
  const balls = await page.evaluate(async () => {
    const { llamar, sb } = await import('/js/api.js'), { crearPar } = await import('/js/nucleo/cifrado.js');
    const rom = (await sb.from('config').select('*').single()).data.rom_sha256, entrar = async () => llamar('iniciar', { rom, publica: (await crearPar()).publica });
    const p = await entrar(), e = (tipo, datos) => ({ uid: crypto.randomUUID(), tipo, datos, momento: new Date().toISOString() });
    await llamar('latido', { sesion: p.sesion, eventos: [
      e('inicial', { clave: '00000001-00000002', especie: 155, nivel: 5, naturaleza: 3, habilidad: 66, lugar: 126, gen: 4 }),
      e('poke_balls', { cantidad: 5, lugar: 126 }),
      e('objeto', { objeto: 17, cantidad: 2, comprado: false, lugar: 126 }),
      e('objeto', { objeto: 4, cantidad: 10, comprado: true, lugar: 126 }),
      e('objeto', { objeto: '<b>x</b>', cantidad: 1 }),
      e('combate', { rivales: [{ especie: 16, nivel: 9 }, { especie: 17, nivel: 13 }], lugar: 126, gen: 4 }),
      e('combate_fin', { resultado: 'ganado', entrenadores: [20], lugar: 126 }),
      e('medalla', { total: 1, nuevas: [0], lugar: 126, gen: 4 }),
      e('combate', { rivales: [{ especie: 19, nivel: 4 }], lugar: 126, gen: 4 }),
      e('combate_fin', { resultado: 'perdido', entrenadores: [], lugar: 126 })] });
    return [p.balls, (await entrar()).balls];
  });
  expect(balls).toEqual([false, true]);
  await page.goto('/admin.html');
  for (const t of [/Elige su inicial.*Cyndaquil Nv\. 5/, /Primeras Poké Balls.*Tiene 5/, /Objeto nuevo.*Poción ×2/, /Compra.*Poké Ball ×10/, /Combate con entrenador.*Pidgey 9, Pidgeotto 13/, /Combate con líder.*Lo gana.*Líder Pegaso/, /Fin del combate.*Lo pierde/])
    await expect(page.getByRole('row', { name: t })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('<b>');
  const icono = (fila, clase) => posicion(page.getByRole('row', { name: fila }).locator('.' + clase));
  expect(await icono(/Poción/, 'objeto-i')).toBe('-200px -30px');          // objeto 17
  expect(await icono(/Primeras Poké Balls/, 'objeto-i')).toBe('-160px 0px');
  expect(await icono(/Medalla Céfiro. Ya tiene 1/, 'medalla-i')).toBe('0px 0px');
  expect(await icono(/Líder Pegaso/, 'entrenador-i')).toBe('0px 0px');
  await expect(page.getByRole('row', { name: /Lo pierde/ }).locator('.icono-i')).toHaveCount(0);
  for (const f of ['objetos', 'medallas', 'entrenadores']) expect((await page.request.get(`/img/${f}.webp`)).ok()).toBe(true);
  if (process.env.CAPTURAS) { await page.setViewportSize({ width: 1280, height: 900 }); await page.locator('table').scrollIntoViewIfNeeded(); await page.screenshot({ path: process.env.CAPTURAS + '/r-esc.png', fullPage: true }); }
  await page.getByLabel('Mostrar').selectOption('objetos');
  await expect(page.getByRole('row', { name: /Combate/ })).toHaveCount(0);
  await expect(page.getByRole('row', { name: /Poción/ })).toBeVisible();
});

// Los números de entrenador, medalla y lugar son los del juego del locke. donde: casilla de cada icono, 12 de 40×30 por fila
for (const { id, juego, eventos, filas, donde } of [
  { id: 'bw', juego: 'Negro/Blanco', eventos: [['objeto', { objeto: 548, cantidad: 1, comprado: false, lugar: 14 }], ['combate', { entrenadores: [53], rivales: [{ especie: 501, nivel: 5 }], lugar: 4 }],
    ['combate_fin', { resultado: 'perdido', entrenadores: [53], lugar: 4 }], ['combate_fin', { resultado: 'ganado', entrenadores: [11], lugar: 14 }], ['medalla', { total: 1, nuevas: [16], lugar: 14 }]],
  filas: [/Objeto nuevo.*G\. Fuego.*Ruta 1/, /Combate con entrenador.*Rival Cheren en Pueblo Arcilla: Oshawott 5/, /Fin del combate.*Lo pierde.*Rival Cheren/, /Combate con líder.*Lo gana.*Líder Zeo/, /Medalla Trío\. Ya tiene 1/],
  donde: [[/G\. Fuego/, 'objeto-i', '-320px -1350px'], [/Medalla Trío/, 'medalla-i', '-160px -30px'], [/Rival Cheren en/, 'entrenador-i', '-200px -120px'], [/Líder Zeo/, 'entrenador-i', '-360px -60px']] },
  { id: 'b2w2', juego: 'Negro 2/Blanco 2', eventos: [['objeto', { objeto: 638, cantidad: 1, comprado: false, lugar: 124 }], ['combate', { entrenadores: [162], rivales: [{ especie: 501, nivel: 5 }], lugar: 117 }],
    ['combate_fin', { resultado: 'ganado', entrenadores: [156], lugar: 117 }], ['medalla', { total: 8, nuevas: [31], lugar: 117 }]],
  filas: [/Objeto nuevo.*Espejo Veraz.*Ruta 19/, /Combate con entrenador.*Rival Matís en Ciudad Engobe: Oshawott 5/, /Combate con líder.*Lo gana.*Líder Cheren/, /Medalla Ola\. Ya tiene 8/],
  donde: [[/Medalla Ola/, 'medalla-i', '-280px -60px'], [/Rival Matís en/, 'entrenador-i', '-440px -120px'], [/Líder Cheren/, 'entrenador-i', '-280px -120px']] },
  { id: 'pt', juego: 'Platino', eventos: [['objeto', { objeto: 17, cantidad: 1, comprado: false, lugar: 16, gen: 4 }], ['combate', { entrenadores: [850], rivales: [{ especie: 393, nivel: 5 }], lugar: 16, gen: 4 }],
    ['combate_fin', { resultado: 'ganado', entrenadores: [267], lugar: 16, gen: 4 }], ['medalla', { total: 8, nuevas: [47], lugar: 16, gen: 4 }]],
  filas: [/Objeto nuevo.*Poción.*Ruta 201/, /Combate con entrenador.*Rival Israel en Ruta 201: Piplup 5/, /Lo gana.*Campeona Cintia/, /Medalla Faro\. Ya tiene 8/],
  donde: [[/Medalla Faro/, 'medalla-i', '-440px -90px'], [/Rival Israel en/, 'entrenador-i', '0px -270px'], [/Campeona Cintia/, 'entrenador-i', '-240px -60px']] },
  { id: 'bb2', juego: 'Boundless Black 2', eventos: [['objeto', { objeto: 1400, cantidad: 1, comprado: false, lugar: 257 }], ['combate', { entrenadores: [1235], rivales: [{ especie: 1085, nivel: 95 }], lugar: 256 }],
    ['combate_fin', { resultado: 'ganado', entrenadores: [1059], lugar: 291 }], ['medalla', { total: 9, nuevas: [4], lugar: 291 }]],
  filas: [/Objeto nuevo.*Galette Luminalia.*Ruta 29/, /Combate con entrenador.*Jefe del Team Flare Lysson en Ciudad Olivo: Pecharunt 95/, /Combate con líder.*Lo gana.*Líder Aníbal/, /Medalla Tormenta\. Ya tiene 9/],
  donde: [[/Galette Luminalia/, 'objeto-i', '0px -2220px'], [/Medalla Tormenta/, 'medalla-i', '-160px 0px'], [/Lysson en/, 'entrenador-i', '-40px -300px'], [/Pecharunt 95/, 'poke-i', '-200px -2700px']] }
]) test(`en ${juego} el registro dice la ruta, el objeto, la medalla y contra quién se lucha`, async ({ page }) => {
  await jugar(page);
  await page.evaluate(async ({ id, eventos }) => {
    const { llamar, sb } = await import('/js/api.js'), { transaccion } = await import('/js/prueba/falso.js'), { crearPar } = await import('/js/nucleo/cifrado.js'), rom = (await sb.from('config').select('*').single()).data.rom_sha256;
    await transaccion(d => { d.config[0].perfil = id; });
    const p = await llamar('iniciar', { rom, publica: (await crearPar()).publica });
    await llamar('latido', { sesion: p.sesion, eventos: eventos.map(([tipo, datos]) => ({ uid: crypto.randomUUID(), tipo, datos: { gen: 5, ...datos }, momento: new Date().toISOString() })) });
  }, { id, eventos });
  await page.goto('/admin.html');
  for (const t of filas) await expect(page.getByRole('row', { name: t })).toBeVisible();
  for (const [t, clase, sitio] of donde) expect(await posicion(page.getByRole('row', { name: t }).locator('.' + clase))).toBe(sitio);
  if (process.env.CAPTURAS) for (const [n, w, a] of [['esc', 1280, 760], ['mov', 390, 844]]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/${id}-${n}.png`, fullPage: true }); }
});

test('las reglas de captura: el repetido gasta la ruta solo si se captura, y se marca la captura que no contaba', async ({ page }) => {
  await jugar(page);
  const rutas = await page.evaluate(async () => {
    const { llamar, sb } = await import('/js/api.js'), { crearPar } = await import('/js/nucleo/cifrado.js'), rom = (await sb.from('config').select('*').single()).data.rom_sha256;
    const entrar = async () => llamar('iniciar', { rom, publica: (await crearPar()).publica }), p = await entrar();
    const e = (tipo, n, especie, marcas) => ({ uid: crypto.randomUUID(), tipo, datos: { clave: '0000000' + n + '-00000002', especie, nivel: 5, naturaleza: 3, habilidad: 1, gen: 4, ...marcas }, momento: new Date().toISOString() });
    await llamar('latido', { sesion: p.sesion, eventos: [e('salvaje', 1, 16, { lugar: 177, repetido: true })] });
    const antes = (await entrar()).rutas, p2 = await entrar();
    await llamar('latido', { sesion: p2.sesion, eventos: [e('captura', 1, 16, { lugar: 177, primero: true }), e('salvaje', 2, 19, { lugar: 178, primero: true }), e('captura', 3, 161, { lugar: 178, fuera: true })] });
    return [antes, (await entrar()).rutas.length];
  });
  expect(rutas).toEqual([[], 2]);
  await page.goto('/admin.html');
  for (const t of [/Aparece salvaje.*Pidgey.*Ya tiene su línea evolutiva/, /Aparece salvaje.*Rattata.*Es el que cuenta en la ruta/, /Captura.*Sentret.*OJO: la captura de esta ruta ya estaba gastada/]) await expect(page.getByRole('row', { name: t })).toBeVisible();
  await expect(page.getByRole('row', { name: /Captura.*Pidgey/ })).not.toContainText('OJO');
  if (process.env.CAPTURAS) for (const [n, w, a] of [['esc', 1280, 760], ['mov', 390, 844]]) { await page.setViewportSize({ width: w, height: a }); await page.screenshot({ path: `${process.env.CAPTURAS}/reg-${n}.png`, fullPage: true }); }
});

test('dar de alta con el correo de Google, sin repetirlo, y cambiarlo', async ({ page }) => {
  await page.goto('/admin.html');
  await page.getByRole('tab', { name: 'Jugadores' }).click();
  const alta = async (nombre, correo) => { await page.getByLabel('Nombre').fill(nombre); await page.getByLabel('Correo de Google').fill(correo); await page.getByRole('button', { name: 'Dar de alta' }).click(); };
  await alta('Lucía P.', 'Lucia@Gmail.com');
  await expect(page.getByText('Lucía P. ya puede entrar con la cuenta de Google lucia@gmail.com.')).toBeVisible();
  await alta('lucía p.', 'otra@gmail.com');
  await expect(page.getByText('Ya hay un jugador con ese nombre')).toBeVisible();
  await alta('Marta', 'lucia@gmail.com');
  await expect(page.getByText('Ese correo ya es de Lucía P.')).toBeVisible();
  await page.getByRole('button', { name: 'Ver ficha de Lucía P.' }).click();
  page.on('dialog', d => d.accept('nueva@gmail.com'));
  await page.getByRole('button', { name: 'Cambiar correo' }).click();
  await expect(page.getByText('Entra con nueva@gmail.com')).toBeVisible();
  // El correo no sale en la clasificación
  expect(await page.evaluate(async () => { const { sb } = await import('/js/api.js'); return JSON.stringify((await sb.from('clasificacion').select('*')).data); })).not.toContain('@');
});
