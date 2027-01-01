// Boundless Black 2: un hack de Negro 2 con más Pokémon, más entrenadores, una segunda región y una partida del doble de tamaño.
import test from 'node:test';
import assert from 'node:assert/strict';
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
import { seEdita } from '../docs/js/nucleo/premios.js';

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
test('boundless: no se escribe en su partida', () => {
  assert.equal(seEdita(id), false); assert.match(porAdaptar({ tipo: 'objetos', objetos: [{ n: 1, c: 1 }] }, id, id), /solo funcionan los premios de vidas y de rutas/); assert.equal(porAdaptar({ tipo: 'vidas', n: 1 }, id, id), null);
});
test('boundless: combate, medalla de Johto y habilidad en memoria', () => {
  const suc = [], r = new Rastreador({ propios: ['otro'], balls: true, emitir: (t, d) => suc.push([t, d]) }), est = { tiempo: 100, mapa: 0, x: 1, medallas: 255 }, otro = pokemon({ pid: 1, tid: 777, especie: 1000, gen: 5 }); let antes = null;
  const ram = (sin = false) => { const m = new Uint8Array(0x90000); general(m, 0x10000, id, { equipo: [yo()], ext: 0x80002, ...est }); m.set(new TextEncoder().encode('RGNF\0RGNV'), 0x7000); if (sin) m.fill(0, 0x80000); return m; };
  const paso = (n, bloque) => { for (let i = 0; i < n; i++) { est.tiempo++; const m = ram(); if (bloque) { m.set(otro, 0x60000); m.set(bloque, 0x70000); } const x = escanear(m, id, antes); antes = x.general || antes; r.leer(x); } };
  paso(4); assert.equal(antes.ext, 0x80002); assert.equal(antes.equipo[0].habilidad, 307);
  paso(8, rivalBW(1059, 400)); const c = suc.find(([t]) => t === 'combate')[1]; assert.deepEqual([c.entrenadores, c.rivales[0].especie], [[1059], 1000]);
  est.johto = 0b10000; paso(3); assert.deepEqual(suc.find(([t]) => t === 'medalla')[1].nuevas, [4]);
  // Al continuar, su bloque llega después que la partida: si está guardado se espera, o faltarían medallas de Johto. Si no lo está es que aún no existe
  for (const a of [null, antes]) { const x = escanear(ram(true), id, a, true); assert.deepEqual([x.general, x.ocupada], [null, true]); }
  const x = escanear(ram(true), id); assert.deepEqual([x.general.medallas, x.ocupada], [8, false]);
  const s = partida(id, { equipo: [yo()] }); assert.equal(analizarPartida(s, id).conBloque, true); s.fill(0xFF, 0x80000, 0xC5000); assert.equal(analizarPartida(s, id).conBloque, false);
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
