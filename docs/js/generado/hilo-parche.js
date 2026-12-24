// Archivo generado por construir.mjs. No editar a mano.

// docs/js/nucleo/zip.js
var TABLA = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 3988292384 : n >>> 1;
  return n >>> 0;
});
function crc32(b) {
  let c = -1;
  for (let i = 0; i < b.length; i++) c = c >>> 8 ^ TABLA[(c ^ b[i]) & 255];
  return ~c >>> 0;
}

// docs/js/nucleo/parche.js
var MARCA = 827343960;
var CAB = 16;
var B = 32;
var M = 16777619;
function crearParche(base2, nueva) {
  const n = base2.length, t = nueva.length;
  let bits = 8;
  while (1 << bits < n / B * 2) bits++;
  const tabla = new Int32Array(1 << bits), giro = 32 - bits;
  const huella = (a, i) => {
    let x2 = 0;
    for (let k = 0; k < B; k++) x2 = Math.imul(x2, M) + a[i + k] | 0;
    return x2;
  };
  const casilla = (x2) => Math.imul(x2 ^ x2 >>> 15, 2654435761) >>> giro;
  for (let i = 0; i + B <= n; i += B) {
    const c = casilla(huella(base2, i));
    if (!tabla[c]) tabla[c] = i + 1;
  }
  let sale = 1;
  for (let k = 1; k < B; k++) sale = Math.imul(sale, M);
  const iguales = (i, j2) => {
    for (let k = 0; k < B; k++) if (base2[i + k] !== nueva[j2 + k]) return false;
    return true;
  };
  const ordenes = [], sueltos = [];
  const numero = (v2) => {
    while (v2 > 127) {
      ordenes.push(v2 % 128 | 128);
      v2 = Math.floor(v2 / 128);
    }
    ordenes.push(v2);
  };
  const orden = (desde, hasta, largo, salto) => {
    sueltos.push(nueva.subarray(desde, hasta));
    numero(hasta - desde);
    numero(largo);
    numero(salto < 0 ? -salto * 2 - 1 : salto * 2);
  };
  let j = 0, hecho = 0, d = 0, x = 0, vale = false;
  while (j + B <= t) {
    let i = j + d;
    if (!(i >= 0 && i + B <= n && iguales(i, j))) {
      x = vale ? x : huella(nueva, j);
      vale = true;
      i = tabla[casilla(x)] - 1;
      if (i < 0 || !iguales(i, j)) {
        if (j + B < t) x = Math.imul(x - Math.imul(nueva[j], sale) | 0, M) + nueva[j + B] | 0;
        j++;
        continue;
      }
    }
    let ini = j, fin = j + B, k = i + B;
    while (ini > hecho && i > 0 && base2[i - 1] === nueva[ini - 1]) {
      ini--;
      i--;
    }
    while (fin < t && k < n && base2[k] === nueva[fin]) {
      fin++;
      k++;
    }
    orden(hecho, ini, fin - ini, i - ini - d);
    d = i - ini;
    j = hecho = fin;
    vale = false;
  }
  if (hecho < t) orden(hecho, t, 0, 0);
  const r = new Uint8Array(CAB + ordenes.length + sueltos.reduce((s, b) => s + b.length, 0)), v = new DataView(r.buffer);
  [MARCA, n, t, ordenes.length].forEach((q, k) => v.setUint32(k * 4, q, true));
  let o = CAB;
  for (let k = 0; k < ordenes.length; k++) r[o++] = ordenes[k];
  for (const b of sueltos) {
    r.set(b, o);
    o += b.length;
  }
  return r;
}
function recorrer(base2, parche, a) {
  const mal = () => {
    throw new Error("El parche está dañado o no es de esta ROM");
  };
  if (parche.length < CAB) mal();
  const v = new DataView(parche.buffer, parche.byteOffset, parche.byteLength), t = v.getUint32(8, true), fin = CAB + v.getUint32(12, true);
  if (v.getUint32(0, true) !== MARCA || v.getUint32(4, true) !== base2.length || t > 536870912 || fin > parche.length) mal();
  let p = CAB, s = fin, o = 0, d = 0;
  const numero = () => {
    let x = 0, m = 1, b;
    do {
      if (p >= fin) mal();
      b = parche[p++];
      x += (b & 127) * m;
      m *= 128;
    } while (b > 127);
    return x;
  };
  while (p < fin) {
    const sueltos = numero(), largo = numero(), z = numero();
    d += z % 2 ? -(z + 1) / 2 : z / 2;
    const desde = o + sueltos + d;
    if (s + sueltos > parche.length || o + sueltos + largo > t || largo && (desde < 0 || desde + largo > base2.length)) mal();
    a(parche.subarray(s, s + sueltos), desde, largo, o, t);
    s += sueltos;
    o += sueltos + largo;
  }
  if (o !== t || s !== parche.length) mal();
  return t;
}
function aplicarParche(base2, parche) {
  let r = new Uint8Array(0);
  recorrer(base2, parche, (sueltos, desde, largo, o, t) => {
    if (!o) r = new Uint8Array(t);
    r.set(sueltos, o);
    r.set(base2.subarray(desde, desde + largo), o + sueltos.length);
  });
  return r;
}
function aBps(base2, parche, crcBase = crc32(base2)) {
  const r = [], cab = [], num = (l, v2) => {
    for (; ; ) {
      const x = v2 % 128;
      v2 = Math.floor(v2 / 128);
      if (!v2) {
        l.push(x | 128);
        return;
      }
      l.push(x);
      v2--;
    }
  };
  let copia = 0;
  const trozos = [], cierra = () => {
    if (r.length) {
      trozos.push(Uint8Array.from(r));
      r.length = 0;
    }
  };
  const t = recorrer(base2, parche, (sueltos, desde, largo, o2) => {
    if (sueltos.length) {
      num(r, (sueltos.length - 1) * 4 + 1);
      cierra();
      trozos.push(sueltos);
    }
    if (!largo) return;
    if (desde === o2 + sueltos.length) num(r, (largo - 1) * 4);
    else {
      num(r, (largo - 1) * 4 + 2);
      const x = desde - copia;
      num(r, Math.abs(x) * 2 + (x < 0 ? 1 : 0));
      copia = desde + largo;
    }
  });
  cierra();
  cab.push(66, 80, 83, 49);
  num(cab, base2.length);
  num(cab, t);
  num(cab, 0);
  const f = new Uint8Array(cab.length + trozos.reduce((s, x) => s + x.length, 0) + 12), v = new DataView(f.buffer);
  f.set(cab);
  let o = cab.length;
  for (const x of trozos) {
    f.set(x, o);
    o += x.length;
  }
  v.setUint32(o, crcBase, true);
  v.setUint32(o + 4, crc32(aplicarParche(base2, parche)), true);
  v.setUint32(o + 8, crc32(f.subarray(0, o + 8)), true);
  return f;
}

// docs/js/nucleo/hilo-parche.js
var base;
var crc;
onmessage = ({ data }) => {
  try {
    if (data.base) {
      base = new Uint8Array(data.base);
      crc = void 0;
    }
    if (data.nueva) {
      const b = new Uint8Array(data.nueva), parche = crearParche(base, b), vuelta = aplicarParche(base, parche);
      if (vuelta.length !== b.length || vuelta.some((x, i) => x !== b[i])) throw new Error("El parche no reproduce la ROM");
      postMessage({ r: parche }, [parche.buffer]);
    } else if (data.parche) {
      const bps = aBps(base, data.parche, crc ??= crc32(base));
      postMessage({ r: bps }, [bps.buffer]);
    }
  } catch (e) {
    postMessage({ error: e.message });
  }
};
