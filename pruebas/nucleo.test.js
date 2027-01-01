import test from 'node:test'; import assert from 'node:assert/strict';
import { pokemon, general, partida } from './fabrica.js';
import { analizarPartida, crc16, detectar, PERFILES } from '../docs/js/nucleo/partida.js';
import { escanear, TAM_RAM } from '../docs/js/nucleo/escaner.js';
import { Rastreador } from '../docs/js/nucleo/rastreador.js';
import { nombreLugar, nombreEspecie } from '../docs/js/nucleo/pk.js';

for (const id of Object.keys(PERFILES)) test('partida ' + id, () => {
  const gen = PERFILES[id].gen;
  const especie = gen === 3 ? 280 : 387, habilidad = gen === 3 ? 36 : 65;   // en 3.ª generación solo se guarda cuál de las dos de su especie es: la segunda de Ralts es Calco
  const eq = [pokemon({ pid: 0x1234ABCD, especie, lugar: 16, gen, naturaleza: 3, habilidad: 65, cual: 1 })];
  const cajas = Array.from({ length: 35 }, (_, i) => pokemon({ pid: 0x5000 + i * 0x2345, especie: 10 + i, lugar: 17, gen }));
  let s = partida(id, { equipo: eq, cajas, medallas: 0b111, kanto: 1, tiempo: 7322 });
  assert.equal(detectar(s), id);
  const a = analizarPartida(s);
  assert.ok(a.valida, a.motivo); assert.equal(a.medallas, id === 'hgss' ? 4 : 3);
  assert.equal(a.tiempo, 7322); assert.equal(a.equipo[0].especie, especie); assert.equal(a.equipo[0].habilidad, habilidad);
  assert.equal(a.equipo[0].naturaleza, gen === 5 ? 3 : 0x1234ABCD % 25);
  assert.equal(a.cajas.length, 35); assert.equal(a.cajas[34].especie, 44);
  if (gen === 4) { // la copia más nueva manda; si está rota se usa la otra, salvo en hgss, donde el juego la da por corrupta
    s = partida(id, { equipo: eq, medallas: 0xF }, { copia: 1, contador: 2, previa: s });
    assert.equal(analizarPartida(s).medallas, 4);
    s[0x40000 + 0x100] ^= 1; const b = analizarPartida(s); assert.equal(id === 'hgss' ? b.motivo : b.tiempo, id === 'hgss' ? 'a medio guardar' : 7322);
    s[0x100] ^= 1; assert.equal(analizarPartida(s).motivo, id === 'hgss' ? 'a medio guardar' : 'suma');
  }
});
test('partida vacía', () => assert.equal(analizarPartida(new Uint8Array(0x80000).fill(0xFF)).motivo, 'vacia'));

function ruido() { const r = new Uint32Array(TAM_RAM / 4); let s = 7; for (let i = 0; i < r.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; r[i] = i % 5 ? s : 0; } return new Uint8Array(r.buffer); }

for (const id of ['pt', 'hgss', 'bw', 'b2w2']) test('rastreador ' + id, () => {
  const gen = PERFILES[id].gen, B = 0x120000, W = 0x260000;
  const suc = []; const r = new Rastreador({ propios: ['otro'], emitir: (t, d) => suc.push([t, d]) });
  const base = ruido(); let est = { tiempo: 100, mapa: 5, x: 3, y: 3 };
  const mio = ps => pokemon({ pid: 0xAABBCCDD, especie: 1, lugar: 5, ps, gen });
  const paso = (otros, eq = [mio(20)], n = 1) => { for (let i = 0; i < n; i++) { est.tiempo++; const ram = base.slice(); ram.fill(0, B, B + 0x24000); general(ram, B, id, { equipo: eq, ...est });
    otros.forEach((m, k) => ram.set(m, W + k * 0x400)); r.leer(escanear(ram, id)); } };
  const wild = (o = {}) => pokemon({ pid: 0x11223344, especie: 396, nivel: 4, gen, ...o });
  paso([], undefined, 2); assert.equal(suc.length, 0);
  // entrenador rival: es un combate, no un salvaje
  paso([pokemon({ pid: 0x999, tid: 777, especie: 25, gen })], undefined, 9); est.x++; paso([]); assert.deepEqual(suc.map(x => x[0]), ['combate', 'combate_fin']); suc.length = 0;
  paso([wild()], undefined, 3); assert.deepEqual(suc.map(x => x[0]), ['salvaje']); assert.equal(suc[0][1].especie, 396);
  paso([wild({ lugar: 16 })], undefined, 2); assert.deepEqual(suc.map(x => x[0]), ['salvaje', 'captura']);
  suc.length = 0; const w2 = o => wild({ pid: 0x777123, especie: 399, ...o });
  paso([w2()], undefined, 3); paso([w2({ ps: 0 })], undefined, 3); assert.deepEqual(suc.map(x => x[1].resultado || x[0]), ['salvaje', 'debilitado']);
  suc.length = 0; const w3 = o => wild({ pid: 0x88123, especie: 401, ...o });
  paso([w3()], undefined, 9); est.x++; paso([w3()]); assert.deepEqual(suc.map(x => x[1].resultado || x[0]), ['salvaje', 'escapado']);
  suc.length = 0; paso([], [mio(0)], 4); paso([], undefined, 2); paso([], [mio(0)], 3); assert.deepEqual(suc.map(x => x[0]), ['muerte']); // solo una vez
  suc.length = 0; est.medallas = 1; paso([]); assert.equal(suc[0][0], 'medalla');
  suc.length = 0; est.tiempo = 10; est.medallas = 0; paso([]); assert.equal(suc[0][0], 'reinicio');
});
test('velocidad y falsos positivos', () => { const m = ruido(); const t = performance.now(); const r = escanear(m, 'pt'); console.log('escaneo ms', (performance.now() - t).toFixed(0), 'falsos', r.mons.length); assert.equal(r.mons.length, 0); });
test('nombres', () => { assert.equal(nombreLugar(16, 4), 'Ruta 201'); assert.equal(nombreEspecie(399), 'Bidoof'); });

test('hgss: una partida a medio guardar no se da por buena, igual que hace el juego', () => {
  const eq = [pokemon({ pid: 0xAABBCCDD, especie: 155, lugar: 5 })], P = PERFILES.hgss;
  const una = partida('hgss', { equipo: eq, tiempo: 100 }), dos = partida('hgss', { equipo: eq, tiempo: 200 }, { copia: 1, contador: 2, previa: una });
  const motivo = b => { const a = analizarPartida(b, 'hgss'); return a.valida ? a.tiempo : a.motivo; };
  const mezcla = (antes, despues, ...tramos) => { const b = antes.slice(); for (const [i, f] of tramos) b.set(despues.subarray(i, f), i); return b; };
  const D = 0x40000, pieGen = D + P.general, pieAlm = D + P.alm + P.almTam;
  assert.equal(motivo(una), 100); assert.equal(motivo(dos), 200);
  // Primer guardado: datos generales listos, cajas sin cerrar
  const vacia = new Uint8Array(0x80000).fill(0xFF);
  assert.equal(motivo(vacia), 'suma');
  assert.equal(motivo(mezcla(vacia, una, [0, P.general], [P.alm, P.alm + P.almTam - 0x10])), 'a medio guardar');
  // Segundo guardado: lo nuevo a medias, con la copia anterior intacta
  assert.equal(motivo(mezcla(una, dos, [D, pieGen])), 'a medio guardar');
  assert.equal(motivo(mezcla(una, dos, [D, pieGen], [D + P.alm, pieAlm - 0x10])), 'a medio guardar');
  // Tercero, sobre la primera copia: datos generales a medio escribir
  const tres = partida('hgss', { equipo: eq, tiempo: 300 }, { copia: 0, contador: 3, previa: dos });
  assert.equal(motivo(tres), 300);
  assert.equal(motivo(mezcla(dos, tres, [0, 0x8000])), 'a medio guardar');
  assert.equal(motivo(mezcla(dos, tres, [0, P.general])), 'a medio guardar');
});

test('la partida en blanco con la que Negro y Blanco formatean la tarjeta no cuenta como guardada', () => {
  const formateada = (ajustar = () => {}) => {
    const b = new Uint8Array(0x80000), v = new DataView(b.buffer);
    for (const d of [0, 0x24000]) {
      v.setUint32(d + 0x18E00, 6, true); ajustar(v, d);
      v.setUint16(d + 0x19336, crc16(b, d + 0x18E00, d + 0x18E00 + 0x534), true);
      v.setUint16(d + 0x23F00, 0x135F, true); v.setUint16(d + 0x23F9A, crc16(b, d + 0x23F00, d + 0x23F8C), true);
    }
    return b;
  };
  const r = analizarPartida(formateada(), 'bw');
  assert.equal(r.valida, false); assert.equal(r.motivo, 'vacia');
  // Con entrenador ya vale, aunque todavía no tenga ningún Pokémon
  assert.equal(analizarPartida(formateada((v, d) => v.setUint16(d + 0x19414, 12345, true)), 'bw').valida, true);
});
