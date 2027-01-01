import test from 'node:test'; import assert from 'node:assert/strict';
import { pokemon, general, partida, rivalHGSS, rivalPt } from './fabrica.js';
import { analizarPartida, crc16, PERFILES } from '../docs/js/nucleo/partida.js';
import { escanear } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { JUEGOS } from '../docs/js/nucleo/juegos/index.js';
import { nombreLugar } from '../docs/js/nucleo/pk.js';
import { cargoEntrenador, ganadosEn, insigniasDibujables, medallaDe, nombreEntrenador, nombreMedalla } from '../docs/js/nucleo/entrenadores.js';
import { PASOS, topeDe } from '../docs/js/nucleo/tope.js';
import { abrirPartida, bolsilloDe, bolsilloEditable } from '../docs/js/nucleo/premios.js';

const mio = (o = {}) => pokemon({ pid: 0xAABBCCDD, especie: 387, lugar: 16, ...o }), rival = (pid, o = {}) => pokemon({ pid, tid: 777, especie: 396, nivel: 9, ...o });
function juego(opciones = {}) {
  const suc = [], r = new Rastreador({ propios: ['otro'], balls: true, emitir: (t, d) => suc.push([t, d]), ...opciones }), est = { tiempo: 100, mapa: 342, x: 3, y: 3 };
  const paso = (n = 1, otros = [], equipo = [mio()]) => { for (let i = 0; i < n; i++) { est.tiempo++; const ram = new Uint8Array(0x60000); general(ram, 0x10000, 'pt', { equipo, ...est }); otros.forEach((m, k) => ram.set(m, 0x40000 + k * 0x400)); r.leer(escanear(ram, 'pt')); } };
  return { suc, r, est, paso, tipos: () => suc.splice(0).map(([t, d]) => (d.resultado ? t + ':' + d.resultado : t)) };
}

test('platino: líderes, medallas y orden cuadran entre sí', () => {
  const J = JUEGOS.pt, numeros = J.entrenadores.flatMap(([, , ...n]) => n);
  assert.equal(new Set(numeros).size, numeros.length, 'ningún número repetido'); assert.ok(numeros.every(n => n > 0 && n < J.vencidos[1]));
  assert.ok(J.medallas.de.every(n => cargoEntrenador(n, 'pt') === 'Líder')); assert.deepEqual(PASOS.pt.flat().slice(0, 8).sort(), [...J.medallas.de].sort());
  // La tercera que se gana es la de Fantina, que el juego guarda en quinto lugar
  assert.equal(nombreEntrenador(318, 'pt'), 'Líder Fantina'); assert.equal(nombreMedalla(medallaDe(318, 'pt')), 'Medalla Reliquia'); assert.equal(medallaDe(267, 'pt'), null);
  assert.deepEqual([247, 872, 403, 528, 406, 408].map(n => nombreEntrenador(n, 'pt')), ['Rival Israel', 'Rival Israel', 'Jefe del Equipo Galaxia Helio', 'Comandante del Equipo Galaxia Venus', 'Comandante del Equipo Galaxia Ceres', 'Comandante del Equipo Galaxia Saturno']);
});

test('platino: cuáles son las medallas sale de la partida, y con ellas a quién se ha ganado', () => {
  const a = analizarPartida(partida('pt', { equipo: [mio()], medallas: 0b10011, vencidos: [5] }));
  assert.equal(a.medallas, 3); assert.deepEqual(ganadosEn(a).sort(), [246, 315, 318]);
  // La clasificación solo dibuja las de Johto y Kanto: con las de Platino pintaría las de Kanto
  assert.equal(insigniasDibujables(a), null); assert.equal(insigniasDibujables({ gen: 4, perfil: 'hgss', insignias: 5 }), 5);
});

test('platino: el level cap va líder a líder y después por la liga, hasta Cintia', () => {
  const N = Object.fromEntries(PASOS.pt.flat().map((n, i) => [n, 10 + i])), de = (medallas, liga = false, quienes) => topeDe(N, { perfil: 'pt', insignias: medallas << JUEGOS.pt.medallas.primera, liga }, quienes)?.de ?? null;
  assert.deepEqual([de(0), de(0b1), de(0b11), de(0b10011), de(0b10111), de(0b11111), de(0x3F), de(0x7F), de(0xFF)], [246, 315, 318, 317, 316, 250, 319, 320, 261]);
  assert.equal(de(0xFF, false, [267]), 267); assert.equal(de(0xFF, true), null);
});

test('platino: se sabe contra quién es cada combate y cómo acaba, aunque el juego no lo marque como vencido', () => {
  const j = juego(); j.paso(2); j.paso(8, [rival(1), rivalPt(246)]); assert.deepEqual(j.suc[0][1].entrenadores, [246]); assert.deepEqual(j.tipos(), ['combate']);
  j.paso(4, [rival(1, { ps: 0 }), rivalPt(246)]); j.est.dinero = 5000; j.paso(4, [rival(1, { ps: 0 })]); assert.deepEqual(j.suc[0][1].entrenadores, [246]); assert.deepEqual(j.tipos(), ['combate_fin:ganado']);
  // El primer combate con el rival se puede perder y la historia sigue
  const k = juego(); k.paso(2); k.paso(8, [rival(1), rivalPt(850)]); k.tipos(); k.paso(3, [rival(1), rivalPt(850)], [mio({ ps: 0 })]); k.paso(4, [rival(1)]); assert.equal(k.suc.find(x => x[0] === 'combate_fin')[1].resultado, 'perdido');
  // Dos comandantes a la vez
  const d = juego(); d.paso(2); d.paso(8, [rival(1), rival(2), rivalPt(405, 407)]); assert.deepEqual(d.suc[0][1].entrenadores, [405, 407]);
  // Los equipos ocupan distinto que en HeartGold: su bloque aquí no vale
  const h = juego(); h.paso(2); h.paso(8, [rival(1), rivalHGSS(246)]); assert.equal('entrenadores' in h.suc[0][1], false);
});

test('platino: general y cajas pueden estar en copias distintas, pero tienen que ser del mismo guardado', () => {
  const P = PERFILES.pt, sumar = (b, d, ini, tam, completo, n) => { const v = new DataView(b.buffer), f = d + ini + tam; v.setUint32(f - 0x14, completo, true); v.setUint32(f - 0x10, n, true); v.setUint16(f - 2, crc16(b, d + ini, f - P.pie), true); };
  const cajas = [pokemon({ pid: 77, especie: 19 })], uno = partida('pt', { equipo: [mio()], cajas, dinero: 100 });
  // Al guardar sin tocar las cajas solo se escriben los datos generales, en la otra copia
  const dos = partida('pt', { equipo: [mio()], dinero: 200 }, { copia: 1, contador: 2, previa: uno }); dos.fill(0xFF, 0x40000 + P.alm, 0x40000 + P.alm + P.almTam); sumar(dos, 0x40000, 0, P.general, 1, 2);
  const a = analizarPartida(dos); assert.ok(a.valida, a.motivo); assert.deepEqual([a.dinero, a.cajas.length], [200, 1]);
  // Los premios escriben en las dos, y la partida sigue valiendo
  const p = abrirPartida(dos, 'pt'); p.variocolor({ especies: { 19: { s: 127 } } }, a.cajas[0].clave); p.dinero(50);
  const b = analizarPartida(p.cerrar()); assert.ok(b.valida, b.motivo); assert.deepEqual([b.dinero, b.cajas.length, b.cajas[0].variocolor], [250, 1, true]);
  // En un guardado completo los generales van primero: hasta que están las cajas, está a medias
  const medias = dos.slice(); sumar(medias, 0x40000, 0, P.general, 2, 2); assert.equal(analizarPartida(medias).motivo, 'a medio guardar');
  const rota = uno.slice(); rota[0x100] ^= 1; rota[P.alm + 0x100] ^= 1; assert.equal(analizarPartida(rota).motivo, 'suma');
});

test('platino: zonas con salvajes y bolsillos de la mochila', () => {
  assert.equal(nombreLugar(PERFILES.pt.zonas[342], 4), 'Ruta 201'); assert.ok(PERFILES.pt.salvajes.has(342)); assert.ok(!PERFILES.pt.salvajes.has(187));
  // Los objetos de HeartGold/SoulSilver que no existen aquí no se pueden dar
  assert.deepEqual([17, 4, 50, 149, 328, 500, 485].map(n => bolsilloDe('pt', n)), [1, 2, 1, 4, 3, null, null]);
  assert.deepEqual([428, 467, 468, 137, 420].map(n => bolsilloEditable('pt', n)), [7, 7, null, 5, 3]);
  // Los bolsillos van seguidos y llenan la mochila
  const M = JUEGOS.pt.mochila, l = Object.values({ ...M.premios, ...M.editor }).sort((x, y) => x[0] - y[0]); assert.equal(l.reduce((fin, [ini, n]) => { assert.equal(ini, fin); return ini + n; }, 0), PERFILES.pt.mochila[1]);
});
