// Recuerda la ROM que eligió el jugador en SU navegador (nunca se sube a ningún sitio).
const abrir = () => new Promise((ok, mal) => { const r = indexedDB.open('xdeseros', 1); r.onupgradeneeded = () => r.result.createObjectStore('rom'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
async function op(modo, f) { const db = await abrir(); return new Promise((ok, mal) => { const t = db.transaction('rom', modo), r = f(t.objectStore('rom')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); mal(t.error); }; }); }
export const leerRom = () => op('readonly', s => s.get('rom')).catch(() => null);
export const recordarRom = v => op('readwrite', s => s.put(v, 'rom')).catch(() => {});
export const olvidarRom = () => op('readwrite', s => s.delete('rom')).catch(() => {});
export const huella = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(x => x.toString(16).padStart(2, '0')).join('');
