// Un .zip sencillo, sin dependencias, y la suma CRC-32 que comparten el .zip y los parches .bps.
const TABLA = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; });
export function crc32(b) { let c = -1; for (let i = 0; i < b.length; i++) c = c >>> 8 ^ TABLA[(c ^ b[i]) & 255]; return ~c >>> 0; }

const comprimir = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
/** archivos: [{ nombre, datos: Uint8Array | texto }]. Un nombre con «/» crea carpetas. */
export async function hacerZip(archivos, cuando = new Date()) {
  const partes = [], indice = []; let o = 0;
  const fecha = (Math.max(cuando.getFullYear(), 1980) - 1980 << 9 | cuando.getMonth() + 1 << 5 | cuando.getDate()) * 65536 + (cuando.getHours() << 11 | cuando.getMinutes() << 5 | cuando.getSeconds() >> 1);
  for (const { nombre, datos } of archivos) {
    const n = new TextEncoder().encode(nombre), d = typeof datos === 'string' ? new TextEncoder().encode(datos) : datos, z = await comprimir(d);
    // Lo común a la cabecera de cada archivo y a su entrada del índice. 0x800: nombres en UTF-8
    const comun = new DataView(new ArrayBuffer(26)); [20, 0x800, 8].forEach((x, i) => comun.setUint16(i * 2, x, true));
    [fecha, crc32(d), z.length, d.length].forEach((x, i) => comun.setUint32(6 + i * 4, x, true)); comun.setUint16(22, n.length, true);
    const cab = new Uint8Array(30), ent = new Uint8Array(46), c = new Uint8Array(comun.buffer);
    cab.set([0x50, 0x4B, 3, 4]); cab.set(c, 4);
    ent.set([0x50, 0x4B, 1, 2, 20, 0]); ent.set(c, 6); new DataView(ent.buffer).setUint32(42, o, true);
    partes.push(cab, n, z); indice.push(ent, n); o += 30 + n.length + z.length;
  }
  const fin = new DataView(new ArrayBuffer(22)), tam = indice.reduce((s, x) => s + x.length, 0);
  fin.setUint32(0, 0x06054B50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true); fin.setUint32(12, tam, true); fin.setUint32(16, o, true);
  return new Blob([...partes, ...indice, fin.buffer], { type: 'application/zip' });
}
