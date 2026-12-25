// Música y sonidos de la ruleta. Los archivos están en el cubo público «sonidos» de Supabase, no en el repositorio (README.md, «Música de la ruleta»).
import { SUPABASE_URL } from './config.js';

const BASE = SUPABASE_URL && SUPABASE_URL.replace(/\/+$/, '') + '/storage/v1/object/public/sonidos/', CLAVE = 'xd-sonido';
// Segundos entre los que se repite la música, medidos en el archivo: la onda casa ahí (correlación 0,977)
const BUCLE = [2.85, 45.77829], FUNDIDO = .04, MUSICA = .3, EFECTO = .5;

/** Mezcla los últimos milisegundos del bucle con los que preceden a su principio, para que el salto no haga clic. */
export function fundirBucle(b, [ini, fin]) {
  const r = b.sampleRate, n = Math.round(FUNDIDO * r), a = Math.round(ini * r) - n, z = Math.round(fin * r) - n; if (a < 0 || z + n > b.length) return;
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { const k = i / n; d[z + i] = d[z + i] * (1 - k) + d[a + i] * k; } }
}

const leer = () => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch { return true; } };
const apuntar = si => { try { localStorage.setItem(CLAVE, si ? 'si' : 'no'); } catch {} };

/** Se crea al pulsar un botón: sin un gesto, el navegador no deja sonar nada. Si algo falla se queda mudo, sin molestar. */
export function abrirSonido({ base = BASE, Contexto = globalThis.AudioContext, pedir = u => fetch(u), hoja = document } = {}) {
  let activo = leer(), cerrado = false, ctx, salida, musica, ultimo = 0; const cargas = {};
  const cargar = n => cargas[n] ??= pedir(base + n + '.m4a').then(r => { if (!r.ok) throw new Error('No está el sonido ' + n); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(e => { console.warn(e.message); return null; });
  const oculta = () => { if (ctx && !cerrado) (hoja.hidden || !activo ? ctx.suspend() : ctx.resume()).catch(() => {}); };
  async function empezar() {
    if (ctx || !base || !Contexto || cerrado) return;
    try { ctx = new Contexto(); } catch { return; }
    salida = ctx.createGain(); salida.connect(ctx.destination); musica = ctx.createGain(); musica.gain.value = MUSICA; musica.connect(salida);
    cargar('premio');
    const b = await cargar('casino'); if (!b || cerrado) return;
    fundirBucle(b, BUCLE); const f = ctx.createBufferSource(); f.buffer = b; f.loop = true; [f.loopStart, f.loopEnd] = BUCLE; f.connect(musica); f.start();
  }
  hoja.addEventListener('visibilitychange', oculta);
  if (activo) empezar();
  return {
    get activo() { return activo; },
    alternar() { activo = !activo; apuntar(activo); if (activo && !ctx) empezar(); else oculta(); return activo; },
    /** El clic de la aguja al pasar de un premio a otro. */
    clic() {
      if (!ctx || !activo || ctx.currentTime - ultimo < .045) return; const t = ultimo = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(500, t + .03); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .04); o.connect(g); g.connect(salida); o.start(t); o.stop(t + .05);
    },
    /** La musiquilla de premio, con la de fondo más baja mientras dura. */
    async premio() {
      if (!ctx || !activo) return; const b = await cargar('premio'); if (!b || cerrado) return;
      const t = ctx.currentTime, f = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = EFECTO; f.buffer = b; f.connect(g); g.connect(salida); f.start();
      musica.gain.setTargetAtTime(MUSICA * .15, t, .05); musica.gain.setTargetAtTime(MUSICA, t + b.duration, .4);
    },
    cerrar() {
      if (cerrado) return; cerrado = true; hoja.removeEventListener('visibilitychange', oculta); if (!ctx) return;
      salida.gain.setTargetAtTime(0, ctx.currentTime, .1); setTimeout(() => ctx.close().catch(() => {}), 500);
    }
  };
}
