// Un juego de DS mínimo y propio, para probar la página sin ninguna ROM comercial.
// La pantalla de arriba cambia de color con los botones y la de abajo es fija.
//   node pruebas/juego-de-prueba.js /ruta/prueba.nds
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { crc16 } from '../docs/js/nucleo/partida.js';

export function juegoDePrueba() {
  const rom = new Uint8Array(0x100000), v = new DataView(rom.buffer);
  const texto = (o, t) => [...t].forEach((c, i) => { rom[o + i] = c.charCodeAt(0); });

  // ARM9: instrucciones ya codificadas; `cargar` lee una constante de la tabla del final
  const cod = [], tabla = [];
  const cargar = (reg, valor) => { tabla.push([cod.length, reg, valor]); cod.push(0); };
  for (const [dir, valor] of [
    [0x04000304, 0x820F],                             // enciende las dos pantallas
    [0x04000000, 0x10000], [0x04001000, 0x10000],     // solo el color de fondo
    [0x05000400, 0x7E10]                              // pantalla de abajo
  ]) { cargar(0, dir); cargar(1, valor); cod.push(0xE5801000); }   // str r1,[r0]
  const bucle = cod.length;
  cargar(0, 0x04000130);
  cod.push(0xE1D010B0, 0xE1E01001, 0xE20110FF, 0xE1A01281, 0xE381101F);   // r1 = botones pulsados << 5 | rojo
  cargar(0, 0x05000000);
  cod.push(0xE1C010B0);                               // strh r1,[r0]
  cod.push((0xEA000000 | (bucle - cod.length - 2) & 0xFFFFFF) >>> 0);
  for (const [i, reg, valor] of tabla) { cod[i] = (0xE59F0000 | reg << 12 | (cod.length - i - 2) * 4) >>> 0; cod.push(valor); }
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
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) writeFileSync(process.argv[2] || 'prueba.nds', juegoDePrueba());
