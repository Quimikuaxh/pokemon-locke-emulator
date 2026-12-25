// Dibujo de la ruleta, común al panel y a la página de jugar.
const NS = 'http://www.w3.org/2000/svg', el = (t, a, ...hijos) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...hijos); return e; };

/** premios: [{ id, nombre, color }]. Todos los trozos miden lo mismo; lo que manda es el peso de cada uno. girar(id) acaba cuando se para en él. */
export function dibujarRuleta(premios) {
  const n = premios.length, g = 360 / n, rad = x => x * Math.PI / 180, p = x => `${(200 + 190 * Math.sin(rad(x))).toFixed(2)} ${(200 - 190 * Math.cos(rad(x))).toFixed(2)}`;
  const disco = el('g', { class: 'disco' }, ...premios.flatMap((x, i) => {
    const largo = Math.max(...premios.map(y => y.nombre.length)), t = el('text', { x: 382, y: 200, 'text-anchor': 'end', 'dominant-baseline': 'central', 'font-size': Math.min(24, 400 / largo, n > 24 ? Math.min(12, 600 / n) : n > 10 ? 18 : 24).toFixed(1), transform: `rotate(${(i + .5) * g - 90} 200 200)` }, x.nombre);
    return [n === 1 ? el('circle', { cx: 200, cy: 200, r: 190, fill: x.color }) : el('path', { d: `M200 200L${p(i * g)}A190 190 0 ${g > 180 ? 1 : 0} 1 ${p((i + 1) * g)}Z`, fill: x.color, stroke: '#0a0e14', 'stroke-width': n > 24 ? 1 : 2 }), t];
  }));
  const nodo = el('svg', { viewBox: '0 0 400 412', class: 'ruleta', role: 'img', 'aria-label': 'Ruleta con: ' + premios.map(x => x.nombre).join(', ') },
    el('g', { transform: 'translate(0 12)' }, disco, el('circle', { cx: 200, cy: 200, r: 190, class: 'aro' }), el('circle', { cx: 200, cy: 200, r: 22, class: 'eje' })), el('path', { d: 'M182 2h36l-18 34z', class: 'aguja' }));
  return { nodo, async girar(id) {
    const i = Math.max(0, premios.findIndex(x => x.id === id)), dentro = .2 + Math.random() * .6, fin = 360 * 6 - (i + dentro) * g, corto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    disco.style.transform = `rotate(${fin}deg)`;
    if (!corto) await disco.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${fin}deg)` }], { duration: 4500, easing: 'cubic-bezier(.12,.7,.1,1)' }).finished;
  } };
}
