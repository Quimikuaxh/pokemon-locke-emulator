// Imágenes propias de las cartas. Cada una se guarda una vez, con su huella como identificador, y se pide solo cuando se va a ver.
const vistas = new Map(); let lector = null, cola = [];

/** Cómo se leen: async ids => [{ id, datos }]. El panel las lee de la tabla y el jugador, del servidor. */
export const leerDibujosCon = f => { lector = f; };

// Copia en el navegador, para no volver a bajarlas cada vez que se abre la página. Con la huella por nombre, nunca se queda anticuada
const copia = () => (globalThis.caches ? caches.open('xd-dibujos') : Promise.reject()).catch(() => null), en = id => new URL('dibujo/' + id, location.href).href;

/** La imagen, como data:image/…, o null si no se puede leer. Las que se piden a la vez van en una sola petición. */
export function dibujoPropio(id) {
  if (!vistas.has(id)) vistas.set(id, new Promise(ok => { if (!cola.length) setTimeout(traer); cola.push([id, ok]); }));
  return vistas.get(id);
}
async function traer() {
  const todas = cola, l = [], c = await copia(); cola = [];
  await Promise.all(todas.map(async x => { const r = await c?.match(en(x[0])).catch(() => null); if (r) x[1](await r.text()); else l.push(x); }));
  for (let i = 0; i < l.length; i += 20) {
    const lote = l.slice(i, i + 20); let hay = [];
    try { hay = await lector(lote.map(([id]) => id)); } catch (e) { console.warn(e.message); }
    for (const [id, ok] of lote) { const d = hay.find(x => x.id === id)?.datos ?? null; if (d) c?.put(en(id), new Response(d)).catch(() => {}); else vistas.delete(id); ok(d); }
  }
}

const LADO = 640, TOPE = 19e4;   // el servidor admite 200.000 letras
/** La reduce y la deja en WebP, o en JPEG donde el navegador no sabe hacerlo (Safari). */
export async function prepararDibujo(archivo, fondo) {
  let img; try { img = await createImageBitmap(archivo); } catch { throw new Error('No se ha podido leer la imagen.'); }
  for (let lado = LADO; lado >= 240; lado *= .75) {
    const k = Math.min(1, lado / Math.max(img.width, img.height)), c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(img.width * k)), height: Math.max(1, Math.round(img.height * k)) }), p = c.getContext('2d');
    p.imageSmoothingQuality = 'high'; p.drawImage(img, 0, 0, c.width, c.height);
    for (const q of [.85, .7]) {
      let u = c.toDataURL('image/webp', q);
      if (!u.startsWith('data:image/webp')) { p.globalCompositeOperation = 'destination-over'; p.fillStyle = fondo; p.fillRect(0, 0, c.width, c.height); u = c.toDataURL('image/jpeg', q); }   // JPEG no tiene transparencia: detrás, el color de la carta
      if (u.length <= TOPE) return u;
    }
  }
  throw new Error('La imagen pesa demasiado. Prueba con una más sencilla.');
}
