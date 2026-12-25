// Los dos paneles del overlay para OBS: el del jugador, con su dirección, y el de la administración, con la imagen de detrás.
import { sb, llamar } from './api.js';
import { h } from './util.js';
import { descargarPlantilla, prepararFondo } from './plantilla.js';

const plantillas = () => h('div', { class: 'fila' }, h('button', { type: 'button', class: 'chico', onclick: () => descargarPlantilla('con') }, 'Plantilla con cámara'), h('button', { type: 'button', class: 'chico', onclick: () => descargarPlantilla('sin') }, 'Plantilla sin cámara'));

/** alFallar: como en panelCofres. */
export function panelOverlay(alFallar) {
  const dentro = h('div'), estado = h('p', { role: 'status', class: 'suave' });
  const nodo = h('details', { class: 'panel plegado' }, h('summary', {}, h('h2', {}, 'Overlay para OBS')), h('p', { class: 'suave' }, 'Una dirección para tu directo con los Pokémon de tu equipo, al día mientras juegas.'), dentro, estado);
  const decir = (t, mal) => { estado.className = t ? 'aviso ' + (mal ? 'mal' : 'bien') : 'suave'; estado.textContent = t; };
  const pedir = async (accion, datos, bien = '') => { try { const { overlay } = await llamar(accion, datos); pintar(overlay); decir(bien); } catch (e) { if (!await alFallar(e)) decir(e.message, true); } };
  function pintar(o) {
    if (!o) return dentro.replaceChildren(h('button', { class: 'principal', onclick: () => pedir('guardar_overlay', {}) }, 'Crear mi overlay'));
    const url = new URL('obs.html#' + o.clave, location.href).href, campo = h('input', { readOnly: true, value: url, onfocus: () => campo.select() });
    dentro.replaceChildren(
      h('label', {}, 'Tu dirección', campo),
      h('div', { class: 'fila', style: 'margin-top:.75rem' }, h('button', { class: 'principal', onclick: async () => { try { await navigator.clipboard.writeText(url); decir('Dirección copiada.'); } catch { campo.focus(); decir('Cópiala del recuadro.', true); } } }, 'Copiar'), h('a', { class: 'boton', href: url, target: '_blank', rel: 'noopener' }, 'Ver')),
      h('p', { class: 'suave' }, 'En OBS, añade una fuente «Navegador» con esa dirección, de 1920 de ancho y 1080 de alto. Pon la captura del juego y la cámara en sus huecos.'),
      ...[['camara', 'Con hueco para la cámara'], ['capturas', 'Mostrar cada captura'], ['muertes', 'Mostrar cada muerte']].map(([k, t]) => h('label', { class: 'marca' }, h('input', { type: 'checkbox', checked: o[k], onchange: e => pedir('guardar_overlay', { [k]: e.target.checked }, 'Guardado.') }), h('span', {}, t))),
      h('p', { class: 'suave' }, 'Quien tenga la dirección puede ver tu equipo, tus capturas y tus muertes. Si se te escapa, cámbiala.'),
      h('div', { class: 'fila' }, h('button', { class: 'chico', onclick: () => confirm('La dirección de ahora dejará de funcionar y tendrás que poner la nueva en OBS. ¿Cambiarla?') && pedir('guardar_overlay', { otra: true }, 'Dirección cambiada. Ponla en OBS.') }, 'Cambiar la dirección'), h('button', { class: 'chico peligro', onclick: () => confirm('La dirección dejará de funcionar. ¿Quitar el overlay?') && pedir('quitar_overlay', {}, 'Overlay quitado.') }, 'Quitar')),
      h('p', { class: 'suave' }, 'Si quieres montar tu propio diseño, descarga la plantilla con las medidas.'), plantillas());
  }
  let pedido = false; nodo.addEventListener('toggle', () => { if (nodo.open && !pedido) { pedido = true; pedir('mi_overlay', {}); } });
  return nodo;
}

export function panelFondos(avisar) {
  const lista = h('div', { class: 'fondos' });
  async function pintar() {
    const { data, error } = await sb.from('fondos').select('variante, datos'); if (error) return avisar(error.message, true);
    lista.replaceChildren(...[['con', 'Con cámara'], ['sin', 'Sin cámara']].map(([v, t]) => {
      const f = data.find(x => x.variante === v);
      const mandar = async (b, datos, bien) => { b.disabled = true; try { await llamar('admin_fondo', { variante: v, datos: await datos() }); avisar(bien); await pintar(); } catch (e) { avisar(e.message, true); b.disabled = false; b.value = ''; } };
      return h('div', {}, h('h4', {}, t), f ? h('img', { src: f.datos, alt: `Imagen del overlay ${t.toLowerCase()}`, width: 1920, height: 1080 }) : h('p', { class: 'vacio' }, 'Diseño de la web'),
        h('label', {}, `Imagen ${t.toLowerCase()}`, h('input', { type: 'file', accept: 'image/png,image/webp,image/jpeg', onchange: e => { const a = e.target.files[0]; if (a) mandar(e.target, () => prepararFondo(a, v), 'Imagen del overlay guardada.'); } })),
        f && h('button', { type: 'button', class: 'chico peligro', onclick: e => confirm('Los overlays volverán al diseño de la web. ¿Quitar la imagen?') && mandar(e.target, () => null, 'Imagen quitada.') }, 'Quitar imagen'));
    }));
  }
  pintar();
  return h('section', { class: 'panel' }, h('h3', {}, 'Overlay para OBS'), h('p', { class: 'suave' }, 'La imagen que llevan detrás los overlays de todos los jugadores. Diséñala sobre la plantilla, de 1920×1080: los huecos del juego y de la cámara se abren solos.'), plantillas(), lista);
}
