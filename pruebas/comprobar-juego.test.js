// El comprobador de juegos nuevos, con una ROM y una partida inventadas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { comprobarPartida, comprobarRom, contarEspecies, funciones, identificar, leerTexto } from '../herramientas/comprobar-juego.mjs';
import { conArchivos, juegoDePrueba, narc } from './juego-de-prueba.js';
import { partida, pokemon } from './fabrica.js';
import { ESPECIES } from '../docs/js/nucleo/datos.js';
import { LETRAS4 } from '../docs/js/nucleo/datos-editor.js';
import { nombreEntrenador } from '../docs/js/nucleo/entrenadores.js';
import { nombreObjeto } from '../docs/js/nucleo/pk.js';
import { PERFILES } from '../docs/js/nucleo/partida.js';
import { PASOS } from '../docs/js/nucleo/tope.js';

const codigos = t => [...t].map(c => 0x121 + LETRAS4.indexOf(c));
/** Un banco de textos de 4.ª generación, cifrado como en el juego (semilla 0: solo se cifran las letras). */
function bancoDe(textos) {
  const l = textos.map(t => [...(Array.isArray(t) ? t : codigos(t)), 0xFFFF]), b = new Uint8Array(4 + l.length * 8 + l.reduce((s, x) => s + x.length * 2, 0)), v = new DataView(b.buffer); let o = 4 + l.length * 8; v.setUint16(0, l.length, true);
  l.forEach((t, i) => { v.setUint32(4 + i * 8, o, true); v.setUint32(8 + i * 8, t.length, true); let q = Math.imul(0x91BD3, i + 1) & 0xFFFF; for (const c of t) { v.setUint16(o, c ^ q, true); o += 2; q = q + 0x493D & 0xFFFF; } }); return b;
}
/** 9 bits por letra, metidos en números de 15. */
const apretado = t => { let n = 0n, i = 0n; for (const c of [...codigos(t), 511]) n |= BigInt(c) << 9n * i++; const r = [0xF100]; for (let k = 0n; k * 15n < i * 9n; k++) r.push(Number(n >> k * 15n & 0x7FFFn)); return r; };
function rom({ especies = {}, objetos = {}, niveles = {}, entrenadores = {}, deMas = 0 } = {}) {
  const n = 738, nivel = {}; PASOS.hgss.forEach((p, i) => p.forEach(x => { nivel[x] = 10 + i * 5; })); Object.assign(nivel, niveles);
  const esp = [...ESPECIES.slice(0, 494).map((t, i) => especies[i] ?? t), ...Array(deMas).fill('Otro')], obj = Array.from({ length: 537 }, (_, i) => objetos[i] ?? (i ? nombreObjeto(i).replace(/^\(\?\)$/, '???') : 'Nada'));
  const quien = Array.from({ length: n }, (_, i) => entrenadores[i] ?? nombreEntrenador(i, 'hgss').split(' ').at(-1).replace(/\d+/, 'X'));
  const datos = new Uint8Array(44).fill(1); datos.set([51, 77], 0x16); const ataque = new Uint8Array(16).fill(20);
  return conArchivos({
    'a/0/0/2': narc(Array(494).fill(datos)), 'a/0/1/1': narc(Array(468).fill(ataque)), 'a/0/3/3': narc(Array(494).fill(new Uint8Array(new Uint16Array([1 << 9 | 33, 0xFFFF]).buffer))),
    'a/0/2/7': narc([bancoDe(esp), bancoDe(obj), bancoDe(quien.map(apretado))]),
    'a/0/5/5': narc(Array.from({ length: n }, (_, i) => { const d = new Uint8Array(20); d[3] = nivel[i] ? 1 : 0; return d; })), 'a/0/5/6': narc(Array.from({ length: n }, (_, i) => (nivel[i] ? new Uint8Array([0, 0, nivel[i], 0, 16, 0, 0, 0]) : new Uint8Array(4))))
  });
}
const de = (l, que) => l.find(x => x.que.startsWith(que)), fallos = l => l.filter(x => x.estado === 'falta').map(x => x.que);

test('comprobador: un juego conocido sin cambios no falla en nada', () => {
  const l = comprobarRom(rom(), 'hgss'); assert.deepEqual(fallos(l), []); assert.equal(de(l, 'Especies con otro'), undefined); assert.equal(de(l, 'El level cap baja'), undefined);
  assert.match(de(l, 'Niveles del level cap').detalle, /^10 → 15 → /); assert.match(de(l, 'Entrenadores').detalle, / {2}Líder Pegaso: Pegaso \(20, 712\)/);
});

test('comprobador: dice lo que ha cambiado un hack', () => {
  const l = comprobarRom(rom({ especies: { 25: 'Pikachu', 30: 'Inventado' }, objetos: { 114: 'Objeto raro' }, niveles: { 21: 0, 31: 3 }, entrenadores: { 712: 'Otro' } }), 'hgss');
  assert.match(de(l, 'Especies con otro').detalle, /^30 Inventado\./); assert.match(de(l, 'Nombre de los objetos').detalle, /114 Objeto raro/); assert.match(de(l, 'Entrenadores').detalle, /! Líder Pegaso: Pegaso \(20\), Otro \(712\)/);
  assert.match(de(l, 'Niveles del level cap').detalle, /Líder Antón \(21\)/); assert.match(de(l, 'El level cap baja').detalle, /Líder Morti/); assert.deepEqual(fallos(l), ['Nombre de los objetos', 'Niveles del level cap']);
  assert.deepEqual(fallos(comprobarRom(juegoDePrueba(), 'hgss')), ['Archivos de la ROM']); assert.ok(fallos(comprobarRom(juegoDePrueba(), 'pt')).includes('Tablas de la ROM'));
});

test('comprobador: avisa de quien se llama como un entrenador importante y no está en la web', () => {
  const que = 'Se llaman como un entrenador importante'; assert.equal(de(comprobarRom(rom(), 'hgss'), que), undefined);
  assert.match(de(comprobarRom(rom({ entrenadores: { 735: 'Plata', 736: 'Nadie' } }), 'hgss'), que).detalle, /^735 Plata \(Rival Plata\)\./);
  // El nombre de relleno de los números sin usar lo comparten varios: no cuenta
  assert.equal(de(comprobarRom(rom({ entrenadores: { 521: 'Ash', 526: 'Ash', 735: 'Ash' } }), 'hgss'), que), undefined);
});

test('comprobador: el «&» de las parejas de entrenadores', () => {
  const t = [...codigos('Ana'), 0x120, ...codigos('Eva'), 511]; let n = 0n; t.forEach((c, i) => { n |= BigInt(c) << BigInt(9 * i); });
  assert.equal(leerTexto([0xF100, ...[0, 1, 2, 3, 4].map(i => Number(n >> BigInt(15 * i) & 0x7FFFn))], 4), 'Ana&Eva');
});

test('comprobador: cuenta las especies de un hack sin perfil', () => {
  assert.deepEqual(contarEspecies(rom()), { n: 494, max: 500 }); assert.deepEqual(contarEspecies(rom({ deMas: 300 })), { n: 794, max: 500 }); assert.equal(contarEspecies(juegoDePrueba()), null);
});

test('comprobador: partidas', () => {
  for (const id of ['hgss', 'bw']) {
    const s = partida(id, { equipo: [pokemon({ pid: 7, especie: 25, gen: PERFILES[id].gen })], mochila: { 17: 5 }, dinero: 1234 }), l = comprobarPartida(s, id); assert.deepEqual(fallos(l), [], id); assert.match(de(l, 'Compara').detalle, /1234 ₽.*Pikachu 5, 20\/20 PS/); assert.equal(de(l, 'Escribir').estado, 'ok');
    assert.deepEqual(fallos(comprobarPartida(s, id === 'bw' ? 'hgss' : 'bw')), ['La partida es de otro juego', 'Leer la partida']);
  }
  assert.ok(fallos(comprobarPartida(partida('hgss', { equipo: [pokemon({ pid: 7, especie: 25 })], mochila: { 17: 5000 } }), 'hgss')).includes('Mochila'));
});

test('comprobador: de qué plataforma es cada archivo', () => {
  assert.deepEqual(identificar(juegoDePrueba()).codigo, 'IPKE'); assert.equal(identificar(juegoDePrueba()).plataforma, 'ds');
  const gba = new Uint8Array(0x200); gba[0xB2] = 0x96; gba.set([...'BPEE'].map(c => c.charCodeAt(0)), 0xAC); assert.deepEqual([identificar(gba).plataforma, identificar(gba).codigo], ['gba', 'BPEE']);
  const tres = new Uint8Array(0x200); tres.set([...'NCSD'].map(c => c.charCodeAt(0)), 0x100); assert.equal(identificar(tres).plataforma, '3ds'); assert.equal(identificar(new Uint8Array(0x200)).plataforma, null);
});

test('comprobador: qué está hecho sale del código, y los textos apretados se leen en las dos generaciones', () => {
  const no = id => funciones(id).filter(x => !x[1]).length; assert.deepEqual([no('hgss'), no('bw'), no('b2w2')], [0, 0, 0]); assert.ok(no('pt') > 0 && no('dp') > 0);
  assert.equal(leerTexto(apretado('Débora'), 4), 'Débora'); let n = 0n; [...'Iris'].forEach((c, i) => { n |= BigInt(c.charCodeAt(0)) << BigInt(9 * i); }); n |= 511n << 36n; assert.equal(leerTexto([0xF100, ...[0, 1, 2].map(i => Number(n >> BigInt(16 * i) & 0xFFFFn))], 5), 'Iris');
});

test('comprobador: desde la consola', () => {
  const d = mkdtempSync(join(tmpdir(), 'locke-')), lanzar = (...a) => spawnSync(process.execPath, ['herramientas/comprobar-juego.mjs', ...a], { encoding: 'utf8' });
  try {
    writeFileSync(join(d, 'a.nds'), rom()); writeFileSync(join(d, 'a.sav'), partida('hgss', { equipo: [pokemon({ pid: 7, especie: 25 })] }));
    const x = lanzar(join(d, 'a.nds'), join(d, 'a.sav')); assert.equal(x.status, 0, x.stdout + x.stderr); assert.match(x.stdout, /Nada falla\./);
    writeFileSync(join(d, 'mal.nds'), juegoDePrueba()); assert.equal(lanzar(join(d, 'mal.nds')).status, 1); assert.equal(lanzar().status, 2); assert.match(lanzar(d).stdout, /Es una carpeta/);
    const otro = r => { r.set([...'XXXE'].map(c => c.charCodeAt(0)), 12); r.set([0x56, 0xCF], 0x15C); writeFileSync(join(d, 'otro.nds'), r); return lanzar(join(d, 'otro.nds')); };
    const normal = otro(rom()), ampliado = otro(rom({ deMas: 300 })); assert.deepEqual([normal.status, ampliado.status], [1, 1]);
    assert.match(normal.stdout, /añádelo a la ficha de ese juego/); assert.match(ampliado.stdout, /794 especies.*no es compatible/); assert.doesNotMatch(ampliado.stdout, /a la ficha de ese juego/);
    writeFileSync(join(d, 'Game.ini'), ''); assert.match(lanzar(d).stdout, /RPG Maker/);
  } finally { rmSync(d, { recursive: true }); }
});
