// Un juego de DS mínimo y propio, para probar la página sin ninguna ROM comercial.
// También uno de GBA. La pantalla de arriba cambia de color con los botones y la de abajo es fija.
//   node pruebas/juego-de-prueba.js /ruta/prueba.nds
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { crc16 } from '../docs/js/nucleo/partida.js';
import { JUEGOS } from '../docs/js/nucleo/juegos/index.js';

/** Instrucciones de ARM ya codificadas: escribe cada [dirección, valor] y después cambia el color del fondo con los botones, sin parar. */
function codigoDe(inicio) {
  const cod = [], tabla = [], cargar = (reg, valor) => { tabla.push([cod.length, reg, valor]); cod.push(0); };   // cargar lee una constante de la tabla del final
  for (const [dir, valor] of inicio) { cargar(0, dir); cargar(1, valor); cod.push(0xE5801000); }   // str r1,[r0]
  const bucle = cod.length;
  cargar(0, 0x04000130);
  cod.push(0xE1D010B0, 0xE1E01001, 0xE20110FF, 0xE1A01281, 0xE381101F);   // r1 = botones pulsados << 5 | rojo
  cargar(0, 0x05000000);
  cod.push(0xE1C010B0);                               // strh r1,[r0]
  cod.push((0xEA000000 | (bucle - cod.length - 2) & 0xFFFFFF) >>> 0);
  for (const [i, reg, valor] of tabla) { cod[i] = (0xE59F0000 | reg << 12 | (cod.length - i - 2) * 4) >>> 0; cod.push(valor); }
  return cod;
}

/** Lo mismo para GBA, con el código del juego que se pida. Deja en su sitio los tres punteros por los que se encuentra la memoria. */
export function juegoDeGba(id = 'esm') {
  const { punteros, separa } = JUEGOS[id].partida.memoria, en = 0x03000000 + punteros, juego = 0x02025A00;
  const rom = new Uint8Array(0x100000), v = new DataView(rom.buffer), texto = (o, t) => [...t].forEach((c, i) => { rom[o + i] = c.charCodeAt(0); });
  v.setUint32(0, 0xEA00002E, true);                   // salta la cabecera
  texto(0xA0, 'PRUEBA LOCK'); texto(0xAC, JUEGOS[id].codigos[0] + 'S01'); rom[0xB2] = 0x96;
  let suma = -0x19; for (let i = 0xA0; i < 0xBD; i++) suma -= rom[i]; rom[0xBD] = suma & 0xFF;
  codigoDe([[0x04000000, 0], [en, juego], [en + 4, juego - separa[0]], [en + 8, juego + separa[1]]]).forEach((x, i) => v.setUint32(0xC0 + i * 4, x, true));
  texto(0x1000, 'FLASH1M_V103');                      // así sabe el emulador que la partida es de 128 KB
  return rom;
}

export function juegoDePrueba() {
  const rom = new Uint8Array(0x100000), v = new DataView(rom.buffer);
  const texto = (o, t) => [...t].forEach((c, i) => { rom[o + i] = c.charCodeAt(0); });

  const cod = codigoDe([
    [0x04000304, 0x820F],                             // enciende las dos pantallas
    [0x04000000, 0x10000], [0x04001000, 0x10000],     // solo el color de fondo
    [0x05000400, 0x7E10]                              // pantalla de abajo
  ]);
  cod.forEach((x, i) => v.setUint32(0x200 + i * 4, x, true));
  v.setUint32(0x1000, 0xEAFFFFFE, true);              // ARM7: se queda en bucle

  texto(0, 'PRUEBA LOCKE'); texto(12, 'IPKE'); texto(16, '01');   // código de HeartGold: así se elige ese perfil
  rom[0x14] = 3;
  [[0x20, 0x200], [0x24, 0x02000000], [0x28, 0x02000000], [0x2C, cod.length * 4],
    [0x30, 0x1000], [0x34, 0x02380000], [0x38, 0x02380000], [0x3C, 4],
    [0x80, 0x2000], [0x84, 0x200]].forEach(([o, x]) => v.setUint32(o, x, true));
  v.setUint16(0x15E, crc16(rom, 0, 0x15E), true);
  return rom;
}

/** El mismo juego con entrenadores de HeartGold: { n.º: [niveles de su equipo] }. ataques y objeto: con los suyos propios, que ocupan más. */
export function conEntrenadores(quienes, { ataques = false, objeto = false, rutas = ['5', '6'] } = {}) {
  const rom = juegoDePrueba(), v = new DataView(rom.buffer), tam = 8 + (ataques ? 8 : 0) + (objeto ? 2 : 0), n = Math.max(...Object.keys(quienes).map(Number)) + 1;
  const datos = [], equipos = [];
  for (let i = 0; i < n; i++) {
    const ns = quienes[i] || [], d = new Uint8Array(20), e = new Uint8Array(Math.ceil(ns.length * tam / 4) * 4), w = new DataView(e.buffer);
    d[0] = (ataques ? 1 : 0) | (objeto ? 2 : 0); d[3] = ns.length; ns.forEach((x, k) => { w.setUint16(k * tam + 2, x, true); w.setUint16(k * tam + 4, 16, true); });
    datos.push(d); equipos.push(e);
  }
  return conArchivos({ ['a/0/5/' + rutas[0]]: narc(datos), ['a/0/5/' + rutas[1]]: narc(equipos) });
}
/** El mismo juego con esos archivos dentro: { ruta: contenido }. */
export function conArchivos(contenido) {
  const base = juegoDePrueba(), rutas = Object.keys(contenido), carpetas = [''];
  for (const r of rutas) r.split('/').slice(0, -1).reduce((d, t) => { const y = d + t + '/'; if (!carpetas.includes(y)) carpetas.push(y); return y; }, '');
  // Cada carpeta: su índice en la cabecera y su lista de nombres detrás. Los archivos se numeran seguidos dentro de cada una
  const bytes = t => [...t].map(c => c.charCodeAt(0)), orden = [], listas = carpetas.map(c => {
    const primero = orden.length, l = []; for (const r of rutas) { const t = r.slice(c.length); if (r.startsWith(c) && !t.includes('/')) { orden.push(r); l.push(t.length, ...bytes(t)); } }
    carpetas.forEach((x, i) => { const t = x.slice(c.length, -1); if (x !== c && x.startsWith(c) && !t.includes('/')) l.push(0x80 | t.length, ...bytes(t), i, 0xF0); });
    return { primero, l: [...l, 0] };
  });
  const fnt = 0x4000, fat = 0x4800, datos = 0x5000, rom = new Uint8Array(Math.max(base.length, datos + rutas.reduce((t, r) => t + contenido[r].length + 3, 0))), v = new DataView(rom.buffer); rom.set(base);
  let o = carpetas.length * 8, fin = datos;
  listas.forEach(({ primero, l }, i) => { v.setUint32(fnt + i * 8, o, true); v.setUint16(fnt + i * 8 + 4, primero, true); v.setUint16(fnt + i * 8 + 6, i ? 0xF000 : carpetas.length, true); rom.set(l, fnt + o); o += l.length; });
  orden.forEach((r, i) => { const b = contenido[r]; rom.set(b, fin); v.setUint32(fat + i * 8, fin, true); v.setUint32(fat + i * 8 + 4, fin + b.length, true); fin += b.length + 3 & ~3; });
  [[0x40, fnt], [0x44, o], [0x48, fat], [0x4C, orden.length * 8]].forEach(([d, x]) => v.setUint32(d, x, true));
  v.setUint16(0x15E, crc16(rom, 0, 0x15E), true);
  return rom;
}
export function narc(archivos) {
  const largo = archivos.reduce((t, a) => t + a.length, 0), btaf = 12 + archivos.length * 8, b = new Uint8Array(16 + btaf + 16 + 8 + largo), v = new DataView(b.buffer);
  [[0, 0x4352414E], [4, 0x0100FFFE], [8, b.length], [12, 0x00030010], [16, 0x46415442], [20, btaf], [24, archivos.length], [16 + btaf, 0x464E5442], [20 + btaf, 16], [32 + btaf, 0x46494D47], [36 + btaf, 8 + largo]].forEach(([d, x]) => v.setUint32(d, x, true));
  let o = 0; archivos.forEach((a, i) => { v.setUint32(28 + i * 8, o, true); b.set(a, 40 + btaf + o); o += a.length; v.setUint32(32 + i * 8, o, true); });
  return b;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) writeFileSync(process.argv[2] || 'prueba.nds', juegoDePrueba());
