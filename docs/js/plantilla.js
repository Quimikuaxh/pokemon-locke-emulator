// Medidas del overlay para OBS, en un lienzo de 1920×1080. Las usan la página de OBS, la plantilla que se descarga y la imagen que carga la administración.
export const ANCHO = 1920, ALTO = 1080;
const z = (x, y, w, h) => ({ x, y, w, h });
export const ZONAS = {
  con: { juego: z(1200, 30, 680, 1020), camara: z(40, 30, 1120, 630), nick: z(40, 940, 400, 110), aviso: z(460, 940, 700, 110),
    pokemon: Array.from({ length: 6 }, (_, i) => z(40 + i * 190, 690, 170, 220)) },
  sin: { juego: z(620, 30, 680, 1020), nick: z(1340, 940, 540, 110), aviso: z(40, 940, 540, 110),
    pokemon: Array.from({ length: 6 }, (_, i) => z(i < 3 ? 40 : 1340, 30 + i % 3 * 300, 540, 280)) }
};
const lienzo = () => Object.assign(document.createElement('canvas'), { width: ANCHO, height: ALTO });
const aBlob = (c, tipo, calidad) => new Promise(ok => c.toBlob(ok, tipo, calidad));

/** PNG con cada zona marcada: el juego y la cámara son huecos transparentes. */
export async function dibujarPlantilla(variante) {
  await document.fonts.load('40px Juego').catch(() => {});
  const c = lienzo(), p = c.getContext('2d'), { juego, camara, nick, aviso, pokemon } = ZONAS[variante];
  p.fillStyle = '#1a222e'; p.fillRect(0, 0, ANCHO, ALTO); p.textAlign = 'center'; p.textBaseline = 'middle'; p.lineWidth = 4;
  const zona = (r, texto, color, hueco) => {
    if (hueco) p.clearRect(r.x, r.y, r.w, r.h); else { p.fillStyle = '#0f141c'; p.fillRect(r.x, r.y, r.w, r.h); }
    p.strokeStyle = color; p.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);   // por fuera, para que el hueco mida lo que dice
    p.fillStyle = color; p.font = '30px Juego, sans-serif'; p.fillText(texto, r.x + r.w / 2, r.y + r.h / 2 - 18, r.w - 12); p.font = '22px Juego, sans-serif'; p.fillText(`${r.w}×${r.h}`, r.x + r.w / 2, r.y + r.h / 2 + 20);
  };
  zona(juego, 'Juego', '#f2c14e', true); if (camara) zona(camara, 'Cámara', '#7db8f2', true);
  pokemon.forEach((r, i) => zona(r, 'Pokémon ' + (i + 1), '#6fd6b0')); zona(nick, 'Nombre', '#a7b4c2'); zona(aviso, 'Capturas y muertes', '#ff7a86');
  return aBlob(c, 'image/png');
}
export async function descargarPlantilla(variante) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(await dibujarPlantilla(variante)); a.download = `plantilla-overlay-${variante}-camara.png`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/** Ajusta la imagen al lienzo y, si tapa el juego o la cámara, les abre el hueco. Devuelve data:image/…;base64 */
export async function prepararFondo(archivo, variante) {
  let img; try { img = await createImageBitmap(archivo); } catch { throw new Error('No se ha podido leer la imagen.'); }
  if (Math.abs(img.width / img.height - ANCHO / ALTO) > .01) throw new Error(`La imagen tiene que ser de ${ANCHO}×${ALTO}. Esta es de ${img.width}×${img.height}.`);
  const c = lienzo(), p = c.getContext('2d', { willReadFrequently: true }), { juego, camara } = ZONAS[variante]; p.drawImage(img, 0, 0, ANCHO, ALTO);
  // Con el centro transparente, el hueco ya viene hecho: se respeta el marco que lleve
  for (const r of [juego, camara]) if (r && p.getImageData(r.x + r.w / 2, r.y + r.h / 2, 1, 1).data[3] > 0) p.clearRect(r.x, r.y, r.w, r.h);
  for (const q of [.95, .85, .7]) {
    const b = await aBlob(c, 'image/webp', q), url = await new Promise(ok => { const l = new FileReader(); l.onload = () => ok(l.result); l.readAsDataURL(b); });
    if (url.length <= 3.4e6) return url;
  }
  throw new Error('La imagen pesa demasiado. Prueba con una más sencilla o desde Chrome o Firefox.');   // Safari no sabe crear WebP y la deja en PNG
}
