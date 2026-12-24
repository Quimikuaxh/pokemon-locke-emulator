// Hilo aparte: sacar el parche de una ROM entera tarda unos segundos y dejaría la página parada.
import { crearParche, aplicarParche } from './parche.js';
onmessage = ({ data: { base, nueva } }) => {
  try {
    const a = new Uint8Array(base), b = new Uint8Array(nueva), parche = crearParche(a, b), vuelta = aplicarParche(a, parche);
    if (vuelta.length !== b.length || vuelta.some((x, i) => x !== b[i])) throw new Error('El parche no reproduce la ROM');   // se comprueba antes de subirlo
    postMessage({ parche }, [parche.buffer]);
  } catch (e) { postMessage({ error: e.message }); }
};
