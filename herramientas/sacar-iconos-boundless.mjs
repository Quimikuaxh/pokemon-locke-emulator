// Saca de la ROM de Boundless Black 2 los dibujos que le faltan a la web, para herramientas/generar-iconos.py: los objetos nuevos y los entrenadores que no salen en otro juego.
// Uso: node sacar-iconos-boundless.mjs BOUNDLESS.nds CARPETA      Después, python3 generar-iconos.py CARPETA
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { archivos, narc } from '../docs/js/nucleo/rom.js';
import { OBJETOS_BOUNDLESS } from '../docs/js/nucleo/datos-boundless.js';
import { casillaObjeto, objetoAmpliado } from '../docs/js/nucleo/pk.js';
import { PERFILES } from '../docs/js/nucleo/partida.js';

// Qué dibujo del juego es cada uno: la ROM los guarda por clase de entrenador, sin nombre
const ENTRENADORES = { valerie: 306, clemont: 200, korrina: 259, guzma: 214, lusamine: 269, eusine: 237, xerosic: 315, calem: 199, lysandre: 271, hilda: 145, hilbert: 144, az: 194 };

const u16 = (b, o) => b[o] | b[o + 1] << 8, u32 = (b, o) => (u16(b, o) | u16(b, o + 2) << 16) >>> 0;
/** Deshace la compresión LZ11 de la DS. Lo que no la lleva se queda igual. */
function descomprimir(b) {
  if (b[0] !== 0x11) return b;
  const r = new Uint8Array(b[1] | b[2] << 8 | b[3] << 16); let n = 0, p = 4;
  while (n < r.length) for (let f = b[p++], k = 7; k >= 0 && n < r.length; k--) {
    if (!(f >> k & 1)) { r[n++] = b[p++]; continue; }
    const tipo = b[p] >> 4; let largo;
    if (tipo > 1) largo = tipo + 1;
    else if (!tipo) { largo = ((b[p] & 15) << 4 | b[p + 1] >> 4) + 0x11; p++; } else { largo = ((b[p] & 15) << 12 | b[p + 1] << 4 | b[p + 2] >> 4) + 0x111; p += 2; }
    const atras = ((b[p] & 15) << 8 | b[p + 1]) + 1; p += 2; for (; largo; largo--, n++) r[n] = r[n - atras];
  }
  return r;
}
const parte = (b, letras) => { for (let o = 0x10; o < b.length; o += 4) if (String.fromCharCode(...b.subarray(o, o + 4)) === letras) return o; throw new Error('Falta ' + letras); };
function paleta(b) { const c = descomprimir(b), o = parte(c, 'TTLP') + 0x18; return n => { const x = u16(c, o + n * 2); return [0, 5, 10].map(d => Math.round((x >> d & 31) * 255 / 31)); }; }
/** Casillas de 8×8 con 16 colores. trozos: [columna, fila, ancho, alto], en casillas, en el orden en que van guardadas. */
function dibujo(b, pal, lado, trozos) {
  const c = descomprimir(b), o = parte(c, 'RAHC') + 0x20, r = new Uint8Array(lado * lado * 4); let t = 0;
  for (const [x, y, w, h] of trozos) for (let i = 0; i < w * h; i++, t++) for (let k = 0; k < 64; k++) {
    const v = c[o + t * 32 + (k >> 1)] >> (k & 1) * 4 & 15; if (!v) continue;
    r.set([...pal(v), 255], (((y + (i / w | 0)) * 8 + (k >> 3)) * lado + (x + i % w) * 8 + (k & 7)) * 4);
  }
  return png(r, lado);
}
function png(px, lado) {
  const trozo = (tipo, d) => { const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length); b.write(tipo, 4, 'latin1'); b.set(d, 8); b.writeUInt32BE(crc32(b.subarray(4, -4)), d.length + 8); return b; };
  const cab = Buffer.alloc(13); cab.writeUInt32BE(lado); cab.writeUInt32BE(lado, 4); cab.set([8, 6], 8);
  const filas = Buffer.alloc((lado * 4 + 1) * lado); for (let y = 0; y < lado; y++) filas.set(px.subarray(y * lado * 4, (y + 1) * lado * 4), y * (lado * 4 + 1) + 1);
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), trozo('IHDR', cab), trozo('IDAT', deflateSync(filas)), trozo('IEND', Buffer.alloc(0))]);
}

const [ruta, carpeta] = process.argv.slice(2); if (!carpeta) { console.error('Uso: node sacar-iconos-boundless.mjs BOUNDLESS.nds CARPETA'); process.exit(2); }
const F = archivos(new Uint8Array(readFileSync(ruta))), objetos = narc(F.get('a/0/2/5')), gente = narc(F.get('a/0/7/1')), mapa = {};
for (const d of ['objetos', 'entrenadores']) mkdirSync(join(carpeta, d), { recursive: true });
// Los objetos nuevos siguen a los de Negro 2, dibujo y paleta, en el orden de sus números. Delante van otros dos, los Prismas
Object.keys(OBJETOS_BOUNDLESS).forEach((n, i) => {
  const o = 1029 + i * 2, nombre = `boundless-${n}`; mapa[casillaObjeto(objetoAmpliado(+n, PERFILES.bb2.ampliado))] = nombre;
  writeFileSync(join(carpeta, 'objetos', nombre + '.png'), dibujo(objetos[o], paleta(objetos[o + 1]), 32, [[0, 0, 4, 4]]));
});
writeFileSync(join(carpeta, 'mapa.json'), JSON.stringify(mapa));
// Ocho archivos por dibujo: el primero es el de frente, de 80×80 en seis trozos, y el último su paleta
for (const [nombre, n] of Object.entries(ENTRENADORES)) writeFileSync(join(carpeta, 'entrenadores', nombre + '-bb.png'), dibujo(gente[n * 8], paleta(gente[n * 8 + 7]), 80, [[0, 0, 8, 8], [8, 0, 2, 4], [8, 4, 2, 4], [0, 8, 4, 2], [4, 8, 4, 2], [8, 8, 2, 2]]));
console.log(Object.keys(mapa).length, 'objetos y', Object.keys(ENTRENADORES).length, 'entrenadores');
