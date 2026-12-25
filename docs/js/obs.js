// Página para OBS (1920×1080, fondo transparente): enseña cada cofre cuando un jugador lo abre. La clave va detrás de «#», así no viaja en la dirección.
import { llamar } from './api.js';
import { h } from './util.js';
import { repartir } from './carta.js';

const sitio = document.querySelector('#obs'), pausa = ms => new Promise(r => setTimeout(r, ms)), clave = location.hash.slice(1);
const SE_QUEDAN = 9000;
let visto = null, fallos = 0;
for (;;) {
  try {
    const r = await llamar('obs', { clave, visto }); visto = r.visto; fallos = 0; sitio.replaceChildren();
    if (r.cartas) {
      const e = h('div', { class: 'obs-tanda' }, h('p', {}, r.nick + ' abre un cofre'), repartir(r.cartas)); sitio.append(e);
      await pausa(1500 + r.cartas.length * 400 + SE_QUEDAN); e.classList.add('fuera-obs'); await pausa(500); e.remove(); continue;
    }
  } catch (e) {
    console.error(e);
    if (e.estado === 403) { sitio.replaceChildren(h('p', { class: 'obs-aviso' }, e.message)); break; }
    fallos++;
  }
  await pausa(Math.min(60000, 4000 * 2 ** Math.min(fallos, 4)));
}
