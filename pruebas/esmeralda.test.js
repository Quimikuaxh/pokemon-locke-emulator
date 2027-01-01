// Esmeralda, el primer juego de GBA: lo que en 3.ª generación va de otra forma. Los datos son inventados salvo donde se dice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { partida, pokemon, ram3 } from './fabrica.js';
import { analizarPartida, PERFILES, perfilPorCodigo } from '../docs/js/nucleo/partida.js';
import { escanear } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { abrirPartida, bolsilloEditable, NoSePuede } from '../docs/js/nucleo/premios.js';
import { aInterna, buscarRam3, cifrar3, deInterna, descifrar3, habilidadCon, objetoAlJuego, objetoDeJuego, sigueRam3, TAM_RAM3 } from '../docs/js/nucleo/gen3.js';
import { leerPokemon, nombreEspecie, nombreLugar, nombreObjeto } from '../docs/js/nucleo/pk.js';
import { ganadosEn, nombreEntrenador, nombreMedalla } from '../docs/js/nucleo/entrenadores.js';
import { codigoRom, consolaDe } from '../docs/js/nucleo/juegos/index.js';
import { topeDe } from '../docs/js/nucleo/tope.js';
import { LETRAS3 } from '../docs/js/nucleo/letras3.js';

const id = 'esm', P = PERFILES[id], mapaDe = (n, conPokemon = true) => P.zonas.findIndex((l, i) => nombreLugar(l, 3) === n && P.salvajes.has(i) === conPokemon);
const yo = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 255, lugar: 17, gen: 3, ...o });

test('esmeralda: se reconoce la ROM y su consola', () => {
  const rom = new Uint8Array(0x200); rom[3] = 0xEA; rom[0xB2] = 0x96; rom.set([...'BPES'].map(c => c.charCodeAt(0)), 0xAC); assert.equal(perfilPorCodigo(codigoRom(rom)), id);
  const ds = new Uint8Array(0x200); ds.set([...'IPKS'].map(c => c.charCodeAt(0)), 12); assert.equal(perfilPorCodigo(codigoRom(ds)), 'hgss');
  assert.deepEqual([consolaDe(id), consolaDe('hgss'), consolaDe(null)].map(c => [c.id, c.partida, c.xy]), [['gba', 0x20000, false], ['ds', 0x80000, true], ['ds', 0x80000, true]]);
});

test('esmeralda: especies y objetos pasan a los números de la web y vuelven', () => {
  for (let n = 1; n <= 386; n++) assert.equal(deInterna(aInterna(n)), n);
  assert.deepEqual([277, 280, 392, 411].map(n => nombreEspecie(deInterna(n))), ['Treecko', 'Torchic', 'Ralts', 'Chimecho']); assert.deepEqual([0, 260, 412].map(deInterna), [0, 0, 0]); assert.equal(aInterna(387), 0);
  const web = new Set(); for (let n = 1; n < 377; n++) { const w = objetoDeJuego(n); assert.equal(objetoAlJuego(w), n); assert.ok(!web.has(w), `${n} repetido`); web.add(w); }
  assert.deepEqual([4, 13, 68, 110, 133, 168, 200, 289, 339, 259].map(n => nombreObjeto(objetoDeJuego(n))), ['Poké Ball', 'Poción', 'Caramelo Raro', 'Pepita de Oro', 'Baya Zreza', 'Baya Lichi', 'Restos', 'MT01', 'MO01', 'Bici Carrera']);
  assert.equal(objetoAlJuego(450), 0);   // la bici de 4.ª generación no existe aquí
});

test('esmeralda: un Pokémon se descifra y se vuelve a cifrar igual, en los 24 órdenes', () => {
  for (let i = 0; i < 24; i++) {
    const m = yo({ pid: 0x5A000000 + i, objeto: 234, evs: [1, 2, 3, 4, 5, 6], ivs: 0x2AAAAAAA & 0x3FFFFFFF, cual: 1 }), c = descifrar3(m, 0); assert.deepEqual(cifrar3(c, m.slice(80)), m, `pid % 24 = ${i}`);
    const p = leerPokemon(m, 0, 3, true); assert.deepEqual([p.especie, p.objeto, p.ev, p.cual, p.lugar, p.nivel, p.ps, p.mote, p.deHuevo], [255, 234, [1, 2, 3, 4, 5, 6], 1, 17, 5, 20, '', false]);
    const roto = m.slice(); roto[40] ^= 1; assert.equal(descifrar3(roto, 0), null);
  }
  assert.equal(leerPokemon(yo({ nivelCaptura: 0 }), 0, 3, true).deHuevo, true);
});

test('esmeralda: el mote se distingue del nombre de la especie, y puede llevar espacios', () => {
  const con = (t, especie) => { const c = descifrar3(yo({ especie }), 0); [...t].forEach((l, i) => { c[0x48 + i * 2] = LETRAS3.indexOf(l); c[0x49 + i * 2] = 0; }); return leerPokemon(cifrar3(c, new Uint8Array([0, 0, 0, 0, 5, 0, 9, 0, 9, 0, ...Array(10).fill(0)])), 0, 3, true).mote; };
  assert.deepEqual([con('TORCHIC', 255), con('Mi pollo', 255), con('MR. MIME', 122), con('Ñandú', 255)], ['', 'Mi pollo', '', 'Ñandú']);
});

test('esmeralda: la habilidad depende de la ROM', () => {
  const m = leerPokemon(yo({ especie: 280, cual: 1 }), 0, 3, true), D = h => ({ especies: { 280: { h } } });
  assert.deepEqual([m.habilidad, habilidadCon(null, m), habilidadCon(D([5, 9]), m), habilidadCon(D([5, 0]), m)], [36, 36, 9, 5]);
  assert.equal(habilidadCon(D([5, 9]), { especie: 280, habilidad: 28 }), 28);   // en las demás generaciones la lleva el Pokémon
});

test('esmeralda: la partida, con sus dos copias', () => {
  const datos = { equipo: [yo()], cajas: [yo({ pid: 5, especie: 263 })], mochila: { 4: 5, 17: 3, 1259: 1 }, dinero: 45678, medallas: 0b10000011, tiempo: 7322, mapa: mapaDe('Ruta 102'), vencidos: [0, 265, 854], liga: true };
  const s = partida(id, datos, { contador: 3 }), a = analizarPartida(s, id); assert.equal(a.valida, true, a.motivo);
  assert.deepEqual([a.dinero, a.mochila, a.medallas, a.insignias, a.tiempo, nombreLugar(a.lugar, 3), a.hayPokemon, a.liga, a.cajas.length], [45678, { 4: 5, 17: 3, 1259: 1 }, 3, 0b10000011, 7322, 'Ruta 102', true, true, 1]);
  assert.deepEqual(ganadosEn(a).sort((x, y) => x - y), [265, 266, 272]);   // el primero por su marca, y los tres por su medalla
  // La más nueva manda, también cuando el contador da la vuelta. Si está a medias, vale la otra
  const dos = partida(id, { ...datos, dinero: 1 }, { copia: 1, contador: 4, previa: s }); assert.equal(analizarPartida(dos, id).dinero, 1);
  const rota = dos.slice(); rota[14 * 0x1000 + 0x200] ^= 1; assert.equal(analizarPartida(rota, id).dinero, 45678);
  assert.equal(analizarPartida(partida(id, { ...datos, dinero: 2 }, { copia: 1, contador: 0, previa: partida(id, datos, { contador: 0xFFFFFFFF }) }), id).dinero, 2);
  assert.deepEqual([analizarPartida(new Uint8Array(0x20000).fill(0xFF), id).motivo, analizarPartida(new Uint8Array(0x1000), id).motivo], ['vacia', 'tamaño']);
  const media = s.slice(); media[0x200] ^= 1; assert.equal(analizarPartida(media, id).motivo, 'a medio guardar');
});

test('esmeralda: escribir en la partida solo cambia la copia en uso', () => {
  const s = partida(id, { equipo: [yo()], mochila: { 17: 3 } }, { copia: 1, contador: 2, previa: partida(id, { equipo: [yo()], dinero: 7 }) }), p = abrirPartida(s, id);
  assert.deepEqual(p.cerrar(), s, 'sin tocar nada queda igual'); p.objeto(17, 96); p.ponObjeto(1259, 1); assert.throws(() => p.objeto(17, 1), NoSePuede);   // en la mochila caben 99
  const r = p.cerrar(); assert.deepEqual(analizarPartida(r, id).mochila, { 17: 99, 1259: 1 }); assert.deepEqual(r.subarray(0, 14 * 0x1000), s.subarray(0, 14 * 0x1000));
  assert.equal(bolsilloEditable(id, 450), null); assert.equal(bolsilloEditable(id, 1259), 7);
});

function juego(opciones = {}) {
  const suc = [], rutas = [], r = new Rastreador({ propios: ['otro'], balls: true, emitir: (t, d) => suc.push([t, d]), alLlegar: x => rutas.push(x), ...opciones }), est = { tiempo: 100, mapa: mapaDe('Villa Raíz', false), x: 3, equipo: [yo()], cajas: [] };
  const paso = (n = 1, combate = null) => { for (let i = 0; i < n; i++) { est.tiempo++; r.leer(escanear(ram3(id, est, { combate, sitio: est.tiempo % 32 * 4 }), id, r.ultimo)); } };
  return { suc, rutas, r, est, paso, tipos: () => suc.splice(0).map(([t, d]) => (d.resultado ? t + ':' + d.resultado : t)) };
}
const salvaje = (o = {}) => pokemon({ pid: 0x11223344, especie: 265, nivel: 3, lugar: 18, gen: 3, ...o });
test('esmeralda: salvaje, captura al equipo o a una caja, y ruta nueva', () => {
  const j = juego(); j.paso(3); assert.deepEqual([j.tipos(), nombreLugar(j.r.ultimo.lugar, 3)], [[], 'Villa Raíz']);
  j.est.mapa = mapaDe('Ruta 102'); j.paso(3); assert.deepEqual(j.rutas, ['Ruta 102']);
  j.paso(4, { tipo: 4, rival: [salvaje()] }); const [t, d] = j.suc[0]; assert.deepEqual([t, d.especie, d.nivel, d.primero, d.gen, nombreLugar(d.lugar, 3)], ['salvaje', 265, 3, true, 3, 'Ruta 102']); j.tipos();
  j.est.equipo = [yo(), salvaje()]; j.paso(3); assert.deepEqual(j.tipos(), ['captura']);
  const otro = salvaje({ pid: 0x55667788, especie: 263 }); j.paso(4, { tipo: 4, rival: [otro] }); j.est.cajas = [otro]; j.paso(3); assert.deepEqual(j.tipos(), ['salvaje', 'captura']);
  j.paso(3, { tipo: 4, rival: [salvaje({ pid: 9 })] }); j.paso(3, { tipo: 4, rival: [salvaje({ pid: 9, ps: 0 })] }); j.est.x++; j.paso(3); assert.deepEqual(j.tipos(), ['salvaje', 'no_capturado:debilitado']);
});
test('esmeralda: combates, muerte y medalla', () => {
  const j = juego(), petra = { tipo: 0xC, quienes: [265], rival: [pokemon({ pid: 7, tid: 12345, sid: 54321, especie: 74, nivel: 12, lugar: 12, gen: 3 })] };   // aunque salga con el mismo dueño, es de un entrenador
  j.paso(3); j.paso(4, petra); assert.deepEqual([j.suc[0][0], j.suc[0][1].entrenadores], ['combate', [265]]); j.tipos();
  j.est.equipo = [yo({ ps: 0 })]; j.paso(4, petra); j.est.equipo = [yo()]; j.est.x++; j.paso(4); assert.deepEqual(j.tipos(), ['muerte', 'combate_fin:perdido']);
  j.paso(4, petra); j.est.medallas = 1; j.est.vencidos = [265]; j.est.dinero = 9000; j.est.x++; j.paso(4);
  const m = j.suc.find(([t]) => t === 'medalla'); assert.deepEqual([m[1].total, m[1].nuevas.map(nombreMedalla)], [1, ['Medalla Piedra']]); assert.ok(j.tipos().includes('combate_fin:ganado'));
});
test('esmeralda: lo que no cuenta', () => {
  const j = juego(); j.paso(3);
  // El combate en el que Blasco enseña a capturar es con un equipo prestado
  j.paso(4, { tipo: 0x200, rival: [salvaje()] }); assert.deepEqual(j.tipos(), []);
  // Con Máximo de compañero, sus tres van en los últimos huecos del equipo
  const de = n => pokemon({ pid: 100 + n, tid: 61226, sid: 0, especie: 375, gen: 3 }); j.est.equipo = [yo(), yo({ pid: 3 }), yo({ pid: 4 }), de(1), de(2), de(3)];
  assert.equal(escanear(ram3(id, j.est, { combate: { tipo: 0x40804D, quienes: [601, 597], rival: [salvaje()] } }), id).general.equipo.length, 3);
  // Al volver al título la partida sigue en la memoria, sin el equipo
  assert.equal(escanear(ram3(id, j.est, { titulo: true }), id).general, null); assert.equal(escanear(new Uint8Array(TAM_RAM3), id).general, null);
  // Los rivales del Frente Batalla llevan otros números
  assert.deepEqual(escanear(ram3(id, { ...j.est, equipo: [yo()] }, { combate: { tipo: 0x108, quienes: [265], rival: [salvaje()] } }), id).rivales, []);
});

test('esmeralda: la memoria se encuentra dentro de la del emulador', () => {
  const monton = new Uint8Array(0x100000), ram = ram3(id, { equipo: [yo()] }); monton.set(ram, 0x5DB10); assert.equal(buscarRam3(monton), 0x5DB10); assert.equal(sigueRam3(monton, 0x5DB10), true);
  assert.equal(sigueRam3(monton, 0x5DB14), false); assert.equal(buscarRam3(new Uint8Array(0x100000)), -1);
});

test('esmeralda: el level cap, líder a líder, y después la liga', () => {
  const N = { 265: 15, 266: 19, 267: 24, 268: 29, 269: 31, 270: 33, 271: 42, 272: 46, 261: 49, 262: 51, 263: 53, 264: 55, 335: 58 }, t = (m, q) => topeDe(N, { perfil: id, insignias: m, liga: false }, q)?.nivel;   // los de su ROM
  assert.deepEqual([0, 1, 3, 7, 15, 31, 63, 127, 255].map(m => t(m)), [15, 19, 24, 29, 31, 33, 42, 46, 49]); assert.equal(t(255, [335]), 58); assert.equal(nombreEntrenador(271, id), 'Líder Vito y Leti');
});

test('esmeralda: los objetos que solo existen en GBA también salen en las listas de la administración', async () => {
  const { objetosDe } = await import('../docs/js/objetos.js'), l = objetosDe(id);
  assert.equal(l.get('carta naranja'), 1121); assert.equal(objetosDe('hgss').has('bici acrobática'), false); assert.equal(l.has('bici acrobática'), false);   // los clave no se regalan, pero sí se editan
  assert.equal(bolsilloEditable(id, 1272), 7); assert.equal(l.get('super ball'), 3); assert.equal(l.has('baya caquic'), true);
});
