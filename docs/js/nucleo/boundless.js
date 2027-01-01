// Lo que Boundless Black 2 añade a la partida de Negro 2: un bloque propio en secciones y dos huellas, la de la partida y la de ese bloque.
// La huella se calcula aquí, y no con la del navegador, porque aquella solo se puede pedir esperando y cerrar una partida no espera.
const u16 = (b, o) => b[o] | b[o + 1] << 8;
const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
const p32 = (b, o, v) => { b[o] = v; b[o + 1] = v >>> 8; b[o + 2] = v >>> 16; b[o + 3] = v >>> 24; };
const letras = t => new TextEncoder().encode(t);

const RAIZ = [], CUBICA = [];
for (let n = 2; CUBICA.length < 64; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { const f = x => (x % 1) * 2 ** 32 | 0; if (RAIZ.length < 8) RAIZ.push(f(n ** 0.5)); CUBICA.push(f(n ** (1 / 3))); } }
/** SHA-256 de varios trozos seguidos. */
export function sha256(...trozos) {
  const largo = trozos.reduce((n, t) => n + t.length, 0), m = new Uint8Array((largo + 9 + 63) & ~63), v = new DataView(m.buffer), H = Int32Array.from(RAIZ), w = new Int32Array(64);
  let o = 0; for (const t of trozos) { m.set(t, o); o += t.length; } m[o] = 0x80; v.setUint32(m.length - 4, largo * 8);
  const gira = (x, n) => x >>> n | x << 32 - n;
  for (o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 64; i++) { if (i < 16) { w[i] = v.getInt32(o + i * 4); continue; } const a = w[i - 15], z = w[i - 2]; w[i] = w[i - 16] + w[i - 7] + (gira(a, 7) ^ gira(a, 18) ^ a >>> 3) + (gira(z, 17) ^ gira(z, 19) ^ z >>> 10); }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const x = h + (gira(e, 6) ^ gira(e, 11) ^ gira(e, 25)) + (e & f ^ ~e & g) + CUBICA[i] + w[i] | 0, y = (gira(a, 2) ^ gira(a, 13) ^ gira(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      h = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] += x; });
  }
  const r = new Uint8Array(32), s = new DataView(r.buffer); H.forEach((x, i) => s.setInt32(i * 4, x)); return r;
}

/** El bloque propio: cabecera (largo del contenido en +0x0C, n.º de guardado en +0x14, huella de la partida en +0x34 y la suya en +0x54), contenido, 0xFF hasta FIN y una marca.
    El contenido empieza por la Pokédex, con una lista de formas vistas al final que crece, y detrás van las secciones: cuatro letras, versión, tamaño y datos. */
const CABECERA = 0x80, FORMAS = 0x44DC, MAXIMO = 0x5658, FIN = 0x1FFF0, FIRMA = letras('B2DEXEXT'), ORDEN = ['ITEM', 'EVNT', 'FUSN', 'TMHM', 'RGNF', 'RGNV', 'HVAR'];
/** { letras: dónde empiezan sus datos } del bloque que hay en o, o null si no cuadra. */
export function secciones(b, o) {
  if (FIRMA.some((x, i) => b[o + i] !== x)) return null;
  const ini = o + CABECERA, fin = ini + u32(b, o + 0x0C), r = {}; if (fin - ini > MAXIMO) return null;
  let p = ini + FORMAS + 4 + u16(b, ini + FORMAS) * 20;
  while (p < fin) { r[String.fromCharCode(...b.subarray(p, p + 4))] = p + 8; p += 8 + u16(b, p + 6); }
  return p === fin ? r : null;
}
/** Dónde está el bloque propio del último guardado, o -1. Hay dos copias que se turnan: vale la del mismo guardado que la partida o, si no se pide esa, la anterior más cercana. */
export function bloqueDe(b, base, P, justo = false) {
  const suyo = u32(b, base + P.sumas + P.sumasTam), c = P.ampliado.copias.filter(o => secciones(b, o) && (justo ? u32(b, o + 0x14) === suyo : u32(b, o + 0x14) <= suyo));
  return c.sort((x, y) => u32(b, y + 0x14) - u32(b, x + 0x14))[0] ?? -1;
}
/** Dónde están los datos de una sección, creándola en su sitio si no está. */
export function conSeccion(b, o, nombre, tam) {
  const hay = secciones(b, o); if (hay[nombre]) return hay[nombre];
  const ini = o + CABECERA, fin = ini + u32(b, o + 0x0C), sigue = ORDEN.slice(ORDEN.indexOf(nombre) + 1).map(s => hay[s]).find(Boolean), p = sigue ? sigue - 8 : fin; if (fin - ini + 8 + tam > MAXIMO) throw new Error('No cabe en el bloque propio');
  b.copyWithin(p + 8 + tam, p, fin); b.fill(0, p, p + 8 + tam); b.set(letras(nombre), p); b[p + 4] = 1; b[p + 6] = tam; b[p + 7] = tam >> 8; p32(b, o + 0x0C, fin - ini + 8 + tam); return p + 8;
}

// Lo que ocupan los 90 bloques de Negro 2, en orden. Cada uno empieza en el siguiente múltiplo de 256, dejando 4 bytes para su suma
const LARGOS = [0x3E0, ...Array(24).fill(0xFF0), 0x9EC, 0x534, 0xB0, 0xA8, 0x1338, 0x7C4, 0xD54, 0x94, 0x658, 0xA94, 0x1AC, 0x3EC, 0x5C, 0x1E0, 0xA8, 0x460, 0x1400, 0x2A4, 0xE0, 0x34C, 0x4E0, 0xF8, 0x2FC, 0x94, 0x35C, 0x1D4, 0x1E0, 0xF0, 0x1B4, 0x4DC, 0x34, 0x3C, 0x1AC, 0xB90, 0xAC, 0x850,
  0x284, 0x10, 0xA8, 0x16C, 0x80, 0xFC, 0x16A8, 0x498, 0x60, 0xFC, 0x3E4, 0xF0, ...Array(16).fill(0xFF0), 0x290], MARCA = letras('B2DEX-native-v2\0');
/** Rehace la copia de la partida y las dos huellas, con las sumas ya puestas. ext: el bloque propio de ese guardado. El juego no carga una partida en la que no cuadren. */
export function sellar(b, ext, P) {
  const fin = P.sumas + P.sumasTam + 0x10, trozos = [MARCA]; b.copyWithin(P.ranura, 0, fin);
  LARGOS.reduce((o, n, i) => { const c = new Uint8Array(8); p32(c, 0, i); p32(c, 4, n); trozos.push(c, b.subarray(o, o + n)); return o + n + 4 + 255 & ~255; }, 0);
  b.set(sha256(...trozos, b.subarray(P.sumas, fin)), ext + 0x34);
  const acaba = ext + CABECERA + u32(b, ext + 0x0C); b.fill(0xFF, acaba, ext + FIN);
  b.fill(0, ext + 0x54, ext + 0x74); b.set(sha256(b.subarray(ext, acaba)), ext + 0x54);
}
