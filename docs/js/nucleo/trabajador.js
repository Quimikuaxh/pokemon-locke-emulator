// Hilo aparte para que el escaneo no dé tirones al juego.
import { escanear } from './escaner.js';
onmessage = ({ data }) => {
  const ram = new Uint8Array(data.ram);
  let r = null, error = null;
  try { r = escanear(ram, data.perfil); } catch (e) { error = String(e); }
  postMessage({ r, error, ram: data.ram }, [data.ram]);
};
