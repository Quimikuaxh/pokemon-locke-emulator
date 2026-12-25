// Página de jugar, con el juego cerrado: cofres, ruleta, wondertrade y cartas por usar.
import { llamar } from './api.js';
import { h, plural } from './util.js';
import { hacerCarta, queDa, repartir } from './carta.js';
import { dibujarRuleta } from './ruleta.js';
import { iconoPokemon } from './iconos.js';
import { abrirSonido } from './sonido.js';
import { leerDibujosCon } from './dibujos.js';

leerDibujosCon(async ids => (await llamar('dibujos', { ids })).dibujos);

const COFRE = '<svg viewBox="0 0 48 40" aria-hidden="true"><path fill="#8a5a2b" d="M4 14C4 7 9 3 15 3h18c6 0 11 4 11 11v3H4z"/><path fill="#6e4520" d="M4 19h40v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path fill="#f2c14e" d="M4 16h40v4H4zM10 3h4v34h-4zM34 3h4v34h-4zM20 13h8v11h-8z"/><path fill="#1a1405" d="M23 17h2v4h-2z"/></svg>';
const RULETA = '<svg viewBox="0 0 48 40" aria-hidden="true"><circle cx="24" cy="21" r="18" fill="#f2c14e"/><path fill="#d9573f" d="M24 21V5a16 16 0 0 1 13.9 8zM24 21l13.9 8A16 16 0 0 1 24 37zM24 21 10.1 29a16 16 0 0 1 0-16z"/><path fill="#3f7fc4" d="M24 21 37.9 13a16 16 0 0 1 0 16zM24 21v16a16 16 0 0 1-13.9-8zM24 21 10.1 13A16 16 0 0 1 24 5z"/><circle cx="24" cy="21" r="4" fill="#fbf5e6"/><path fill="#fbf5e6" d="M20 0h8l-4 8z"/></svg>';
const ALTAVOZ = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path class="ondas" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/><path class="tachado" d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';
const CAMBIO = '<svg viewBox="0 0 48 40" aria-hidden="true" fill="none" stroke="#6fd6b0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13h30M30 5l8 8-8 8"/><path d="M40 28H10M18 20l-8 8 8 8" stroke="#f2c14e"/></svg>';

/** nodo: el panel, oculto mientras no haya nada. alFallar: para una sesión caducada; devuelve true si ya se ha ocupado. */
export function panelCofres(alFallar) {
  const cofres = h('div', { class: 'cofres' }), mano = h('div'), estado = h('p', { role: 'status', class: 'suave' });
  const titulo = h('h2', { tabIndex: -1 }, 'Tus premios');
  const nodo = h('section', { class: 'panel', hidden: true }, titulo, h('p', { class: 'suave' }, 'Se usan con el juego cerrado y se aplican a tu última partida guardada.'), estado, cofres, mano);
  const decir = (t, mal) => { estado.className = t ? 'aviso ' + (mal ? 'mal' : 'bien') : 'suave'; estado.textContent = t; };
  const falla = async e => { if (!await alFallar(e)) decir(e.message, true); };

  const lote = (dibujo, texto, n, alPulsar) => { const b = h('button', { class: 'cofre' }); b.innerHTML = dibujo; b.append(h('span', {}, texto), h('small', {}, `Tienes ${n}`)); b.onclick = () => alPulsar(b); return b; };
  function pintar({ cofres: c, cartas, ruleta, tiradas, intercambios }) {
    nodo.hidden = !c.length && !cartas.length && !tiradas && !intercambios && !estado.textContent;
    cofres.replaceChildren(...[c.length && lote(COFRE, 'Abrir un cofre', c.length, b => abrirCofre(c[0], b)), tiradas && lote(RULETA, 'Girar la ruleta', tiradas, () => tirar(ruleta)), intercambios && lote(CAMBIO, 'Hacer un wondertrade', intercambios, () => cambiar())].filter(Boolean));
    cofres.hidden = !cofres.children.length;
    // Lo de la ruleta se guarda igual que las cartas, en su propio apartado
    mano.replaceChildren(...[['Cartas', cartas.filter(x => !x.ruleta)], ['Premios de la ruleta', cartas.filter(x => x.ruleta)]].filter(([, l]) => l.length).map(([t, l]) => h('section', { class: 'grupo', 'aria-label': t }, h('h3', {}, t), h('div', { class: 'mano' },
      l.map(x => h('div', { class: 'enmano' }, hacerCarta(x), h('button', { 'aria-label': 'Usar la carta ' + x.nombre, onclick: () => usar(x) }, 'Usar')))))));
  }
  function ventana(titulo, ...dentro) {
    const d = h('dialog', { class: 'ventana', 'aria-label': titulo }, h('h2', {}, titulo), dentro);
    d.addEventListener('close', () => { d.remove(); if (!nodo.hidden) nodoFoco(); }); document.body.append(d); d.showModal(); return d;
  }
  const nodoFoco = () => titulo.focus({ preventScroll: true });

  async function abrirCofre(cofre, boton) {
    boton.disabled = true; decir('');
    try {
      const r = await llamar('abrir_cofre', { cofre }); pintar(r);
      const d = ventana(`Has conseguido ${plural(r.nuevas.length, 'carta', 'cartas')}`, repartir(r.nuevas), h('button', { class: 'principal', onclick: () => d.close() }, r.nuevas.length === 1 ? 'Guardarla' : 'Guardarlas'));
    } catch (e) { boton.disabled = false; await falla(e); }
  }

  function tirar(premios) {
    decir(''); if (!premios.length) return decir('La ruleta todavía no tiene premios. Avisa a un administrador.', true);
    const r = dibujarRuleta(premios), sale = h('p', { class: 'sale', role: 'status' }), boton = h('button', { class: 'principal' }, 'Girar'); let hecho = false;
    const son = abrirSonido(), mudo = h('button', { type: 'button', class: 'altavoz', 'aria-label': 'Música y sonidos', 'aria-pressed': String(son.activo), onclick: () => mudo.setAttribute('aria-pressed', String(son.alternar())) }); mudo.innerHTML = ALTAVOZ;
    const d = ventana('Ruleta', r.nodo, sale, boton, mudo); d.classList.add('casino'); boton.focus();
    d.addEventListener('close', () => son.cerrar());
    d.addEventListener('cancel', e => { if (boton.disabled) e.preventDefault(); });
    boton.onclick = async () => {
      if (hecho) return d.close(); boton.disabled = true;
      try { const x = await llamar('girar'); await r.girar(x.sale, son.clic); hecho = true; if (!x.nada) { son.premio(); d.classList.add('toca'); } const p = premios.find(y => y.id === x.sale)?.nombre; sale.textContent = x.nada ? `${p}. Otra vez será.` : x.hecho ? `¡${p}! ${x.hecho}` : `¡${p}! Guardado en «Premios de la ruleta»: úsalo cuando quieras.`; boton.textContent = 'Cerrar'; pintar(x); }
      catch (e) { if (await alFallar(e)) return d.close(); sale.textContent = e.message; hecho = true; boton.textContent = 'Cerrar'; }
      boton.disabled = false; boton.focus();
    };
  }

  /** Ventana que pide confirmar y lo que haga falta elegir, según el servidor. enviar({ campo: elegido }, ventana) falla con el motivo. */
  function confirmar(titulo, textos, { boton, campos, enviar }) {
    const err = h('p', { class: 'aviso mal', role: 'alert', hidden: true }), sitio = h('div', { class: 'elegir' }, campos && h('p', { class: 'suave' }, 'Cargando…'));
    const si = h('button', { class: 'principal', disabled: !!campos }, boton), no = h('button', { type: 'button', onclick: () => d.close() }, 'Ahora no');
    const fallo = async e => { if (await alFallar(e)) return d.close(); err.textContent = e.message; err.hidden = false; };
    const d = ventana(titulo, h('form', { onsubmit: async e => {
      e.preventDefault(); si.disabled = no.disabled = true; si.textContent = 'Aplicando…'; err.hidden = true;
      try { await enviar(Object.fromEntries([...sitio.querySelectorAll('select')].map(x => [x.name, x.value])), d); } catch (y) { si.disabled = no.disabled = false; si.textContent = boton; await fallo(y); }
    } }, textos.filter(Boolean).map((t, i) => h('p', { class: i ? 'suave' : '' }, t)), sitio, h('p', { class: 'suave' }, 'Se gasta al hacerlo y no se puede deshacer.'), err, h('div', { class: 'fila' }, si, no)));
    if (campos) campos().then(({ campos: l }) => {
      const falta = l.find(c => !c.opciones.length); if (falta) throw new Error(falta.vacio);
      sitio.replaceChildren(...l.map(c => h('label', {}, c.pide, h('select', { name: c.nombre, required: true }, h('option', { value: '' }, 'Elige'), c.opciones.map(o => h('option', { value: o.valor }, o.texto)))))); si.disabled = false;
    }).catch(e => { sitio.replaceChildren(); return fallo(e); });
  }

  function cambiar() {
    decir('');
    confirmar('Wondertrade', ['Das uno de tus Pokémon y recibes otro al azar, del mismo nivel y con naturaleza al azar.', 'El que das se pierde para siempre. Su objeto pasa al nuevo.'], { boton: 'Intercambiar', campos: () => llamar('opciones_intercambio'),
      async enviar(elegido, d) {
        const r = await llamar('intercambiar', elegido), x = r.recibe; pintar(r); d.close();
        const v = ventana('Wondertrade', h('div', { class: 'trueque' }, h('div', { class: 'da' }, iconoPokemon(x.especie_da), h('span', {}, x.da)), h('span', { class: 'flecha', 'aria-hidden': 'true' }, '→'), h('div', { class: 'recibe' }, iconoPokemon(x.especie), h('span', {}, x.pokemon))),
          h('p', { class: 'sale' }, `¡Recibes un ${x.pokemon}!`), h('p', { class: 'suave' }, `Nivel ${x.nivel}, naturaleza ${x.naturaleza}, ${x.habilidad}. Está ${x.equipo ? 'en tu equipo' : 'en el PC'}, donde estaba tu ${x.da}.`), h('button', { class: 'principal', onclick: () => v.close() }, 'Cerrar'));
      } });
  }

  function usar(x) {
    decir('');
    confirmar(x.nombre, [queDa(x.efecto), x.texto], { boton: 'Usar la carta', campos: () => llamar('opciones_carta', { carta: x.id }),
      async enviar(elegido, d) { const r = await llamar('usar_carta', { ...elegido, carta: x.id }); decir(r.hecho); pintar(r); d.close(); } });
  }
  // Si falla, no se molesta a quien solo quiere jugar
  const cargar = () => llamar('cartas').then(pintar, e => { console.error(e); });
  return { nodo, cargar };
}
