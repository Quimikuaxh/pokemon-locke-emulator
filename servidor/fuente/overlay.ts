// Overlay para OBS: cada jugador tiene una dirección propia que enseña su equipo. La página lo lee con la función overlay() de la base de datos.
import { nombreEspecie } from '../../docs/js/nucleo/pk.js';

export const MAX_FONDO = 3.5e6;     // letras de la imagen en base64: unos 2,6 MB
const num = (v: any, max: number) => (Number.isInteger(v) && v > 0 && v <= max ? v : 0);
/** Lo justo para dibujar el equipo. Vale para el de una partida analizada y para el que manda el navegador mientras se juega. */
export function equipoDe(l: any, muertos = new Set<string>()) {
  return (Array.isArray(l) ? l : []).slice(0, 6).map((m: any) => (m?.esHuevo === true ? { huevo: true } : { especie: num(m?.especie, 2000), nombre: nombreEspecie(num(m?.especie, 2000)), nivel: num(m?.nivel, 100), ...(m?.variocolor === true && { variocolor: true }), ...((m?.ps === 0 || muertos.has(m?.clave)) && { caido: true }) }))
    .filter((m: any) => m.huevo || m.especie);
}
const FIRMAS: Record<string, (c: string) => boolean> = { png: c => c.startsWith('\x89PNG'), webp: c => c.startsWith('RIFF') && c.slice(8, 12) === 'WEBP', jpeg: c => c.startsWith('\xff\xd8\xff') };
/** Solo una imagen de verdad de esos tipos: la enseña el navegador de otras personas. */
export function limpiarImagen(datos: any, tipos: string[], max: number, falla: (m: string) => never): string {
  const m: any = typeof datos === 'string' && datos.length <= max && /^data:image\/([a-z]+);base64,([A-Za-z0-9+/]+=*)$/.exec(datos);
  if (!m || !tipos.includes(m[1]) || !FIRMAS[m[1]](atob(m[2].slice(0, 16)))) falla('La imagen no es válida o pesa demasiado');
  return datos;
}
export const limpiarFondo = (datos: any, falla: (m: string) => never) => limpiarImagen(datos, ['png', 'webp'], MAX_FONDO, falla);

export function crearOverlay({ db, q, Fallo, ultimaPartida, leerPartida }: any) {
  const mal = (m: string): never => { throw new Fallo(400, m); };
  const publico = (o: any) => o && { clave: o.clave, camara: o.camara, capturas: o.capturas, muertes: o.muertes };
  const suyo = (id: string) => q(db.from('overlays').select('*').eq('jugador', id).maybeSingle());
  /** Un muerto del locke sigue saliendo como caído aunque lo cure. */
  const conMuertos = async (id: string, l: any) => equipoDe(l, new Set<string>((await q(db.from('muertes').select('clave').eq('jugador', id).eq('anulada', false))).map((m: any) => m.clave)));
  const nueva = () => crypto.randomUUID().replaceAll('-', '');

  async function mi_overlay(j: any) { return { overlay: publico(await suyo(j.id)) }; }
  /** Lo crea la primera vez. Con otra: true cambia la dirección y la anterior deja de valer. */
  async function guardar_overlay(j: any, c: any) {
    const x: any = {}; for (const k of ['camara', 'capturas', 'muertes']) if (c[k] !== undefined) x[k] = c[k] === true;
    if (await suyo(j.id)) { if (c.otra === true) x.clave = nueva(); if (Object.keys(x).length) await q(db.from('overlays').update(x).eq('jugador', j.id)); return mi_overlay(j); }
    let equipo: any[] = [];
    try { const p = await ultimaPartida(j.id), cfg = p && await q(db.from('config').select('perfil').single()); if (p) equipo = await conMuertos(j.id, (await leerPartida(p, cfg.perfil)).a.equipo); } catch (e) { console.error(e); }   // se rellena al jugar
    await q(db.from('overlays').upsert({ jugador: j.id, clave: nueva(), equipo, ...x }, { onConflict: 'jugador', ignoreDuplicates: true }));
    return mi_overlay(j);
  }
  async function quitar_overlay(j: any) { await q(db.from('overlays').delete().eq('jugador', j.id)); return { overlay: null }; }
  /** A quien no tenga overlay no le hace nada. */
  const ponerEquipo = async (id: string, equipo: any) => { if (await suyo(id)) await q(db.from('overlays').update({ equipo: await conMuertos(id, equipo) }).eq('jugador', id)); };

  const ADMIN: Record<string, (c: any) => Promise<unknown>> = {
    async admin_fondo(c) {
      if (!['con', 'sin'].includes(c.variante)) mal('Elige con cámara o sin cámara');
      const datos = c.datos === null ? null : limpiarFondo(c.datos, mal);
      await q(db.from('fondos').delete().eq('variante', c.variante));
      if (datos) await q(db.from('fondos').insert({ variante: c.variante, datos, version: crypto.randomUUID() }));
      return { ok: true };
    }
  };
  return { ADMIN, JUGADOR: { mi_overlay, guardar_overlay, quitar_overlay }, ponerEquipo, tiene: async (id: string) => !!await suyo(id) };
}
