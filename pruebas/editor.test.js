// El editor de partidas de los administradores: lo que escribe y cómo lo cuenta. Los datos de la ROM son inventados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { partida, pokemon } from './fabrica.js';
import { analizarPartida, PERFILES } from '../docs/js/nucleo/partida.js';
import { abrirPartida, bolsilloEditable, caracteristicas, experiencia, maximoEditable, seEdita, NoSePuede } from '../docs/js/nucleo/premios.js';
import { LETRAS3 } from '../docs/js/nucleo/letras3.js';
import { diferencias, emparejar } from '../docs/js/nucleo/diferencias.js';

const especie = (x = {}) => ({ c: 3, s: 127, a: 70, h: [51, 77, 0], b: [55, 55, 50, 55, 45, 65], n: [1, 33], q: [80, 105, 100], ...x });
const DATOS = { v: 2, gen: 4, pp: Array(560).fill(35), especies: [null, ...Array(649).fill(0).map(() => especie())] }; DATOS.pp[100] = 0;
DATOS.especies[16] = especie({ h: [51, 77, 145] });
const abrir = (id, datos = {}) => { const gen = PERFILES[id].gen, s = partida(id, { equipo: [pokemon({ pid: 0x1234567A, especie: 16, gen, naturaleza: 7, ps: 12, exp: 125 }), pokemon({ pid: 0x2222, especie: 19, gen })], cajas: [pokemon({ pid: 0x3333, especie: 25, gen })], ...datos }); return [s, abrirPartida(s, id)]; };
const ver = (p, id) => { const a = analizarPartida(p.cerrar(), id); assert.equal(a.valida, true, a.motivo); return a; };

for (const id of ['hgss', 'pt', 'bw', 'b2w2', 'bb2', 'esm', 'rfvh']) {
  test(`editor ${id}: cambiar todo lo de un Pokémon del equipo`, () => {
    if (PERFILES[id].gen === 3) DATOS.especies[16] = { ...DATOS.especies[16], q: [...'PIDGEY'].map(l => LETRAS3.indexOf(l)) };   // ahí, sin mote lleva el nombre de su especie
    const [s, p] = abrir(id), copia = s.slice(), antes = p.foto(DATOS), m = antes.lista[0], evs = [252, 4, 0, 252, 0, 2], ivs = [31, 0, 15, 31, 7, 1];
    const clave = p.editar(DATOS, m.clave, { nivel: 50, ataques: [33, 98, 0, 97], naturaleza: 13, objeto: 50, ivs, evs, variocolor: true, mote: 'Ñoño é.1' });
    const a = ver(p, id), l = p.foto(DATOS).lista, x = l[0];
    assert.deepEqual([x.clave, x.especie, x.nivel, x.exp, x.ataques, x.naturaleza, x.objeto, x.ivs, x.evs, x.variocolor, x.mote, x.huevo, x.sexo], [clave, 16, 50, experiencia(3, 50), [33, 98, 97, 0], 13, 50, ivs, evs, true, 'Ñoño é.1', false, m.sexo]);
    const psMax = caracteristicas(DATOS.especies[16].b, ivs.reduce((r, v, i) => r | v << i * 5, 0) >>> 0, 50, 13, Uint8Array.from(evs))[0];
    assert.deepEqual([x.psMax, x.ps], [psMax, psMax - 8], 'los PS que le faltaban le siguen faltando');
    assert.equal(a.equipo[0].clave, clave); assert.deepEqual(s, copia, 'la original no se toca'); assert.deepEqual(l.slice(1), antes.lista.slice(1), 'los demás no cambian');
    p.editar(DATOS, clave, { curar: true, mote: '' }); const y = p.lista(DATOS)[0]; assert.deepEqual([y.ps, y.estado, y.mote], [psMax, 0, '']); ver(p, id);
    // Volver a normal
    const otra = p.editar(DATOS, clave, { variocolor: false }), n = p.lista(DATOS)[0]; assert.deepEqual([n.clave, n.variocolor, n.naturaleza, n.nivel], [otra, false, 13, 50]);
  });

  test(`editor ${id}: lo que no se puede no cambia nada`, () => {
    const [s, p] = abrir(id), k = p.lista()[0].clave;
    for (const x of [{ nivel: 101 }, { nivel: 0 }, { nivel: NaN }, { evs: [252, 252, 252, 0, 0, 0] }, { evs: [256, 0, 0, 0, 0, 0] }, { ivs: [32, 0, 0, 0, 0, 0] }, { ataques: [0, 0, 0, 0] }, { ataques: [33, 33] }, { ataques: [100] }, { ataques: [9999] }, { objeto: 450 }, { objeto: 9999 }, { mote: 'Demasiado largo' }, { mote: '😀' }, { naturaleza: 25 }])
      assert.throws(() => p.editar(DATOS, k, { variocolor: true, ...x }), NoSePuede, JSON.stringify(x));
    assert.throws(() => p.editar(DATOS, p.lista()[1].clave, { cual: 2 }), NoSePuede); assert.throws(() => p.ponDinero(-1), NoSePuede); assert.throws(() => p.ponDinero(1e7), NoSePuede);
    assert.deepEqual(p.cerrar(), abrirPartida(s, id).cerrar());
    const [, h] = abrir(id, { equipo: [pokemon({ pid: 5, especie: 16, gen: PERFILES[id].gen }), pokemon({ pid: 9, especie: 25, gen: PERFILES[id].gen, huevo: true })] }), [uno, huevo] = h.lista();
    assert.throws(() => h.editar(DATOS, huevo.clave, { nivel: 9 }), NoSePuede); assert.throws(() => h.quitar(uno.clave), NoSePuede, 'solo quedaría el huevo');
    h.quitar(huevo.clave); assert.equal(ver(h, id).equipo.length, 1);
  });

  test(`editor ${id}: quitar del equipo y de una caja`, () => {
    const [, p] = abrir(id), [a, b, c] = p.lista(DATOS);
    p.quitar(a.clave); let r = ver(p, id); assert.deepEqual([r.equipo.map(m => m.clave), r.cajas.length], [[b.clave], 1]); assert.equal(p.lista(DATOS)[0].hueco, 1);
    p.quitar(c.clave); r = ver(p, id); assert.equal(r.cajas.length, 0); assert.equal(p.lista().rotos.length, 0);
    assert.throws(() => p.quitar(b.clave), NoSePuede);
    const n = p.pokemon(DATOS, { especie: 25, nivel: 5 }); assert.equal(n.caja, 1); assert.equal(ver(p, id).cajas.length, 1, 'el hueco libre vale para otro');
    // En un hueco concreto de las cajas, y solo si está libre
    const otro = p.pokemon(DATOS, { especie: 25, nivel: 5 }, 0, undefined, 37), puesto = p.lista(DATOS).find(m => m.clave === otro.clave); assert.deepEqual([otro.caja, puesto.caja, puesto.hueco], [2, 2, 8]);
    for (const malo of [37, -1, 1e6, 1.5]) assert.throws(() => p.pokemon(DATOS, { especie: 25, nivel: 5 }, 0, undefined, malo), NoSePuede);
    assert.equal(ver(p, id).cajas.length, 2);
  });

  test(`editor ${id}: mochila y dinero, también objetos clave y MO`, () => {
    const CLAVE = PERFILES[id].gen === 3 ? 1259 : 450, [, p] = abrir(id, { mochila: { 17: 5, 26: 2, 28: 1 } });
    p.ponObjeto(26, 0); p.ponObjeto(17, 9); p.ponObjeto(CLAVE, 1); p.ponObjeto(420, 1); p.ponDinero(12);
    assert.deepEqual(p.bolsa().filter(o => o.n < 50).map(o => [o.n, o.c]), [[17, 9], [28, 1]], 'sin huecos en medio');
    const a = ver(p, id); assert.deepEqual([a.mochila[17], a.mochila[26], a.dinero], [9, undefined, 12]); assert.ok([CLAVE, 420].every(n => p.bolsa().some(o => o.n === n && o.c === 1)));
    assert.deepEqual([maximoEditable(id, CLAVE), maximoEditable(id, 420), maximoEditable(id, 17)], [1, 1, id === 'esm' ? 99 : 999]);
    assert.throws(() => p.ponObjeto(CLAVE, 2), NoSePuede); assert.throws(() => p.ponObjeto(17, 1000), NoSePuede); assert.throws(() => p.ponObjeto(9999, 1), NoSePuede);
  });
}

test('editor: la habilidad oculta solo existe en 5.ª generación y se puede poner y quitar', () => {
  const [, p] = abrir('bw'), k = p.lista()[0].clave, o = p.editar(DATOS, k, { cual: 2 }); assert.equal(p.lista()[0].habilidad, 145);
  p.editar(DATOS, o, { cual: 1 }); assert.equal(p.lista()[0].habilidad, 77); ver(p, 'bw');
});

test('editor: solo donde se sabe escribir', () => { assert.deepEqual(['hgss', 'bw', 'platino'].map(seEdita), [true, true, false]); assert.deepEqual([bolsilloEditable('hgss', 427), bolsilloEditable('bw', 427)], [3, null]); assert.equal(bolsilloEditable('platino', 17), null); });

test('diferencias: se cuenta cada cambio y a quién', () => {
  const [s, p] = abrir('hgss', { mochila: { 17: 5 } }), antes = p.foto(DATOS), [a, b] = antes.lista;
  assert.deepEqual(diferencias(antes, antes), []);
  const k = p.editar(DATOS, a.clave, { nivel: 20, variocolor: true, objeto: 17 }); p.quitar(b.clave); p.pokemon(DATOS, { especie: 133, nivel: 10 }); p.ponObjeto(17, 0); p.ponObjeto(4, 3); p.ponDinero(100);
  const ahora = p.foto(DATOS);
  const l = diferencias(antes, ahora, [[a.clave, k]]);
  assert.deepEqual(l, ['Pidgey: nivel 5 → 20, lleva Poción, ahora es variocolor', 'Añadido: Eevee, nivel 10', `Quitado: Rattata, nivel ${b.nivel}`, 'Poción: 5 → 0', 'Poké Ball: 0 → 3', 'Dinero: 3000 → 100']);
  // Un archivo de PKHeX no dice quién es quién: se deduce por el sitio y el origen
  assert.deepEqual(emparejar(antes.lista, ahora.lista), [[a.clave, k]]); assert.equal(s.length, p.cerrar().length);
});

test('un archivo cambiado fuera queda bien en las cajas al abrirlo contra la anterior', () => {
  const [s] = abrir('hgss'), f = abrirPartida(s, 'hgss'); f.pokemon(DATOS, { especie: 133, nivel: 10 }); const fuera = f.cerrar(), p = abrirPartida(fuera, 'hgss', undefined, s);
  assert.deepEqual(p.foto().lista, f.foto().lista); assert.equal(analizarPartida(p.cerrar(), 'hgss').cajas.length, 2);
});
