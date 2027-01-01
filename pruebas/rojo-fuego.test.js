// Rojo Fuego y Verde Hoja: lo que no es igual que en Esmeralda. Los datos son inventados salvo donde se dice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { partida, pokemon, ram3 } from './fabrica.js';
import { analizarPartida, detectar, PERFILES, perfilPorCodigo } from '../docs/js/nucleo/partida.js';
import { escanear } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { abrirPartida, bolsilloDe, bolsilloEditable, maximoDe } from '../docs/js/nucleo/premios.js';
import { buscarRam3, descifrar3, sigueRam3 } from '../docs/js/nucleo/gen3.js';
import { nombreLugar, nombreObjeto } from '../docs/js/nucleo/pk.js';
import { ganadosEn, importante, nombreEntrenador, nombreMedalla } from '../docs/js/nucleo/entrenadores.js';
import { topeDe } from '../docs/js/nucleo/tope.js';
import { JUEGOS } from '../docs/js/nucleo/juegos/index.js';

const id = 'rfvh', P = PERFILES[id], mapaDe = (n, conPokemon = true) => P.zonas.findIndex((l, i) => nombreLugar(l, 3) === n && P.salvajes.has(i) === conPokemon);
const yo = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 1, lugar: 89, gen: 3, ...o }), salvaje = (o = {}) => pokemon({ pid: 0x11223344, especie: 10, nivel: 4, lugar: 127, gen: 3, ...o });

test('rojo fuego: se reconocen las dos ROM, y su partida no se confunde con la de Esmeralda', () => {
  assert.deepEqual(['BPRS', 'BPGS', 'BPES'].map(perfilPorCodigo), [id, id, 'esm']);
  const suya = partida(id, { equipo: [yo()] }), otra = partida('esm', { equipo: [yo()] }); assert.deepEqual([detectar(suya), detectar(otra)], [id, 'esm']);
  assert.deepEqual([analizarPartida(suya, 'esm').motivo, analizarPartida(otra, id).valida], ['suma', false]);
});

test('rojo fuego: la partida, con las medallas de Kanto', () => {
  const a = analizarPartida(partida(id, { equipo: [yo()], cajas: [yo({ pid: 5, especie: 16 })], mochila: { 1: 4, 17: 3, 1350: 1 }, dinero: 45678, medallas: 0b10000011, tiempo: 7322, mapa: mapaDe('Bosque Verde'), vencidos: [0, 326, 329, 742], liga: true }), id);
  assert.equal(a.valida, true, a.motivo);
  assert.deepEqual([a.dinero, a.mochila, a.medallas, a.insignias, a.tiempo, nombreLugar(a.lugar, 3), a.hayPokemon, a.liga, a.cajas.length], [45678, { 1: 4, 17: 3, 1350: 1 }, 3, 0b10000011 << 8, 7322, 'Bosque Verde', true, true, 1]);
  assert.deepEqual(ganadosEn(a).sort((x, y) => x - y), [329, 350, 414, 415]);   // el 326, el primer rival, queda marcado aunque gane él: su marca no da premio
  assert.deepEqual(JUEGOS[id].medallas.nombres, JUEGOS.hgss.medallas.nombres.slice(8));
  assert.deepEqual([nombreObjeto(1350), nombreEntrenador(326, id), nombreEntrenador(440, id), importante(326, 'esm')], ['Poké Flauta', 'Rival Azul', 'Campeón Azul', false]);
  assert.equal(nombreLugar(197, 3), 'Centro Comercial Azulona');
});

test('rojo fuego: escribir en la partida', () => {
  const s = partida(id, { equipo: [yo()], mochila: { 17: 3 } }, { copia: 1, contador: 2, previa: partida(id, { equipo: [yo()], dinero: 7 }) }), p = abrirPartida(s, id);
  assert.deepEqual(p.cerrar(), s, 'sin tocar nada queda igual');
  p.objeto(17, 500); p.objeto(4, 5); p.objeto(328, 1); p.objeto(149, 2); p.ponObjeto(1350, 1); const r = p.cerrar();   // aquí caben 999 de cada uno
  assert.deepEqual(analizarPartida(r, id).mochila, { 4: 5, 17: 503, 149: 2, 328: 1, 1350: 1 }); assert.deepEqual(r.subarray(0, 14 * 0x1000), s.subarray(0, 14 * 0x1000));
  assert.deepEqual([maximoDe(id, 17), bolsilloDe(id, 1350), bolsilloEditable(id, 1350), bolsilloEditable(id, 1375)], [999, null, 7, null]);   // los de Magma y el mapa viejo son de Esmeralda
});

function juego() {
  const suc = [], rutas = [], r = new Rastreador({ propios: ['otro'], balls: true, emitir: (t, d) => suc.push([t, d]), alLlegar: x => rutas.push(x) }), est = { tiempo: 100, mapa: mapaDe('Pueblo Paleta', false), x: 3, equipo: [yo()], cajas: [] };
  const paso = (n = 1, combate = null, mas = {}) => { for (let i = 0; i < n; i++) { if (!mas.titulo) est.tiempo++; r.leer(escanear(ram3(id, est, { combate, sitio: est.tiempo % 32 * 4, ...mas }), id, r.ultimo)); } };
  return { suc, rutas, r, est, paso, tipos: () => suc.splice(0).map(([t, d]) => (d.resultado ? t + ':' + d.resultado : t)) };
}
test('rojo fuego: salvaje, captura, líder y medalla', () => {
  const j = juego(); j.paso(3); j.est.mapa = mapaDe('Bosque Verde'); j.paso(3); assert.deepEqual(j.rutas, ['Bosque Verde']);
  j.paso(4, { tipo: 4, rival: [salvaje()] }); j.est.equipo = [yo(), salvaje()]; j.paso(3); assert.deepEqual(j.tipos(), ['salvaje', 'captura']);
  const brock = { tipo: 0xC, quienes: [414], rival: [pokemon({ pid: 7, tid: 1, especie: 74, nivel: 12, gen: 3 })] };
  j.paso(4, brock); assert.deepEqual(j.suc[0][1].entrenadores, [414]); j.est.medallas = 1; j.est.vencidos = [414]; j.est.dinero = 9000; j.est.x++; j.paso(4);
  assert.deepEqual(j.suc.find(([t]) => t === 'medalla')[1].nuevas.map(nombreMedalla), ['Medalla Roca']); assert.ok(j.tipos().includes('combate_fin:ganado'));
});
test('rojo fuego: perder el primer combate con el rival no es ganarlo, aunque el juego lo dé por vencido', () => {
  const j = juego(), azul = { tipo: 0x1C, quienes: [326], rival: [pokemon({ pid: 7, tid: 1, especie: 4, gen: 3 })] };
  j.paso(3); j.paso(4, azul); j.est.equipo = [yo({ ps: 0 })]; j.paso(4, azul); j.est.equipo = [yo()]; j.est.vencidos = [326]; j.paso(4); assert.deepEqual(j.tipos(), ['combate', 'muerte', 'combate_fin:perdido']);
});
test('rojo fuego: lo que no cuenta', () => {
  const j = juego(); j.est.mochila = { 4: 5 }; j.paso(3);
  for (const tipo of [0x204, 0x10004, 0x8004]) { j.paso(5, { tipo, rival: [salvaje()] }); assert.deepEqual(j.tipos(), [], tipo.toString(16)); }   // el anciano que enseña a capturar, la tele y un fantasma sin el Scope Silph
  j.paso(4, { tipo: 0xA004, rival: [salvaje()] }); assert.deepEqual(j.tipos(), ['salvaje']);   // con él sí se ve
  // Al continuar, el juego repasa lo último que se hizo: mueve al jugador y le vacía la mochila y parte del equipo
  const k = juego(); k.est.equipo = [yo(), yo({ pid: 9 })]; k.est.mochila = { 4: 5 }; k.paso(3); const antes = { ...k.est };
  Object.assign(k.est, { mochila: {}, equipo: [yo()], mapa: mapaDe('Ruta 1') }); k.paso(10, null, { resumen: true }); Object.assign(k.est, antes); k.paso(3); assert.deepEqual([k.tipos(), k.rutas], [[], []]);
  // En el título la partida ya está cargada con su equipo, pero no se está jugando
  assert.equal(escanear(ram3(id, k.est, { titulo: true }), id).general, null);
});

test('rojo fuego: la memoria se encuentra dentro de la del emulador', () => {
  const monton = new Uint8Array(0x100000); monton.set(ram3(id, { equipo: [yo()] }), 0x5DB10); assert.equal(buscarRam3(monton), 0x5DB10); assert.equal(sigueRam3(monton, 0x5DB10), true); assert.equal(sigueRam3(monton, 0x5DB14), false);
});

test('rojo fuego: el level cap, líder a líder, y después la liga hasta el Campeón', () => {
  const N = { 414: 14, 415: 21, 416: 24, 417: 29, 418: 43, 420: 43, 419: 47, 350: 50, 410: 54, 411: 56, 412: 58, 413: 60, 438: 63, 439: 63, 440: 63 }, t = (m, q, liga = false) => topeDe(N, { perfil: id, insignias: m << 8, liga }, q)?.nivel;   // los de su ROM
  assert.deepEqual([0, 1, 3, 7, 15, 31, 63, 127, 255].map(m => t(m)), [14, 21, 24, 29, 43, 43, 47, 50, 54]); assert.deepEqual([t(255, [439]), t(255, [], true)], [63, undefined]);
});

test('rojo fuego: uno nuevo lleva su juego de origen', async () => {
  const p = abrirPartida(partida(id, { equipo: [yo()] }), id), e = { c: 0, s: 127, a: 70, h: [65, 0], b: [45, 49, 49, 45, 65, 65], n: [1, 33], q: [0xBB] }, datos = { pp: Array(355).fill(35), especies: [null, e] };
  p.pokemon(datos, { especie: 1, nivel: 5 }); const b = p.cerrar(), a = analizarPartida(b, id); assert.equal(a.cajas.length, 1);
  const { juntar3 } = await import('../docs/js/nucleo/gen3.js'), c = descifrar3(juntar3(b, P).b, P.cajas); assert.equal((c[136 + 68 + 2] | c[136 + 68 + 3] << 8) >> 7 & 15, 4);
});
