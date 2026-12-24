// Recuerda en SU navegador la ROM del locke que eligió cada uno (nunca se sube) y el parche de su randomizado, cifrado como llega.
// La ROM ya randomizada no se guarda nunca.
const abrir = () => new Promise((ok, mal) => { const r = indexedDB.open('xdeseros', 1); r.onupgradeneeded = () => r.result.createObjectStore('rom'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
async function op(modo, f) { const db = await abrir(); return new Promise((ok, mal) => { const t = db.transaction('rom', modo), r = f(t.objectStore('rom')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); mal(t.error); }; }); }
export const leerRom = () => op('readonly', s => s.get('rom')).catch(() => null);
export const recordarRom = v => op('readwrite', s => s.put(v, 'rom')).catch(() => {});
export const olvidarRom = () => op('readwrite', s => s.delete('rom')).catch(() => {});
export const leerParche = () => op('readonly', s => s.get('parche')).catch(() => null);
export const recordarParche = v => op('readwrite', s => s.put(v, 'parche')).catch(() => {});
export const olvidarParche = () => op('readwrite', s => s.delete('parche')).catch(() => {});
export const huella = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(x => x.toString(16).padStart(2, '0')).join('');
