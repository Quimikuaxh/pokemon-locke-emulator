// Boundless Black 2: un hack de Negro 2 con más Pokémon, más entrenadores, una segunda región y una partida del doble de tamaño.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { partida, pokemon, general, rivalBW } from './fabrica.js';
import { JUEGOS, consolaDe } from '../docs/js/nucleo/juegos/index.js';
import { analizarPartida, detectar, perfilPorCodigo, PERFILES } from '../docs/js/nucleo/partida.js';
import { buscarRam, escanear, CABECERA } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { casillaObjeto, esBall, existeEspecie, leerPokemon, nombreEspecie, nombreHabilidad, nombreLugar, nombreObjeto, numeroEspecie } from '../docs/js/nucleo/pk.js';
import { lineaDe } from '../docs/js/nucleo/lineas.js';
import { nombreAtaque } from '../docs/js/nucleo/diferencias.js';
import { ganadosEn, medallaDe, nombreEntrenador, nombreMedalla } from '../docs/js/nucleo/entrenadores.js';
import { topeDe } from '../docs/js/nucleo/tope.js';
import { especiesDe, porAdaptar } from '../docs/js/nucleo/adaptar.js';
import { abrirPartida, bolsilloDe, bolsilloEditable, maximoDe, seEdita, NoSePuede } from '../docs/js/nucleo/premios.js';
import { secciones, sha256 } from '../docs/js/nucleo/boundless.js';
import { deLista } from '../docs/js/nucleo/listas.js';
import { limpiarEfecto, especieAlAzar } from '../servidor/fuente/cartas.ts';

const id = 'bb2', P = PERFILES[id], yo = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 1085, lugar: 125, gen: 5, habilidad: 307, ...o });
const mapaDe = n => P.zonas.findIndex((l, i) => nombreLugar(l, 5, id) === n && P.salvajes.has(i)), bits = a => Array.from({ length: a.length * 8 }, (_, n) => n).filter(n => a[n >> 3] >> (n & 7) & 1);

test('boundless: la partida, de 1 MB, con lo suyo y lo de Negro 2', () => {
  assert.equal(perfilPorCodigo('IMWE'), id); assert.equal(consolaDe(id).partida, 0x100000); assert.equal(consolaDe('b2w2').partida, 0x80000);
  const s = partida(id, { equipo: [yo()], cajas: [yo({ pid: 5, especie: 710, habilidad: 67 })], desdeCaja: 40, mochila: { 4: 5, 1000: 1, 887: 2 }, dinero: 777, medallas: 255, johto: 0b10000, liga: true, vencidos: [176, 870, 1055, 1271], mapa: mapaDe('Ruta 29') });
  assert.equal(detectar(s), id); const a = analizarPartida(s, id); assert.equal(a.valida, true, a.motivo);
  assert.deepEqual([a.dinero, a.mochila, a.medallas, a.medallasMax, a.insignias >>> 0, a.liga, a.primeraLiga, nombreLugar(a.lugar, 5, id), a.hayPokemon], [777, { 4: 5, 1400: 1, 887: 2 }, 9, 16, 0xFF000010, false, true, 'Ruta 29', true]);
  assert.deepEqual([a.equipo[0].especie, a.equipo[0].habilidad, a.cajas[0].especie, a.cajas[0].habilidad, a.cajas[0].caja, P.nCajas], [1085, 307, 710, 67, 40, 40]);
  assert.deepEqual(bits(a.vencidos), [176, 870, 1055, 1271]);
  assert.deepEqual(ganadosEn(a).sort((x, y) => x - y), [153, 154, 155, 156, 157, 158, 159, 160, 1059]);
  assert.equal(analizarPartida(partida(id, { equipo: [yo()], segundaLiga: true }), id).liga, true); assert.equal(analizarPartida(s.slice(0, 0x80000), id).motivo, 'tamaño');
});
test('boundless: del bloque propio vale la copia del mismo guardado', () => {
  let s = partida(id, { equipo: [yo()], johto: 1 }, { contador: 4 }); s = partida(id, { equipo: [yo()], johto: 3 }, { contador: 5, copia: 1, previa: s });
  assert.equal(analizarPartida(s, id).medallas, 2);
  new DataView(s.buffer).setUint32(0xA0014, 6, true); assert.equal(analizarPartida(s, id).medallas, 1);   // de un guardado que no llegó a acabar
  // Lo que lleva delante crece con la Pokédex y con las MT: sus marcas no están siempre en el mismo sitio
  for (const o of [{ formas: 7 }, { mts: [1024] }, { formas: 1, mts: [1024, 1178] }]) assert.equal(analizarPartida(partida(id, { equipo: [yo()], johto: 5, vencidos: [1271], ...o }), id).medallas, 2);
});
test('boundless: sus números solo valen en él', () => {
  assert.deepEqual([nombreEspecie(1085), numeroEspecie('Froakie'), numeroEspecie('Pikachu'), nombreHabilidad(307), nombreAtaque(919), nombreObjeto(1400), nombreObjeto(639), nombreLugar(256, 5, id)], ['Pecharunt', 710, 25, 'Títere Tóxico', 'Cadena Virul.', 'Galette Luminalia', 'Gengarita', 'Ciudad Olivo']);
  assert.deepEqual([639, 887, 888, 1376, 1400, 1405, 1578].map(casillaObjeto), [639, 887, null, null, 888, null, 1066]); assert.deepEqual([649, 650, 709, 710, 1085, 1086].map(existeEspecie), [true, false, false, true, true, false]);
  assert.ok(!esBall(1400)); assert.deepEqual([especiesDe('b2w2').length, especiesDe(id).length, especiesDe(id).includes(685)], [649, 649 + 376, false]);
  assert.equal(leerPokemon(yo(), 0, 5, true), null); assert.equal(leerPokemon(yo({ especie: 685 }), 0, 5, true, false, P.ampliado), null);
  assert.equal(leerPokemon(pokemon({ pid: 9, especie: 1, habilidad: 307, gen: 5 }), 0, 5, true).habilidad, 307 & 255);   // en los demás juegos ahí no va la habilidad
  assert.deepEqual([156, 1059, 1243, 1244, 825].map(n => nombreEntrenador(n, id)), ['Líder Cheren', 'Líder Aníbal', 'Campeón Lance', 'Rival Plata', 'Rival Matís']);
  assert.deepEqual([156, 1086, 1059, 1213, 1243].map(n => medallaDe(n, id)).map(n => n === null ? n : nombreMedalla(n)), ['Medalla Base', 'Medalla Céfiro', 'Medalla Tormenta', 'Medalla Dragón', null]);
});
const esp = (x = {}) => ({ c: 3, s: 127, a: 70, h: [51, 77, 0], b: [55, 55, 50, 55, 45, 65], n: [1, 33], q: [80, 105, 100], ...x }), DATOS = { v: 2, gen: 5, pp: Array(920).fill(10), especies: [] };
for (const n of especiesDe(id)) DATOS.especies[n] = esp(); DATOS.especies[1085] = esp({ h: [307, 51, 310] });
/** Lo que mira el juego antes de cargar una partida, calculado por otro lado. */
function laCarga(s) {
  const v = new DataView(s.buffer, s.byteOffset), o = [0x80000, 0xA0000].find(x => v.getUint32(x + 0x14, true) === v.getUint32(0x362B4, true)), fin = o + 0x80 + v.getUint32(o + 0x0C, true), h = createHash('sha256').update('B2DEX-native-v2\0'), L = [[0x3E0, 0]], hex = (a, z) => Buffer.from(s.subarray(a, z)).toString('hex');
  // Los 90 bloques van seguidos, cada uno en un múltiplo de 256: aquí, del primero al último
  for (const n of [...Array(24).fill(0xFF0), 0x9EC, 0x534, 0xB0, 0xA8, 0x1338, 0x7C4, 0xD54, 0x94, 0x658, 0xA94, 0x1AC, 0x3EC, 0x5C, 0x1E0, 0xA8, 0x460, 0x1400, 0x2A4, 0xE0, 0x34C, 0x4E0, 0xF8, 0x2FC, 0x94, 0x35C, 0x1D4, 0x1E0, 0xF0, 0x1B4, 0x4DC, 0x34, 0x3C, 0x1AC, 0xB90, 0xAC, 0x850, 0x284, 0x10, 0xA8, 0x16C, 0x80, 0xFC, 0x16A8, 0x498, 0x60, 0xFC, 0x3E4, 0xF0, ...Array(16).fill(0xFF0), 0x290]) { const [l, d] = L.at(-1); L.push([n, Math.ceil((d + l + 4) / 256) * 256]); }
  assert.deepEqual([L.length, L[26][1], L[52][1], L[73][1], L[89][1]], [90, 0x18E00, 0x21100, 0x25F00, 0x35F00]);
  L.forEach(([n, d], i) => { const c = Buffer.alloc(8); c.writeUInt32LE(i, 0); c.writeUInt32LE(n, 4); h.update(c).update(s.subarray(d, d + n)); });
  const cab = s.slice(o, fin); cab.fill(0, 0x54, 0x74);
  return hex(0, 0x362C4) === hex(0xC5000, 0xC5000 + 0x362C4) && h.update(s.subarray(0x36200, 0x362C4)).digest('hex') === hex(o + 0x34, o + 0x54) && createHash('sha256').update(cab).digest('hex') === hex(o + 0x54, o + 0x74) && s.subarray(fin, o + 0x1FFF0).every(x => x === 0xFF);
}
test('boundless: la huella se calcula bien, también en los bordes', () => {
  for (const n of [0, 1, 55, 56, 63, 64, 119, 5000]) { const b = new Uint8Array(n).map((_, i) => i * 7 + n); assert.equal(Buffer.from(sha256(b)).toString('hex'), createHash('sha256').update(b).digest('hex'), n); }
  const b = new Uint8Array(200).map((_, i) => i); assert.deepEqual(sha256(b.subarray(0, 3), b.subarray(3, 130), b.subarray(130)), sha256(b));
});
test('boundless: premios en la partida, con lo suyo, y el juego la carga', () => {
  const s = partida(id, { equipo: [yo()], mochila: { 4: 5 }, formas: 3, johto: 0b101, vencidos: [1271] }), copia = s.slice(), p = abrirPartida(s, id);
  for (const [n, c] of [[4, 2], [639, 3], [1400, 7], [1424, 1], [1522, 1]]) p.objeto(n, c);
  p.dinero(500); const k = p.pokemon(DATOS, { especie: 1085, nivel: 50, objeto: 1400 }, 30), lejos = p.pokemon(DATOS, { especie: 710, nivel: 1 }, 30, undefined, 39 * 30 + 29); assert.deepEqual([k.caja, lejos.caja], [1, 40]);
  const z = p.cerrar(), a = analizarPartida(z, id); assert.equal(a.valida, true, a.motivo); assert.ok(laCarga(z)); assert.deepEqual(s, copia, 'la original no se toca');
  assert.deepEqual([a.dinero, a.mochila, a.medallas, bits(a.vencidos)], [3500, { 4: 7, 639: 3, 1400: 7, 1424: 1, 1522: 1 }, 2, [1271]], 'sus marcas siguen aunque la sección de las MT se haya metido delante');
  assert.deepEqual(a.cajas.map(m => [m.especie, m.habilidad, m.objeto, m.caja, m.hueco]), [[1085, 307, 1400, 1, 1], [710, 51, 0, 40, 30]]);
  assert.deepEqual(Object.keys(secciones(z, 0x80000)), ['EVNT', 'TMHM', 'RGNF', 'RGNV']); assert.deepEqual(abrirPartida(z, id).cerrar(), z, 'sin cambios queda igual');
  assert.deepEqual([p.tiene(1424), p.tiene(1425), p.tiene(1400)], [1, 0, 7]); assert.throws(() => p.objeto(1424, 1), NoSePuede); p.objeto(1424, 1, true);
  // Una partida nueva aún no tiene secciones, y de las dos copias de la partida puede que solo valga la segunda
  const n = abrirPartida(partida(id, { equipo: [yo()], nuevo: true }), id); n.objeto(1430, 1); const y = n.cerrar(); assert.ok(laCarga(y)); assert.deepEqual(analizarPartida(y, id).mochila, { 1430: 1 });
  const rota = z.slice(); rota.fill(7, 0x18E00, 0x19000); assert.equal(analizarPartida(rota, id).dinero, 3500); const r = abrirPartida(rota, id).cerrar(); assert.ok(laCarga(r)); assert.deepEqual(r, z);
  const sin = z.slice(); new DataView(sin.buffer).setUint32(0x80014, 9, true); assert.throws(() => abrirPartida(sin, id), NoSePuede);
});
test('boundless: el editor, con sus ataques, habilidades, objetos y MT', () => {
  const p = abrirPartida(partida(id, { equipo: [yo(), yo({ pid: 77, especie: 1 })], mts: [1024, 1178] }), id), [a] = p.lista(DATOS); assert.deepEqual([a.habilidad, p.bolsa().map(o => [o.n, o.bolsillo])], [307, [[1424, 2], [1578, 2]]]);
  const k = p.editar(DATOS, a.clave, { nivel: 60, ataques: [919, 33], objeto: 639, cual: 1 }), m = p.lista(DATOS).find(x => x.clave === k); assert.deepEqual([m.nivel, m.ataques, m.objeto, m.habilidad], [60, [919, 33, 0, 0], 639, 51], 'de una habilidad alta a una baja no queda nada de la otra');
  const o = p.editar(DATOS, k, { cual: 2 }); assert.equal(p.lista(DATOS)[0].habilidad, 310); assert.equal(analizarPartida(p.cerrar(), id).equipo[0].habilidad, 310);
  assert.throws(() => p.editar(DATOS, o, { ataques: [600] }), NoSePuede);
  p.ponObjeto(1424, 0); p.ponObjeto(1401, 1); p.ponObjeto(1426, 1); const z = p.cerrar(); assert.ok(laCarga(z)); assert.deepEqual(analizarPartida(z, id).mochila, { 1401: 1, 1426: 1, 1578: 1 }); assert.throws(() => p.ponObjeto(1426, 2), NoSePuede);
  const c = p.cambiar(DATOS, o, { especie: 1000 }, 30); assert.deepEqual([c.nivel, p.lista(DATOS)[0].especie, p.lista(DATOS)[0].objeto], [60, 1000, 639]);
});
test('boundless: qué se puede dar en él, y solo en él', () => {
  assert.equal(seEdita(id), true); assert.deepEqual([1, 639, 1400, 1424, 1401, 1578, 1376, 420].map(n => bolsilloDe(id, n)), [0, 0, 1, 2, null, null, null, null]); assert.deepEqual([bolsilloEditable(id, 1401), bolsilloEditable(id, 1578), maximoDe(id, 1424), maximoDe(id, 639)], [4, 2, 1, 999]);
  assert.equal(bolsilloDe('b2w2', 1424), null); assert.equal(deLista('mt', id).length, 95 + 99); assert.equal(deLista('mt', 'b2w2').length, 95);
  const falla = m => { throw new Error(m); }, da = especie => limpiarEfecto({ tipo: 'pokemon', especie }, id, DATOS, falla); assert.equal(da(1085).especie, 1085); assert.throws(() => da(1003), /portada/); assert.throws(() => da(685), /no existe/);
  assert.equal(porAdaptar({ tipo: 'objetos', objetos: [{ n: 1400, c: 1 }] }, id, id), null); assert.match(porAdaptar({ tipo: 'objetos', objetos: [{ n: 1400, c: 1 }] }, 'b2w2', id), /no se puede dar/);
  const salen = l => new Set(Array.from({ length: 1100 }, (_, i) => especieAlAzar(DATOS, 1, l, () => i / 1100))); for (const l of [true, false]) for (const n of [undefined, 1, 650, 700, 1003]) assert.ok(!salen(l).has(n), n); assert.ok(salen('solo').has(1085) && !salen(false).has(1085) && salen(false).has(710));
});
test('boundless: combate, medalla de Johto y habilidad en memoria', () => {
  const suc = [], r = new Rastreador({ propios: ['otro'], balls: true, emitir: (t, d) => suc.push([t, d]) }), est = { tiempo: 100, mapa: 0, x: 1, medallas: 255 }, otro = pokemon({ pid: 1, tid: 777, especie: 1000, gen: 5 }); let antes = null;
  const ram = (sin = false) => { const m = new Uint8Array(0x210000); general(m, 0x10000, id, { equipo: [yo()], ...est }); if (sin) m.fill(0, 0x208000); return m; };
  const paso = (n, bloque) => { for (let i = 0; i < n; i++) { est.tiempo++; const m = ram(); if (bloque) { m.set(otro, 0x60000); m.set(bloque, 0x70000); } const x = escanear(m, id, antes); antes = x.general || antes; r.leer(x); } };
  paso(4); assert.equal(antes.equipo[0].habilidad, 307);
  paso(8, rivalBW(1059, 400)); const c = suc.find(([t]) => t === 'combate')[1]; assert.deepEqual([c.entrenadores, c.rivales[0].especie], [[1059], 1000]);
  est.johto = 0b10000; est.mts = [1030]; paso(3); assert.deepEqual(antes.mochila, { 1430: 1 }); assert.deepEqual(suc.find(([t]) => t === 'medalla')[1].nuevas, [4]);
  // Al continuar, su bloque llega después que la partida: si está guardado se espera, o faltarían medallas de Johto. Si no lo está es que aún no existe
  for (const a of [null, antes]) { const x = escanear(ram(true), id, a, true); assert.deepEqual([x.general, x.ocupada], [null, true]); }
  const x = escanear(ram(true), id); assert.deepEqual([x.general.medallas, x.ocupada], [8, false]);
  const s = partida(id, { equipo: [yo()] }); assert.equal(analizarPartida(s, id).conBloque, true); assert.equal(analizarPartida(partida(id, { equipo: [yo()], nuevo: true }), id).conBloque, false); s.fill(0xFF, 0x80000, 0xC5000); assert.equal(analizarPartida(s, id).conBloque, false);
});
test('boundless: el level cap va por Teselia hasta Iris y por Johto hasta Lance', () => {
  const N = Object.fromEntries(JUEGOS[id].pasos.flat().map((n, i) => [n, 10 + i])), de = (insignias, o = {}, quienes) => topeDe(N, { perfil: id, insignias, ...o }, quienes)?.de ?? null, T = 0xFF000000, I = { primeraLiga: true };
  assert.deepEqual([de(0), de(T), de(T, {}, [341]), de(T, I), de(T | 0b10000, I), de(T | 0b110000, I), de(T | 0xFF, I), de(T | 0xFF, { ...I, liga: true })], [156, 345, 341, 1059, 1061, 1086, 1242, null]);
  assert.equal(de(T | 0xFF, I, [1243]), 1243); assert.equal(de(T | 0xFF, I, [1237]), 1237);
});
test('la RAM se encuentra aunque la ROM lleve el programa lejos del principio', () => {
  const rom = new Uint8Array(0x60000), v = new DataView(rom.buffer); for (let i = 0; i < CABECERA; i++) rom[i] = i * 7 + 1; v.setUint32(0x20, 0x50000, true); v.setUint32(0x28, 0x02004000, true); v.setUint32(0x2C, 0x4000, true); for (let i = 0; i < 0x4000; i++) rom[0x50000 + i] = i * 31 + 5;
  const monton = new Uint8Array(0x500000), base = 0x80000; monton.set(rom.subarray(0, CABECERA), base + 0x3FFE00); monton.set(rom.subarray(0x50000, 0x54000), base + 0x4000);
  assert.equal(buscarRam(monton, rom), base);
});
test('boundless: un Pokémon nuevo es de la línea de los de siempre de los que evoluciona', () => {
  const de = (...l) => l.map(numeroEspecie).map(lineaDe); assert.deepEqual(de('Sylveon', 'Annihilape', 'Clodsire', "Sirfetch'd"), de('Eevee', 'Mankey', 'Wooper', 'Farfetch’d'));
  assert.equal(new Set(de('Froakie', 'Frogadier', 'Greninja')).size, 1); assert.notEqual(...de('Froakie', 'Fletchling'));
});
