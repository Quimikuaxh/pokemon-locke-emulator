import { crc32 } from './zip.js';
// Parche entre dos ROM: qué trozos de la nueva están en la base, y dónde, más los bytes que no están.
// Encuentra también lo que ha cambiado de sitio: los randomizadores recolocan archivos dentro de la ROM, y comparando byte a byte
// en la misma posición (como IPS) el parche saldría casi tan grande como el juego.
//   'XDP1' | tamaño base | tamaño nueva | tamaño de las órdenes | órdenes | bytes nuevos
// Cada orden: bytes nuevos que van antes, bytes que se copian, y salto respecto a donde acabó la copia anterior.
const MARCA = 0x31504458, CAB = 16, B = 32, M = 0x01000193;

export function crearParche(base, nueva) {
  const n = base.length, t = nueva.length;
  // Índice de la base cada 32 bytes
  let bits = 8; while ((1 << bits) < n / B * 2) bits++;
  const tabla = new Int32Array(1 << bits), giro = 32 - bits;
  const huella = (a, i) => { let x = 0; for (let k = 0; k < B; k++) x = Math.imul(x, M) + a[i + k] | 0; return x; };
  const casilla = x => Math.imul(x ^ x >>> 15, 0x9E3779B1) >>> giro;
  for (let i = 0; i + B <= n; i += B) { const c = casilla(huella(base, i)); if (!tabla[c]) tabla[c] = i + 1; }
  let sale = 1; for (let k = 1; k < B; k++) sale = Math.imul(sale, M);
  const iguales = (i, j) => { for (let k = 0; k < B; k++) if (base[i + k] !== nueva[j + k]) return false; return true; };

  const ordenes = [], sueltos = [];
  const numero = v => { while (v > 127) { ordenes.push(v % 128 | 128); v = Math.floor(v / 128); } ordenes.push(v); };
  const orden = (desde, hasta, largo, salto) => { sueltos.push(nueva.subarray(desde, hasta)); numero(hasta - desde); numero(largo); numero(salto < 0 ? -salto * 2 - 1 : salto * 2); };
  let j = 0, hecho = 0, d = 0, x = 0, vale = false;
  while (j + B <= t) {
    // Lo normal es que siga donde iba; si no, se busca en el índice
    let i = j + d;
    if (!(i >= 0 && i + B <= n && iguales(i, j))) {
      x = vale ? x : huella(nueva, j); vale = true;
      i = tabla[casilla(x)] - 1;
      if (i < 0 || !iguales(i, j)) {
        if (j + B < t) x = Math.imul(x - Math.imul(nueva[j], sale) | 0, M) + nueva[j + B] | 0;
        j++; continue;
      }
    }
    let ini = j, fin = j + B, k = i + B;
    while (ini > hecho && i > 0 && base[i - 1] === nueva[ini - 1]) { ini--; i--; }
    while (fin < t && k < n && base[k] === nueva[fin]) { fin++; k++; }
    orden(hecho, ini, fin - ini, i - ini - d);
    d = i - ini; j = hecho = fin; vale = false;
  }
  if (hecho < t) orden(hecho, t, 0, 0);

  const r = new Uint8Array(CAB + ordenes.length + sueltos.reduce((s, b) => s + b.length, 0)), v = new DataView(r.buffer);
  [MARCA, n, t, ordenes.length].forEach((q, k) => v.setUint32(k * 4, q, true));
  let o = CAB; for (let k = 0; k < ordenes.length; k++) r[o++] = ordenes[k];
  for (const b of sueltos) { r.set(b, o); o += b.length; }
  return r;
}

/** Recorre las órdenes: a(bytes nuevos, dónde empieza en la base lo que se copia, cuánto). Devuelve el tamaño de la ROM nueva. */
function recorrer(base, parche, a) {
  const mal = () => { throw new Error('El parche está dañado o no es de esta ROM'); };
  if (parche.length < CAB) mal();
  const v = new DataView(parche.buffer, parche.byteOffset, parche.byteLength), t = v.getUint32(8, true), fin = CAB + v.getUint32(12, true);
  if (v.getUint32(0, true) !== MARCA || v.getUint32(4, true) !== base.length || t > 0x20000000 || fin > parche.length) mal();
  let p = CAB, s = fin, o = 0, d = 0;
  const numero = () => { let x = 0, m = 1, b; do { if (p >= fin) mal(); b = parche[p++]; x += (b & 127) * m; m *= 128; } while (b > 127); return x; };
  while (p < fin) {
    const sueltos = numero(), largo = numero(), z = numero();
    d += z % 2 ? -(z + 1) / 2 : z / 2;
    const desde = o + sueltos + d;
    if (s + sueltos > parche.length || o + sueltos + largo > t || largo && (desde < 0 || desde + largo > base.length)) mal();
    a(parche.subarray(s, s + sueltos), desde, largo, o, t);
    s += sueltos; o += sueltos + largo;
  }
  if (o !== t || s !== parche.length) mal();
  return t;
}

export function aplicarParche(base, parche) {
  let r = new Uint8Array(0);
  recorrer(base, parche, (sueltos, desde, largo, o, t) => { if (!o) r = new Uint8Array(t); r.set(sueltos, o); r.set(base.subarray(desde, desde + largo), o + sueltos.length); });
  return r;
}

/** El mismo parche en formato .bps, para usarlo fuera de la web con los programas habituales. `crcBase`: para no repetir su cálculo. */
export function aBps(base, parche, crcBase = crc32(base)) {
  const r = [], cab = [], num = (l, v) => { for (;;) { const x = v % 128; v = Math.floor(v / 128); if (!v) { l.push(x | 128); return; } l.push(x); v--; } };
  let copia = 0; const trozos = [], cierra = () => { if (r.length) { trozos.push(Uint8Array.from(r)); r.length = 0; } };
  const t = recorrer(base, parche, (sueltos, desde, largo, o) => {
    if (sueltos.length) { num(r, (sueltos.length - 1) * 4 + 1); cierra(); trozos.push(sueltos); }
    if (!largo) return;
    if (desde === o + sueltos.length) num(r, (largo - 1) * 4);
    else { num(r, (largo - 1) * 4 + 2); const x = desde - copia; num(r, Math.abs(x) * 2 + (x < 0 ? 1 : 0)); copia = desde + largo; }
  });
  cierra(); cab.push(0x42, 0x50, 0x53, 0x31); num(cab, base.length); num(cab, t); num(cab, 0);
  const f = new Uint8Array(cab.length + trozos.reduce((s, x) => s + x.length, 0) + 12), v = new DataView(f.buffer);
  f.set(cab); let o = cab.length; for (const x of trozos) { f.set(x, o); o += x.length; }
  v.setUint32(o, crcBase, true); v.setUint32(o + 4, crc32(aplicarParche(base, parche)), true); v.setUint32(o + 8, crc32(f.subarray(0, o + 8)), true);
  return f;
}
