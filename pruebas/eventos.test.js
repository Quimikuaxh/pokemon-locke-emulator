import test from 'node:test'; import assert from 'node:assert/strict';
import { pokemon, general, partida, rivalBW, rivalHGSS, enUso } from './fabrica.js';
import { analizarPartida, PERFILES } from '../docs/js/nucleo/partida.js';
import { escanear } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { nombreObjeto, nombreLugar, esBall } from '../docs/js/nucleo/pk.js';
import { nombreEntrenador, cargoEntrenador, nombreMedalla, PUESTO } from '../docs/js/nucleo/entrenadores.js';

const mio = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 155, lugar: 5, ...o });
const rival = (pid, o = {}) => pokemon({ pid, tid: 777, especie: 16, nivel: 9, ...o });
/** Una partida de HeartGold que avanza lectura a lectura. */
function juego(opciones = {}) {
  const suc = [], r = new Rastreador({ propios: ['otro'], emitir: (t, d) => suc.push([t, d]), ...opciones }), est = { tiempo: 100, mapa: 5, x: 3, y: 3 };
  const paso = (n = 1, otros = [], equipo = [mio()]) => { for (let i = 0; i < n; i++) { est.tiempo++; const ram = new Uint8Array(0x60000); general(ram, 0x10000, 'hgss', { equipo, ...est }); otros.forEach((m, k) => ram.set(m, 0x40000 + k * 0x400)); r.leer(escanear(ram, 'hgss')); } };
  return { suc, r, est, paso, tipos: () => suc.splice(0).map(([t, d]) => (d.resultado ? t + ':' + d.resultado : t)) };
}

test('inicial: el primer Pokémon, una vez, y otra vez si se reinicia antes de guardar', () => {
  const j = juego({ propios: [] });
  j.paso(3); assert.equal(j.suc[0][1].especie, 155); assert.deepEqual(j.tipos(), ['inicial']);
  j.est.tiempo = 10; j.paso(3, [], [mio({ pid: 0x5555, especie: 158 })]);
  assert.equal(j.suc.at(-1)[1].especie, 158); assert.deepEqual(j.tipos(), ['reinicio', 'inicial']);
  const k = juego(); k.paso(3); assert.deepEqual(k.tipos(), []);
});

test('combate: se sabe a quién se ha ganado', () => {
  const j = juego({ balls: true }); j.est.vencidos = [5]; j.paso(2);
  j.paso(8, [rival(1), rival(2, { especie: 17, nivel: 13, tid: 888 })]);
  assert.deepEqual(j.suc[0][1].rivales, [{ especie: 16, nivel: 9 }, { especie: 17, nivel: 13 }]); assert.deepEqual(j.tipos(), ['combate']);
  j.paso(3, [rival(1, { ps: 0 }), rival(2, { ps: 0, tid: 888 })]); assert.deepEqual(j.tipos(), []);
  j.est.vencidos = [5, 20]; j.paso(1);
  assert.deepEqual(j.suc[0][1].entrenadores, [20]); assert.deepEqual(j.tipos(), ['combate_fin:ganado']);
  // Los restos en la memoria no son otro combate
  j.est.x++; j.paso(5, [rival(1), rival(2, { tid: 888 })]); assert.deepEqual(j.tipos(), []);
});

test('combate: perdido, sin saberse, reiniciado y cerrado', () => {
  const j = juego({ balls: true }); j.paso(2);
  j.paso(8, [rival(1)]); j.paso(3, [rival(1)], [mio({ ps: 0 })]); j.est.x++; j.paso(1);
  assert.deepEqual(j.tipos().filter(t => t !== 'muerte'), ['combate', 'combate_fin:perdido']);
  j.paso(8, [rival(3)]); j.est.x++; j.paso(1); assert.deepEqual(j.tipos(), ['combate', 'combate_fin:terminado']);
  j.paso(8, [rival(4)]); j.est.tiempo = 5; j.paso(1); assert.deepEqual(j.tipos(), ['combate', 'reinicio', 'combate_fin:reinicio']);
  j.paso(8, [rival(6)]); j.r.terminar(); assert.deepEqual(j.tipos(), ['combate', 'combate_fin:cierre']);
});

test('combate: en HeartGold se sabe contra quién desde el principio, también si se pierde', () => {
  const j = juego({ balls: true }); j.paso(2);
  j.paso(8, [rival(1), rivalHGSS(62, 409)]); assert.deepEqual(j.suc[0][1].entrenadores, [62, 409]);
  j.paso(3, [rival(1), rivalHGSS(62, 409)], [mio({ ps: 0 })]); j.est.x++; j.paso(1);
  assert.deepEqual(j.suc.at(-1), ['combate_fin', { resultado: 'perdido', entrenadores: [62, 409], lugar: j.r.ultimo.lugar }]); j.tipos();
  j.paso(8, [rival(2), rivalHGSS(20)]); assert.deepEqual(j.suc[0][1].entrenadores, [20]); j.est.x++; j.paso(1); j.tipos();
  j.paso(8, [rival(3), rivalHGSS(20, 0, 0)]); assert.equal('entrenadores' in j.suc[0][1], false);   // no es un combate contra entrenador
});

test('combate: al soltar el juego el bloque se da por acabado sin esperar a que el jugador se mueva', () => {
  // Pegaso en Sacred Gold: sus Pokémon siguen en memoria y el juego no le pone la marca de vencido
  const j = juego({ balls: true }), k = { ps: 0 }; j.paso(2); j.paso(8, [rival(1), rival(2), rivalHGSS(20)]); assert.deepEqual(j.tipos(), ['combate']);
  j.paso(8, [rival(1, k), rival(2, k), rivalHGSS(20)]); assert.deepEqual(j.tipos(), []);   // el combate sigue en pantalla
  j.paso(8, [rival(1, k), rival(2, k)]); assert.deepEqual(j.suc[0], ['combate_fin', { resultado: 'ganado', entrenadores: [20], lugar: j.r.ultimo.lugar }]); assert.deepEqual(j.tipos(), ['combate_fin:ganado']);
  j.est.vencidos = [20]; j.paso(3, [rival(1, k), rival(2, k)]); j.est.x++; j.paso(3, [rival(1, k), rival(2, k)]); assert.deepEqual(j.tipos(), []);   // la marca que llega después no lo repite
  // Mento: el bloque se queda en memoria, pero el juego ya ha pagado el premio
  const m = juego({ balls: true }); m.paso(2); m.paso(8, [rival(1), rivalHGSS(245)]); m.tipos();
  m.paso(6, [rival(1, k), rivalHGSS(245)]); assert.deepEqual(m.tipos(), []);
  m.est.dinero = 9600; m.paso(4, [rival(1, k), rivalHGSS(245)]); assert.deepEqual(m.suc[0], ['combate_fin', { resultado: 'ganado', entrenadores: [245], lugar: m.r.ultimo.lugar }]); assert.deepEqual(m.tipos(), ['combate_fin:ganado']);
  m.paso(6, [rival(1, k), rivalHGSS(245)]); m.est.x++; m.paso(3, [rival(1, k), rivalHGSS(245)]); assert.deepEqual(m.tipos(), []);
  // Perdido, igual. Y sin resultado claro se espera, por si el bloque solo ha dejado de leerse
  const p = juego({ balls: true }); p.paso(2); p.paso(8, [rival(1), rivalHGSS(20)]); p.paso(3, [rival(1), rivalHGSS(20)], [mio({ ps: 0 })]); p.tipos(); p.paso(4, [rival(1)], [mio({ ps: 0 })]); assert.deepEqual(p.tipos(), ['combate_fin:perdido']);
  const q = juego({ balls: true }); q.paso(2); q.paso(8, [rival(1), rivalHGSS(20)]); q.tipos(); q.paso(8, [rival(1)]); assert.deepEqual(q.tipos(), []);
});

test('combate: el equipo rival que aparece poco a poco es un solo combate', () => {
  const j = juego({ balls: true }); j.paso(2);
  j.paso(1, [rival(1)]); j.paso(4, [rival(1), rival(2)]); assert.equal(j.suc[0][1].rivales.length, 2); assert.deepEqual(j.tipos(), ['combate']);
  const k = juego({ balls: true }); k.paso(2);
  k.paso(4, [rival(3), rivalHGSS(20)]); k.paso(4, [rival(3), rivalHGSS(20), rival(4)]); assert.deepEqual(k.tipos(), ['combate']);
});

test('el Pokémon de muestra de la ficha de la Pokédex no es un combate', () => {
  const j = juego({ balls: true }); j.paso(2); j.paso(8, [pokemon({ pid: 10, tid: 0, sid: 0, especie: 19 })]); assert.deepEqual(j.tipos(), []);
});

test('un Pokémon del equipo descifrado mientras el juego lo usa no corta la lectura', () => {
  const j = juego(), dos = mio({ pid: 0x77, especie: 16 }); j.paso(2);
  j.paso(12, [], [enUso(mio())]); j.paso(12, [], [enUso(mio()), dos]); j.paso(12, [], [mio(), enUso(dos)]);
  assert.equal(j.r.ultimo.equipo.length, 2); assert.equal(j.r.ultimo.equipo[1].especie, 16); assert.ok(!j.tipos().includes('reinicio'));
  // Y si pilla el cifrado a medias no se puede leer, pero la partida sigue ahí
  const ram = new Uint8Array(0x60000), roto = mio(); roto[20] ^= 255; general(ram, 0x10000, 'hgss', { equipo: [roto, dos], ...j.est }); j.suc.splice(0);
  const lee = () => { for (let i = 0; i < 12; i++) j.r.leer(escanear(ram, 'hgss', j.r.ultimo)); return j.tipos(); };
  assert.equal(escanear(ram, 'hgss').general, null); assert.deepEqual(lee(), []);
  ram.fill(0); assert.deepEqual(lee(), ['reinicio']);
  // En el .sav no se admite
  assert.equal(analizarPartida(partida('hgss', { equipo: [enUso(mio())] })).valida, false);
});

test('en pausa con la partida a medio cifrar no se da por buena la copia vieja, por mucho que dure', () => {
  const suc = [], r = new Rastreador({ propios: ['otro'], emitir: t => suc.push(t) }); let antes = null;
  const lee = (tiempo, medias) => {
    const ram = new Uint8Array(0x80000); general(ram, 0x10000, 'hgss', { equipo: [mio(), mio({ pid: 0x5555 })], tiempo }); general(ram, 0x40000, 'hgss', { equipo: [mio(), mio({ pid: 0x5555 })], tiempo: 100 });
    if (medias) ram.fill(0, 0x10000 + 0x98 + 0x60, 0x10000 + 0x98 + 0x88);
    const x = escanear(ram, 'hgss', antes); antes = x.general || antes; r.leer(x); return x;
  };
  assert.equal(lee(500).general.tiempo, 500);
  for (let i = 0; i < 30; i++) { const x = lee(501, true); assert.equal(x.general, null); assert.equal(x.ocupada, true); }
  assert.equal(lee(502).general.tiempo, 502); assert.equal(r.ultimo.tiempo, 502); assert.ok(!suc.includes('reinicio'));
});

test('una copia vieja de la partida en la memoria no es un reinicio', () => {
  const j = juego({ balls: true }); j.paso(3); j.suc.splice(0);
  const vieja = new Uint8Array(0x60000); general(vieja, 0x20000, 'hgss', { equipo: [mio()], ...j.est, tiempo: 50 });
  for (let i = 0; i < 5; i++) j.r.leer(escanear(vieja, 'hgss')); j.paso(2); assert.deepEqual(j.tipos(), []);
  for (let i = 0; i < 12; i++) j.r.leer(escanear(vieja, 'hgss')); assert.deepEqual(j.tipos(), ['reinicio']);   // si se queda, sí
});

test('uno revivido no vuelve a morir por la copia anterior del cartucho, y si cae de verdad sí', () => {
  const suc = [], lee = (tiempo, ps, viva = true) => {
    const ram = new Uint8Array(0x80000), g = (base, t, vida) => general(ram, base, 'hgss', { equipo: [mio(), mio({ pid: 0x77, especie: 19, ps: vida })], tiempo: t, mapa: 5, mochila: t < 500 ? {} : { 17: 3 } });
    g(0x40000, 400, 0); if (viva) { g(0x60000, 1077, 18); g(0x10000, tiempo, ps); } r.leer(escanear(ram, 'hgss'));
  };
  const r = new Rastreador({ propios: ['otro'], balls: true, desde: { tid: 12345, sid: 54321, tiempo: 1077 }, emitir: (t, d) => suc.push([t, d.especie ?? d.objeto]) });
  for (let i = 0; i < 3; i++) lee(0, 0, false);   // al arrancar puede verse sola la anterior
  for (let i = 0; i < 8; i++) lee(1077 + i, 18); assert.deepEqual(suc, []); assert.equal(r.ultimo.tiempo, 1084);
  for (let i = 0; i < 3; i++) lee(1090 + i, 0); assert.deepEqual(suc, [['muerte', 19]]);
});

test('tras los créditos de la liga el juego se reinicia solo y no se apunta', () => {
  const salon = (o = {}) => { const j = juego({ balls: true }); Object.assign(j.est, { tiempo: 1485, mapa: 306, liga: true, dinero: 28200, ...o }); j.paso(3); j.est.tiempo = 1676; j.paso(3); j.tipos(); return j; };
  let j = salon(); j.est.tiempo = 1485; j.paso(20); j.est.mapa = 64; j.paso(5); assert.deepEqual(j.tipos(), []); assert.equal(j.r.ultimo.tiempo, 1510);
  j.est.tiempo = 900; j.paso(3); assert.deepEqual(j.tipos(), ['reinicio']);   // los de después, sí
  j = salon(); Object.assign(j.est, { tiempo: 1200, mapa: 305, dinero: 16200, liga: false }); j.paso(3); assert.deepEqual(j.tipos(), ['reinicio']);   // allí, antes de guardar
  j = salon(); Object.assign(j.est, { tiempo: 1200, mapa: 305, dinero: 16200 }); j.paso(3); assert.deepEqual(j.tipos(), ['reinicio']);   // lo mismo en una segunda liga
  j = salon({ mapa: 5 }); j.est.tiempo = 1485; j.paso(3); assert.deepEqual(j.tipos(), ['reinicio']);
});

test('vencidos sin combate a la vista: solo los importantes', () => {
  const j = juego({ balls: true }); j.paso(2); j.est.vencidos = [100, 101, 102]; j.paso(2); assert.deepEqual(j.tipos(), []);
  j.est.vencidos = [100, 101, 102, 21]; j.paso(2); assert.deepEqual(j.suc[0][1].entrenadores, [21]);
});

test('objetos: encontrados, comprados, y nada al gastarlos o quitárselos a un Pokémon', () => {
  const j = juego(); j.est.mochila = { 17: 2 }; j.paso(3); assert.deepEqual(j.tipos(), []);
  j.est.mochila = { 17: 3 }; j.paso(3); assert.deepEqual(j.suc.splice(0), [['objeto', { objeto: 17, cantidad: 1, comprado: false, lugar: j.r.ultimo.lugar }]]);
  j.est.mochila = { 17: 1 }; j.paso(3); assert.deepEqual(j.tipos(), []);
  j.est.mochila = { 17: 6 }; j.est.dinero = 1500; j.paso(3); assert.equal(j.suc[0][1].comprado, true); assert.equal(j.suc[0][1].cantidad, 5); j.tipos();
  // Lo lleva puesto y se le quita: no es nuevo
  j.est.mochila = { 17: 5 }; j.paso(3, [], [mio({ objeto: 17 })]); j.est.mochila = { 17: 6 }; j.paso(3); assert.deepEqual(j.tipos(), []);
  // Una lectura suelta, o una mochila sin sentido, no cuentan
  j.est.mochila = { 17: 9 }; j.paso(1); j.est.mochila = { 17: 6 }; j.paso(3); assert.deepEqual(j.tipos(), []);
  j.est.mochila = { 17: 6, 9999: 1 }; j.paso(3); j.est.mochila = { 17: 6 }; j.paso(3); assert.deepEqual(j.tipos(), []);
  // Al reiniciar se vuelve a la mochila de antes, y eso no es encontrar nada
  j.est.mochila = { 17: 9 }; j.est.tiempo = 5; j.paso(3); assert.deepEqual(j.tipos(), ['reinicio']);
});

test('primeras Poké Balls: solo una vez', () => {
  const j = juego(); j.paso(3); j.est.mochila = { 4: 5 }; j.paso(3); j.est.mochila = { 4: 6 }; j.paso(3);
  assert.deepEqual(j.tipos(), ['poke_balls', 'objeto', 'objeto']);
  const k = juego({ balls: true }); k.est.mochila = { 4: 5 }; k.paso(3); assert.deepEqual(k.tipos(), []);
});

test('mochila y vencidos se leen igual del .sav', () => {
  const a = analizarPartida(partida('hgss', { equipo: [mio()], mochila: { 4: 5, 328: 1 }, vencidos: [20, 737], dinero: 777 }));
  assert.deepEqual(a.mochila, { 4: 5, 328: 1 }); assert.equal(a.dinero, 777);
  assert.deepEqual([20, 21, 737].map(n => a.vencidos[n >> 3] >> (n & 7) & 1), [1, 0, 1]);
});
test('nombres de objetos y entrenadores', () => {
  assert.equal(nombreObjeto(4), 'Poké Ball'); assert.ok(esBall(492) && !esBall(17));
  assert.equal(nombreEntrenador(20, 'hgss'), 'Líder Pegaso'); assert.equal(cargoEntrenador(713, 'hgss'), 'Líder'); assert.equal(nombreEntrenador(100, 'hgss'), 'Entrenador n.º 100');
});

/* ── Rutas ── */
const { zonas, salvajes } = PERFILES.hgss, mapaDe = n => zonas.findIndex((l, i) => nombreLugar(l, 4) === n && salvajes.has(i));
const R29 = mapaDe('Ruta 29'), R30 = mapaDe('Ruta 30'), PUEBLO = zonas.findIndex(l => nombreLugar(l, 4) === 'Pueblo Primavera');
const salvaje = (pid, o = {}) => pokemon({ pid, especie: 16, nivel: 3, ...o });
function viaje(opciones) { const rutas = []; return { ...juego({ alLlegar: r => rutas.push(r), ...opciones }), rutas: () => rutas.splice(0) }; }

test('rutas: avisa al llegar, una vez, y no en los pueblos ni sin Poké Balls', () => {
  const j = viaje(); j.est.mapa = R29; j.paso(5); assert.deepEqual(j.rutas(), []);
  j.paso(8, [salvaje(1)]); j.est.x++; j.paso(2); assert.equal(j.suc[0][1].primero, undefined);
  j.est.mochila = { 4: 5 }; j.paso(3); assert.deepEqual(j.rutas(), ['Ruta 29']);   // las consigue estando en la ruta
  j.est.mapa = PUEBLO; j.paso(3); j.est.mapa = R30; j.paso(1); assert.deepEqual(j.rutas(), []);
  j.paso(3); assert.deepEqual(j.rutas(), ['Ruta 30']); j.est.mapa = R29; j.paso(3); assert.deepEqual(j.rutas(), []);
});
test('rutas: solo el primer salvaje con Poké Balls gasta la ruta, también si se reinicia', () => {
  const j = viaje({ balls: true, rutas: ['Ruta 30'] }), primeros = () => j.suc.splice(0).filter(x => x[0] === 'salvaje').map(x => !!x[1].primero);
  j.est.mapa = R30; j.paso(3); assert.deepEqual(j.rutas(), []);
  j.est.mapa = R29; j.paso(1, [salvaje(1)]); j.paso(8, [salvaje(1)]); assert.deepEqual(j.rutas(), []);
  j.est.x++; j.paso(1); j.paso(8, [salvaje(2)]); assert.deepEqual(primeros(), [true, false]);
  j.est.tiempo = 5; j.est.x++; j.paso(3); j.paso(8, [salvaje(3)]); assert.deepEqual(primeros(), [false]); assert.deepEqual(j.rutas(), []);
});

test('rutas: un repetido no gasta la ruta salvo que se capture; el variocolor siempre vale', () => {
  const j = viaje({ balls: true, especies: [18] }); j.est.mapa = R29; j.paso(3); assert.deepEqual(j.rutas(), ['Ruta 29']);   // ya tuvo un Pidgeot
  const marcas = () => j.suc.splice(0).filter(x => ['salvaje', 'captura'].includes(x[0])).map(([t, d]) => t + ['primero', 'repetido', 'fuera'].filter(k => d[k]).map(k => ':' + k).join(''));
  const ver = (pid, o, atrapa) => { const s = salvaje(pid, o); j.paso(8, [s]); if (atrapa) j.paso(4, [salvaje(pid, { ...o, lugar: 177 })]); j.est.x++; j.paso(3); return marcas(); };
  assert.deepEqual(ver(1), ['salvaje:repetido']);
  assert.deepEqual(ver(2, { especie: 19 }), ['salvaje:primero']);                    // Rattata: el primero que cuenta
  assert.deepEqual(ver(3, { especie: 161 }, true), ['salvaje', 'captura:fuera']);
  const brilla = 12345 ^ 54321;                                                       // pid que hace variocolor a los del jugador
  assert.deepEqual(ver(brilla, { especie: 163 }, true), ['salvaje', 'captura']);
  j.est.mapa = R30; j.paso(3); assert.deepEqual(ver(4, { especie: 17 }, true), ['salvaje:repetido', 'captura:primero']);
  assert.deepEqual(ver(5, { especie: 165 }), ['salvaje']);
});

test('rutas: con la carta de repetir una captura fallida solo cuenta esa especie, y una vez', () => {
  const j = viaje({ balls: true, rutas: ['Ruta 29', 'Ruta 30'], segundas: [{ ruta: 'Ruta 29', especie: 16 }], especies: [18] });   // aunque ya tenga su línea
  const ver = (pid, o, atrapa) => { const s = salvaje(pid, o); j.paso(8, [s]); if (atrapa) j.paso(4, [salvaje(pid, { ...o, lugar: 177 })]); j.est.x++; j.paso(3); return j.suc.splice(0).filter(x => ['salvaje', 'captura'].includes(x[0])).map(([t, d]) => t + ['primero', 'segunda', 'fuera'].filter(k => d[k]).map(k => ':' + k).join('')); };
  j.est.mapa = R30; j.paso(3); assert.deepEqual(ver(1, {}, true), ['salvaje', 'captura:fuera']);                       // en otra ruta no vale
  j.est.mapa = R29; j.paso(3); assert.deepEqual(ver(2, { especie: 19 }, true), ['salvaje', 'captura:fuera']);          // otro Pokémon tampoco
  assert.deepEqual(ver(3, {}, true), ['salvaje:primero:segunda', 'captura']); assert.deepEqual(ver(4, {}, true), ['salvaje', 'captura:fuera']);
});

test('guardar sin moverse tras un combate lo cierra: no es salir del juego en mitad de él', () => {
  const j = viaje({ balls: true }); j.est.mapa = R30; j.paso(3); j.paso(8, [salvaje(1)]); const fin = () => j.suc.splice(0).map(([t, d]) => t + (d.resultado ? ':' + d.resultado : ''));
  j.r.guardado(j.est.tiempo - 20); assert.deepEqual(fin(), ['salvaje']);               // ese guardado es de antes del combate
  j.r.guardado(j.est.tiempo); assert.deepEqual(fin(), ['no_capturado:escapado']);       // el salvaje sigue en la memoria
  j.paso(5, [salvaje(1)]); j.r.terminar(); assert.deepEqual(fin(), []);
  const k = juego({ balls: true }); k.paso(2); k.paso(8, [rival(1)]); k.r.guardado(k.est.tiempo); k.paso(4, [rival(1)]); k.r.terminar(); assert.deepEqual(k.tipos(), ['combate', 'combate_fin:terminado']);
});

test('medallas: se sabe cuál es la nueva, también en Kanto', () => {
  const j = juego({ medallas: 1, balls: true }); j.est.medallas = 1; j.paso(2); assert.deepEqual(j.suc, []);
  j.est.medallas = 0b100001; j.paso(1); assert.deepEqual([j.suc[0][1].total, j.suc[0][1].nuevas], [2, [5]]);
  j.est.kanto = 1; j.paso(1); assert.deepEqual([j.suc[1][1].total, j.suc[1][1].nuevas], [3, [8]]);
  assert.deepEqual([5, 8, 15, 16, 23, 24, 31, 32, 39, 40, 47, 48].map(nombreMedalla), ['Medalla Mineral', 'Medalla Roca', 'Medalla Tierra', 'Medalla Trío', 'Medalla Leyenda', 'Medalla Base', 'Medalla Ola', 'Medalla Piedra', 'Medalla Lluvia', 'Medalla Lignito', 'Medalla Faro', null]);
});
test('el orden de los retratos es el de la lista de entrenadores', () => {
  // Si cambia la lista, hay que regenerar img/entrenadores.webp con el mismo orden (herramientas/generar-iconos.py)
  assert.deepEqual([...PUESTO.entries()].filter(([, i]) => [0, 7, 15, 16, 20, 21, 22, 26, 28, 32, 33, 43, 44, 48, 49, 50, 54, 55, 61, 66, 67, 73, 80, 81, 88, 89, 91, 94, 95, 96, 108, 109, 112, 113, 124].includes(i)).map(x => x[0]),
    ['Líder Pegaso', 'Líder Débora', 'Líder Azul', 'Alto Mando Mento', 'Campeón Lance', 'Entrenador Lance', 'Entrenador Rojo', 'Ejecutivo del Team Rocket Protón', 'Rival Plata',
      'Entrenador Eco', 'Líder Zeo', 'Líder Lirio', 'Alto Mando Anís', 'Campeón Mirto', 'Rey del Equipo Plasma N', 'Sabio del Equipo Plasma Ghechis', 'Rival Bel', 'Líder Cheren', 'Trío Sombrío', 'Entrenador Mirto', 'Líder Petra', 'Líder Vito y Leti', 'Entrenador Máximo', 'Rival Bruno', 'Aqua Silvina', 'Líder Koga', 'Alto Mando Lorelei', 'Campeón Azul', 'Rival Azul', 'Líder Roco', 'Rival Israel', 'Jefe del Equipo Galaxia Helio', 'Comandante del Equipo Galaxia Saturno', 'Líder Valeria', 'Entrenador A. Z.']);
  assert.equal(PUESTO.size, 125);
});

/* ── Negro/Blanco ── */
const BW = PERFILES.bw, mapaBW = n => BW.zonas.findIndex((l, i) => nombreLugar(l, 5) === n && BW.salvajes.has(i));
function negro(opciones = {}) {
  const suc = [], rutas = [], r = new Rastreador({ propios: ['otro'], emitir: (t, d) => suc.push([t, d]), alLlegar: x => rutas.push(x), ...opciones }), est = { tiempo: 100, mapa: 391, x: 3 };
  const yo = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 498, lugar: 4, gen: 5, ...o });
  const paso = (n = 1, otros = [], bloques = [], equipo = [yo()]) => { for (let i = 0; i < n; i++) { est.tiempo++; const ram = new Uint8Array(0x60000); general(ram, 0x10000, 'bw', { equipo, ...est });
    otros.forEach((m, k) => ram.set(m, 0x40000 + k * 0x400)); bloques.forEach((b, k) => ram.set(b, 0x50000 + k * 0x100)); r.leer(escanear(ram, 'bw')); } };
  return { suc, rutas, r, est, paso, yo, tipos: () => suc.splice(0).map(([t, d]) => (d.resultado ? t + ':' + d.resultado : t)) };
}
const rival5 = (pid, o = {}) => pokemon({ pid, tid: 777, especie: 495, gen: 5, ...o });

test('negro: ruta, primeras Poké Balls, objetos y aviso de ruta nueva', () => {
  const j = negro(); j.paso(3); assert.equal(nombreLugar(j.r.ultimo.lugar, 5), 'Pueblo Arcilla'); assert.deepEqual(j.suc, []);
  j.est.mapa = mapaBW('Ruta 1'); j.est.mochila = { 4: 5, 621: 1 }; j.paso(3);
  assert.deepEqual(j.rutas, ['Ruta 1']); assert.deepEqual(j.suc[0], ['poke_balls', { gen: 5, cantidad: 5, lugar: 14 }]); j.tipos();
  j.est.mochila = { 4: 5, 621: 1, 548: 1 }; j.paso(3); assert.deepEqual(j.suc[0][1], { gen: 5, objeto: 548, cantidad: 1, comprado: false, lugar: 14 }); assert.equal(nombreObjeto(548), 'G. Fuego');
});
test('negro: se sabe contra quién se lucha, se gane o se pierda', () => {
  const j = negro({ balls: true }); j.paso(2);
  j.paso(8, [rival5(1)], [rivalBW(60, 38)]); assert.deepEqual(j.suc[0][1].entrenadores, [60]);
  // La vida del rival no baja en memoria aunque caiga: se sabe que se gana por el premio
  j.est.dinero = 3500; j.paso(3, [rival5(1)], [rivalBW(60, 38)]); j.est.x++; j.paso(1); assert.deepEqual(j.suc[1][1].entrenadores, [60]); assert.deepEqual(j.tipos(), ['combate', 'combate_fin:ganado']);
  // El bloque del combate anterior sigue en memoria, ya liberado
  j.paso(8, [rival5(2)], [rivalBW(60, 38, true), rivalBW(53, 37)]); assert.deepEqual(j.suc[0][1].entrenadores, [53]);
  j.paso(3, [rival5(2)], [rivalBW(53, 37)], [j.yo({ ps: 0 })]); j.est.x++; j.paso(1); assert.deepEqual(j.suc.at(-1)[1].entrenadores, [53]); assert.deepEqual(j.tipos().filter(t => t !== 'muerte'), ['combate', 'combate_fin:perdido']);
  j.paso(8, [rival5(3)], []); assert.equal('entrenadores' in j.suc[0][1], false);   // si no se lee, no se inventa
  assert.deepEqual([60, 53, 11, 132, 100].map(n => nombreEntrenador(n, 'bw')), ['Rival Bel', 'Rival Cheren', 'Líder Zeo', 'Líder Iris', 'Entrenador n.º 100']);
});
test('negro: la copia de la partida que el juego machaca al abrir menús no da victorias falsas', () => {
  const suc = [], r = new Rastreador({ propios: ['otro'], emitir: t => suc.push(t) }), yo = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 498, lugar: 4, gen: 5, ...o }); let antes = null;
  // El tiempo de juego no avanza en memoria hasta guardar: la buena y la copia empatan
  const lee = (equipo, medias, basura = [13, 22, 60, 131]) => {
    const ram = new Uint8Array(0x80000); general(ram, 0x10000, 'bw', { equipo, tiempo: 100 }); general(ram, 0x40000, 'bw', { equipo: [yo()], tiempo: 100, vencidos: basura });
    if (medias) ram.fill(0, 0x10000 + 0x18E08 + 0x60, 0x10000 + 0x18E08 + 0x88);
    const x = escanear(ram, 'bw', antes); antes = x.general || antes; r.leer(x); return x;
  };
  for (let i = 0; i < 3; i++) assert.equal(lee([yo()], false, []).general.base, 0x10000);
  for (let i = 0; i < 5; i++) assert.equal(lee([yo()], true).ocupada, true);
  for (let i = 0; i < 5; i++) assert.equal(lee([yo(), yo({ pid: 0x5555 })], true).ocupada, true);   // recién sacado uno del PC
  for (let i = 0; i < 5; i++) assert.equal(lee([yo(), yo({ pid: 0x5555 })]).general.base, 0x10000);
  assert.ok(!suc.includes('combate_fin'), suc.join());
});
test('negro: al entrar, si solo se podía leer la copia, se pasa a la buena en cuanto se puede', () => {
  const yo = pokemon({ pid: 0xAABBCCDD, especie: 498, lugar: 4, gen: 5 }), ram = new Uint8Array(0x80000);
  general(ram, 0x40000, 'bw', { equipo: [yo], tiempo: 100 }); const copia = escanear(ram, 'bw').general; assert.equal(copia.base, 0x40000);
  general(ram, 0x10000, 'bw', { equipo: [yo], tiempo: 100 }); assert.equal(escanear(ram, 'bw', copia).general.base, 0x10000);
});
/** Negro/Blanco tal como lo lee el hilo: la partida en 0x10000 y la copia recién leída del cartucho en 0x40000. */
function reinicios() {
  const suc = [], r = new Rastreador({ propios: ['otro'], reglas: { desde: 0, hastaLiga: true }, emitir: (t, d) => suc.push([t, d]) }); let antes = null;
  const yo = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 498, lugar: 4, gen: 5, ...o });
  const ve = (viva, copia, n = 1) => { for (let i = 0; i < n; i++) { const ram = new Uint8Array(0x80000); if (viva) general(ram, 0x10000, 'bw', { equipo: [yo()], ...viva }); general(ram, 0x40000, 'bw', { equipo: [yo()], ...copia });
    const x = escanear(ram, 'bw', antes); antes = x.general || antes; r.leer(x); } };
  return { suc, ve, tipos: () => suc.splice(0).map(([t]) => t) };
}
const LLENA = { tiempo: 900, medallas: 0xFF, liga: true, vencidos: [13, 22, 60], x: 21, dinero: 9000 }, MEDIA = { tiempo: 900, x: 21, dinero: 0 };
test('negro: al volver tras los créditos no hay reinicio, ni medallas ni victorias repetidas aunque se lea a medio cargar', () => {
  for (const medias of [0, 1]) for (const vacia of [0, 1, 3]) {
    const j = reinicios(); j.ve(LLENA, LLENA, 5); j.ve(null, LLENA, vacia); j.ve(MEDIA, LLENA, medias); j.ve(LLENA, LLENA, 5); j.ve({ ...LLENA, x: 24 }, LLENA, 3);
    assert.deepEqual(j.tipos(), [], `medias ${medias}, vacía ${vacia}`);
  }
});
test('negro: reiniciar sin guardar se apunta una vez, aunque el tiempo de juego no cambie', () => {
  const j = reinicios(); j.ve(LLENA, LLENA, 3); j.ve({ ...LLENA, x: 27 }, LLENA, 3); j.ve(null, LLENA, 1); j.ve(MEDIA, LLENA, 1); j.ve(LLENA, LLENA, 6);
  assert.deepEqual(j.tipos(), ['reinicio']);
  // Con el turbo puede no verse la memoria vacía: se nota si se pierde una medalla
  const k = reinicios(), antes = { ...LLENA, medallas: 0x7F }; k.ve(antes, antes, 3); k.ve(LLENA, antes, 3); assert.deepEqual(k.tipos(), ['medalla']); k.ve(antes, antes, 6); assert.deepEqual(k.tipos(), ['reinicio']);
  // Andar más de 128 pasos da la vuelta al contador, y no es un reinicio
  const l = reinicios(); l.ve({ ...LLENA, x: 126 }, LLENA, 3); l.ve({ ...LLENA, x: 2 }, LLENA, 5); assert.deepEqual(l.tipos(), []);
});
test('negro: ganar a un líder no se apunta a los demás de su gimnasio, y cuenta aunque no se dé un paso', () => {
  const j = negro({ balls: true }), fin = () => j.suc.filter(([t]) => t === 'combate_fin').map(([, d]) => [d.resultado, d.entrenadores]); j.paso(2);
  j.paso(8, [rival5(1)], [rivalBW(13, 38)]); j.est.dinero = 4680; j.est.medallas = 1; j.est.vencidos = [9, 10]; j.paso(1, [rival5(1)], [rivalBW(13, 38, true)]);
  assert.deepEqual(fin(), [['ganado', [13]]]); j.suc.length = 0;
  j.paso(8, [rival5(2)], [rivalBW(21, 38)]); j.est.dinero = 6000; j.paso(4, [rival5(2)], [rivalBW(21, 38, true)]);   // sin marcas y sin moverse
  assert.deepEqual(fin(), [['ganado', [21]]]); j.suc.length = 0;
  j.paso(8, [rival5(3)], [rivalBW(100, 38)]); j.est.vencidos = [9, 10, 100]; j.paso(1, [rival5(3)], [rivalBW(100, 38, true)]);   // uno normal: lo dice su marca
  assert.deepEqual(fin(), [['ganado', [100]]]);
});
test('negro: un salvaje debilitado se distingue de uno del que se huye por la experiencia', () => {
  const j = negro({ balls: true }), salvaje = pid => pokemon({ pid, especie: 504, gen: 5 }); j.est.mapa = mapaBW('Ruta 1'); j.paso(2);
  j.paso(8, [salvaje(21)]); j.est.x++; j.paso(1); assert.deepEqual(j.tipos(), ['salvaje', 'no_capturado:escapado']);
  j.paso(8, [salvaje(22)]); j.paso(2, [salvaje(22)], [], [j.yo({ exp: 160 })]); j.est.x++; j.paso(1, [], [], [j.yo({ exp: 160 })]); assert.deepEqual(j.tipos(), ['salvaje', 'no_capturado:debilitado']);
});
test('negro: vencidos y medallas', () => {
  const a = analizarPartida(partida('bw', { equipo: [pokemon({ pid: 9, especie: 498, gen: 5 })], mochila: { 4: 5 }, vencidos: [0, 11, 615], dinero: 777, medallas: 0b101, mapa: mapaBW('Ruta 3') }));
  assert.deepEqual([0, 1, 11, 12, 614, 615].map(n => a.vencidos[n >> 3] >> (n & 7) & 1), [1, 0, 1, 0, 0, 1]);
  assert.equal(a.dinero, 777); assert.deepEqual(a.mochila, { 4: 5 }); assert.equal(nombreLugar(a.lugar, 5), 'Ruta 3');
  const j = negro({ medallas: 0, balls: true }); j.paso(2); j.est.medallas = 1; j.paso(1); assert.deepEqual([j.suc[0][1].total, j.suc[0][1].nuevas.map(nombreMedalla)], [1, ['Medalla Trío']]);
});
