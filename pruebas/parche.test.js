import test from 'node:test';
import assert from 'node:assert/strict';
import { crearParche, aplicarParche, aBps } from '../docs/js/nucleo/parche.js';
import { hacerZip, crc32 } from '../docs/js/nucleo/zip.js';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const azar = (n, s) => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) { s = Math.imul(s, 1103515245) + 12345 | 0; b[i] = s >>> 16; } return b; };
const unir = (...l) => Uint8Array.from(l.flatMap(b => [...b]));
const base = azar(200000, 7);
const vuelve = (a, b) => { const p = crearParche(a, b); assert.deepEqual(aplicarParche(a, p), b); return p.length; };

test('reproduce la ROM y solo lleva lo que cambia', () => {
  const nueva = base.slice(); for (let i = 5000; i < 190000; i += 997) nueva[i] ^= 0x5A;
  assert.ok(vuelve(base, nueva) < 186 * 6 + 16);
  assert.ok(vuelve(base, base) < 30);
});
test('encuentra lo que ha cambiado de sitio', () => {
  const nueva = unir(base.subarray(0, 40000), azar(123, 3), base.subarray(120000), base.subarray(40000, 120000));
  assert.ok(vuelve(base, nueva) < 220);
});
test('casos límite: tamaños distintos, vacías, muy cortas y zonas repetidas', () => {
  for (const [a, b] of [[base, base.subarray(0, 777)], [base.subarray(0, 777), base], [new Uint8Array(0), base], [base, new Uint8Array(0)], [azar(31, 1), azar(31, 2)],
    [new Uint8Array(5000), new Uint8Array(90000)], [new Uint8Array(90000).fill(255), unir(azar(70, 4), new Uint8Array(5000).fill(255))], [base, azar(3000, 99)]]) vuelve(a, b.slice());
});
test('un parche dañado o de otra ROM no se aplica', () => {
  const nueva = base.slice(); nueva.fill(1, 500, 900);
  const p = crearParche(base, nueva);
  assert.throws(() => aplicarParche(base.subarray(1), p), /dañado/);
  for (const q of [p.subarray(0, 10), p.subarray(0, p.length - 1), unir(p, [0]), unir([0], p.subarray(1))]) assert.throws(() => aplicarParche(base, q), /dañado/);
});

/** Lector de .bps escrito aparte, siguiendo la descripción del formato. */
function leerBps(base, f) {
  const v = new DataView(f.buffer, f.byteOffset, f.length), fin = f.length - 12; let p = 4, o = 0, rel = 0, relT = 0;
  assert.equal(new TextDecoder().decode(f.subarray(0, 4)), 'BPS1');
  assert.equal(v.getUint32(fin + 8, true), crc32(f.subarray(0, fin + 8))); assert.equal(v.getUint32(fin, true), crc32(base));
  const num = () => { let d = 0, s = 1; for (;;) { const x = f[p++]; d += (x & 127) * s; if (x & 128) return d; s *= 128; d += s; } };
  assert.equal(num(), base.length); const r = new Uint8Array(num()), extra = num(); p += extra;
  while (p < fin) {
    const a = num(), n = Math.floor(a / 4) + 1, salto = () => { const x = num(); return (x % 2 ? -1 : 1) * Math.floor(x / 2); };
    if (a % 4 === 0) r.set(base.subarray(o, o + n), o);
    else if (a % 4 === 1) { r.set(f.subarray(p, p + n), o); p += n; }
    else if (a % 4 === 2) { rel += salto(); r.set(base.subarray(rel, rel + n), o); rel += n; }
    else { relT += salto(); for (let i = 0; i < n; i++) r[o + i] = r[relT++]; }
    o += n;
  }
  assert.equal(o, r.length); assert.equal(v.getUint32(fin + 4, true), crc32(r));
  return r;
}
test('el parche exportado en .bps da la misma ROM', () => {
  for (const nueva of [base.map((x, i) => i % 5000 ? x : x ^ 9), unir(base.subarray(0, 40000), azar(200, 3), base.subarray(120000), base.subarray(40000, 120000)), azar(500, 8), base.slice()])
    assert.deepEqual(leerBps(base, aBps(base, crearParche(base, nueva))), nueva);
});
test('el .zip lo abre un programa ajeno, con carpetas y tildes', async () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
  const d = mkdtempSync(join(tmpdir(), 'zip-'));
  try {
    writeFileSync(join(d, 'a.zip'), new Uint8Array(await (await hacerZip([{ nombre: 'partidas/Lucía P./uno.sav', datos: base }, { nombre: 'vacío.txt', datos: '' }, { nombre: 'ñ.csv', datos: 'á;é' }])).arrayBuffer()));
    const sale = execFileSync('python3', ['-c', 'import zipfile,sys,json;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(json.dumps([[i.filename,i.file_size] for i in z.infolist()]));print(z.read("ñ.csv").decode())', join(d, 'a.zip')]).toString().split('\n');
    assert.deepEqual(JSON.parse(sale[0]), [['partidas/Lucía P./uno.sav', base.length], ['vacío.txt', 0], ['ñ.csv', 5]]); assert.equal(sale[1], 'á;é');
  } finally { rmSync(d, { recursive: true }); }
});
