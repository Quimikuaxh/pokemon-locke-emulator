// Hilo aparte: con ROM enteras, sacar o convertir un parche dejaría la página parada unos segundos.
// Primero se manda `base`. Después, `nueva` para sacar su parche, o `parche` para pasarlo a .bps.
import { crearParche, aplicarParche, aBps } from './parche.js';
import { crc32 } from './zip.js';
let base, crc;
onmessage = ({ data }) => {
  try {
    if (data.base) { base = new Uint8Array(data.base); crc = undefined; }
    if (data.nueva) {
      const b = new Uint8Array(data.nueva), parche = crearParche(base, b), vuelta = aplicarParche(base, parche);
      if (vuelta.length !== b.length || vuelta.some((x, i) => x !== b[i])) throw new Error('El parche no reproduce la ROM');   // se comprueba antes de subirlo
      postMessage({ r: parche }, [parche.buffer]);
    } else if (data.parche) { const bps = aBps(base, data.parche, crc ??= crc32(base)); postMessage({ r: bps }, [bps.buffer]); }
  } catch (e) { postMessage({ error: e.message }); }
};
