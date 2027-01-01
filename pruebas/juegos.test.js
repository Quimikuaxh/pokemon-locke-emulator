// La ficha de cada juego (docs/js/nucleo/juegos/): completa, o con lo que falta marcado a null. Y lo de Negro 2/Blanco 2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { partida, pokemon, general, rivalBW } from './fabrica.js';
import { JUEGOS } from '../docs/js/nucleo/juegos/index.js';
import { analizarPartida, PERFILES, perfilPorCodigo } from '../docs/js/nucleo/partida.js';
import { escanear } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { nombreLugar, nombreObjeto } from '../docs/js/nucleo/pk.js';
import { ganadosEn, importante, medallaDe, numeroMedalla, nombreEntrenador, nombreMedalla } from '../docs/js/nucleo/entrenadores.js';
import { topeDe } from '../docs/js/nucleo/tope.js';
import { bolsilloEditable, nombresBolsillos } from '../docs/js/nucleo/premios.js';

const fichas = Object.entries(JUEGOS), claves = o => Object.keys(o).sort();
test('fichas: todas tienen lo mismo, y lo que un juego no tiene va a null', () => {
  const partes = { rom: null, mochila: null, medallas: null };
  for (const [id, j] of fichas) {
    assert.deepEqual(claves(j), claves(JUEGOS.hgss).concat(j.gen === 5 ? 'clases' : []).sort(), id);
    for (const [k, v] of Object.entries(j)) assert.notEqual(v, undefined, `${id}.${k}`);
    for (const p in partes) if (j[p]) { partes[p] ??= claves(j[p]); assert.deepEqual(claves(j[p]), partes[p], `${id}.${p}`); }
  }
  for (const gen of [3, 4, 5]) { const l = fichas.filter(([, j]) => j.gen === gen).map(([id, j]) => [id, claves(j.partida).join()]); for (const [id, k] of l) assert.equal(k, l[0][1], `${id}.partida`); }
});
test('fichas: los números cuadran entre sí', () => {
  const codigos = fichas.flatMap(([, j]) => j.codigos), medallas = new Map(); assert.equal(new Set(codigos).size, codigos.length);
  for (const [id, j] of fichas) {
    assert.ok(j.rutas.length > 400); for (const m of j.salvajes || []) assert.ok(j.rutas[m] !== undefined, `${id}: mapa ${m}`);
    if (!j.entrenadores) { assert.equal(j.pasos, null, id); continue; }
    const ns = j.entrenadores.flatMap(([, , ...n]) => n); assert.equal(new Set(ns).size, ns.length, id + ': número repetido');
    for (const n of ns) assert.ok(n < j.vencidos[1], `${id}: ${n}`);
    for (const n of [...j.pasos.flat(), ...j.medallas.de.filter(Boolean), ...Object.keys(j.medallas.comparten).map(Number)]) assert.ok(importante(n, id), `${id}: ${n} no está en la lista`);
    assert.equal(j.medallas.nombres.length, j.medallas.de.length); assert.equal(j.medallas.de.length, j.partida.medallasMax);
    // Las de Kanto valen para HeartGold/SoulSilver y Rojo Fuego/Verde Hoja: un sitio solo se repite si es la misma medalla
    j.medallas.nombres.forEach((n, i) => { const b = numeroMedalla(j.medallas, i); assert.equal(medallas.get(b) ?? n, n, `${id}: medalla ${b}`); medallas.set(b, n); });
    // `insignias` lleva solo las de un juego y JavaScript cuenta los bits de 32 en 32: caben mientras no caigan dos en el mismo ni un grupo de 8 salte de una vuelta a otra
    assert.equal(new Set(j.medallas.nombres.map((_, i) => numeroMedalla(j.medallas, i) & 31)).size, j.medallas.nombres.length, id); for (const n of [j.medallas.primera, j.medallas.segunda]) if (n !== null) assert.equal(n >> 5, n + 7 >> 5, id);
    assert.equal(j.medallas.segunda === null, j.medallas.nombres.length === 8, id);
    if (j.mochila) { const bolsillos = Object.keys({ ...j.mochila.premios, ...j.mochila.editor }); for (const b of bolsillos) assert.ok(j.mochila.nombres[b] && j.mochila.bolsillos[b], `${id}: bolsillo ${b}`); }
  }
});

const id = 'b2w2', P = PERFILES[id], mapaDe = n => P.zonas.findIndex((l, i) => nombreLugar(l, 5, id) === n && P.salvajes.has(i)), yo = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 495, lugar: 5, gen: 5, ...o });
test('negro 2: la partida', () => {
  assert.deepEqual(['IREO', 'IRDO', 'IRBO'].map(perfilPorCodigo), ['b2w2', 'b2w2', 'bw']);
  const a = analizarPartida(partida(id, { equipo: [yo()], mochila: { 4: 5, 638: 1 }, vencidos: [0, 156, 813], dinero: 777, medallas: 0b10000001, mapa: mapaDe('Ruta 19') }), id);
  assert.equal(a.valida, true, a.motivo); assert.deepEqual([a.perfil, a.dinero, a.medallas, a.mochila, nombreLugar(a.lugar, 5, id), a.hayPokemon], [id, 777, 2, { 4: 5, 638: 1 }, 'Ruta 19', true]);
  assert.deepEqual([0, 1, 156, 812, 813].map(n => a.vencidos[n >> 3] >> (n & 7) & 1), [1, 0, 1, 0, 1]);
  assert.deepEqual(ganadosEn(a).sort((x, y) => x - y), [156, 160, 813]);   // la octava medalla usa el bit del signo
});
test('negro 2: la marca de vencido cae donde la pone el juego', () => {
  // Visto en el juego: al ganar a la entrenadora 165, en la Ruta 20, se pone el bit 1685 de las marcas
  const s = partida(id, { equipo: [yo()] }), o = 0x2025E * 8 + 1685; s[o >> 3] |= 1 << (o & 7); const { vencidos: v } = analizarPartida(s, id);
  assert.deepEqual(Array.from({ length: 814 }, (_, n) => n).filter(n => v[n >> 3] >> (n & 7) & 1), [165]);
});
test('negro 2: los números y los lugares son los de su juego', () => {
  assert.deepEqual([156, 160, 341, 161, 11].map(n => nombreEntrenador(n, id)), ['Líder Cheren', 'Líder Ciprián', 'Campeona Iris', 'Rival Matís', 'Entrenador n.º 11']);
  assert.deepEqual([nombreEntrenador(156, 'bw'), nombreEntrenador(11, 'bw')], ['Entrenador n.º 156', 'Líder Zeo']);
  assert.deepEqual([medallaDe(156, id), medallaDe(771, id), medallaDe(341, id)].map(n => n === null ? n : nombreMedalla(n)), ['Medalla Base', 'Medalla Ola', null]);
  assert.notEqual(nombreLugar(36, 5, 'bw'), nombreLugar(36, 5, id)); assert.equal(nombreLugar(36, 5, 'bw'), nombreLugar(84, 5, 'bw'));
  assert.equal(nombreObjeto(638), 'Espejo Veraz'); assert.equal(nombresBolsillos(id)[bolsilloEditable(id, 638)], 'Objetos clave'); assert.equal(bolsilloEditable('bw', 638), null);
});
test('negro 2: rival del combate, medalla y ruta nueva', () => {
  const suc = [], rutas = [], r = new Rastreador({ propios: ['otro'], balls: true, emitir: (t, d) => suc.push([t, d]), alLlegar: x => rutas.push(x) }), est = { tiempo: 100, mapa: 0, x: 1 }, otro = pokemon({ pid: 1, tid: 777, especie: 504, gen: 5 });
  const paso = (n, otros = [], bloque) => { for (let i = 0; i < n; i++) { est.tiempo++; const ram = new Uint8Array(0x60000); general(ram, 0x10000, id, { equipo: [yo()], ...est }); otros.forEach((m, k) => ram.set(m, 0x40000 + k * 0x400)); if (bloque) ram.set(bloque, 0x50000); r.leer(escanear(ram, id)); } };
  paso(2); est.mapa = mapaDe('Ruta 19'); paso(3); assert.deepEqual(rutas, ['Ruta 19']);
  paso(8, [otro], rivalBW(771, 200)); assert.deepEqual(suc.find(([t]) => t === 'combate')[1].entrenadores, [771]);   // por encima de los 616 entrenadores y las 105 clases de Negro
  est.dinero = 9000; est.medallas = 0x80; paso(3, [otro], rivalBW(771, 200, true)); est.x++; paso(1);
  assert.deepEqual(suc.find(([t]) => t === 'combate_fin')[1].resultado, 'ganado'); assert.deepEqual(suc.find(([t]) => t === 'medalla')[1].nuevas.map(nombreMedalla), ['Medalla Ola']);
});
test('negro 2: el level cap se queda en el de Ghechis hasta la liga', () => {
  const N = { 156: 13, 157: 18, 154: 24, 153: 30, 158: 33, 155: 39, 159: 48, 160: 51, 344: 52, 345: 52, 38: 58, 39: 58, 40: 58, 41: 58, 341: 59 }, t = (m, quienes, liga = false) => topeDe(N, { perfil: id, insignias: m << 24, liga }, quienes);
  assert.deepEqual([0, 1, 3, 7, 15, 31, 63, 127, 255].map(m => t(m).nivel), [13, 18, 24, 30, 33, 39, 48, 51, 52]);
  assert.deepEqual([t(255, [38]).nivel, t(255, [341]).nivel, t(255, [], true)], [58, 59, null]);
});
