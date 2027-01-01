// Botones en pantalla para dispositivos táctiles. Usa los números de botón de libretro, los que entiende el emulador.
import { h } from './util.js';

const CRUCETA = { arriba: 4, abajo: 5, izquierda: 6, derecha: 7 };

/** xy: si la consola tiene esos dos botones; la GBA, no. `pulsar(boton, si)` recibe cada cambio. Devuelve la pieza para la página y `soltar()`, que levanta todo lo que siga pulsado. */
export function crearMandos(pulsar, xy = true) {
  const sueltas = [];
  const boton = (texto, n, clase = '') => {
    let dedo = null;
    const poner = si => { b.classList.toggle('dentro', si); pulsar(n, si); };
    const fin = e => { if (e && e.pointerId !== dedo || dedo === null) return; dedo = null; poner(false); };
    const b = h('button', { type: 'button', class: 'tecla ' + clase, tabIndex: -1, onpointerdown: e => { if (dedo !== null) return; dedo = e.pointerId; b.setPointerCapture(dedo); poner(true); }, onpointerup: fin, onpointercancel: fin, onlostpointercapture: fin }, texto);
    sueltas.push(() => fin());
    return b;
  };

  // La cruceta es una sola zona: se cambia de dirección deslizando el dedo, sin levantarlo. Una dirección a la vez, como se anda en el juego
  let dedo = null, dir = null;
  const brazos = Object.fromEntries(Object.keys(CRUCETA).map(k => [k, h('span', { class: k })]));
  const girar = nueva => {
    if (nueva === dir) return;
    if (dir) { brazos[dir].classList.remove('dentro'); pulsar(CRUCETA[dir], false); }
    dir = nueva;
    if (dir) { brazos[dir].classList.add('dentro'); pulsar(CRUCETA[dir], true); }
  };
  const apuntar = e => {
    if (e.pointerId !== dedo) return;
    const c = cruceta.getBoundingClientRect(), x = e.clientX - c.x - c.width / 2, y = e.clientY - c.y - c.height / 2;
    if (Math.hypot(x, y) < c.width * 0.1) return girar(null);
    girar(Math.abs(x) > Math.abs(y) ? (x < 0 ? 'izquierda' : 'derecha') : (y < 0 ? 'arriba' : 'abajo'));
  };
  const dejar = e => { if (e && e.pointerId !== dedo) return; dedo = null; girar(null); };
  const cruceta = h('div', { class: 'cruceta', role: 'img', 'aria-label': 'Cruceta', onpointerdown: e => { if (dedo !== null) return; dedo = e.pointerId; cruceta.setPointerCapture(dedo); apuntar(e); }, onpointermove: apuntar, onpointerup: dejar, onpointercancel: dejar, onlostpointercapture: dejar }, Object.values(brazos));
  sueltas.push(() => dejar());

  const nodo = h('div', { class: 'botones', role: 'group', 'aria-label': 'Botones de la consola', oncontextmenu: e => e.preventDefault() },
    h('div', { class: 'izq' }, boton('L', 10, 'larga'), boton('Select', 2, 'larga'), cruceta),
    h('div', { class: 'der' }, boton('Start', 3, 'larga'), boton('R', 11, 'larga'),
      h('div', { class: 'rombo' + (xy ? '' : ' dos') }, xy && boton('X', 9, 'x'), xy && boton('Y', 1, 'y'), boton('A', 8, 'a'), boton('B', 0, 'b'))));
  // Sin esto, el móvil amplía con dos toques seguidos o selecciona texto al dejar el dedo
  nodo.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  return { nodo, soltar: () => sueltas.forEach(f => f()) };
}
