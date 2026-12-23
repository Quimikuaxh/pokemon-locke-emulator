import { SUPABASE_URL, CLAVE_PUBLICA } from './config.js';

// Sin datos de Supabase la web funciona en modo prueba, sin servidor
if (!SUPABASE_URL || !CLAVE_PUBLICA) await import('./prueba/inicio.js');
export const sb = window.supabase.createClient(SUPABASE_URL.replace(/\/+$/, ''), CLAVE_PUBLICA);

export class ErrorApi extends Error { constructor(m, codigo, estado) { super(m); this.codigo = codigo; this.estado = estado; } }

let ficha = null;
sb.auth.onAuthStateChange((_, s) => { ficha = s?.access_token || null; });

export async function entrar(usuario, clave) {
  const u = usuario.trim();
  const email = u.includes('@') ? u : u.toLowerCase() + '@jugadores.xdeseros.local';
  const { data, error } = await sb.auth.signInWithPassword({ email, password: clave.trim() });
  if (error) throw new ErrorApi(/invalid/i.test(error.message) ? 'El nombre o el código no son correctos.' : 'No se ha podido entrar: ' + error.message);
  ficha = data.session.access_token;
}
export async function sesionActual() { const { data } = await sb.auth.getSession(); ficha = data.session?.access_token || null; return data.session; }
export async function salir() { await sb.auth.signOut({ scope: 'local' }); }

const peticion = (accion, datos, extra) => fetch(SUPABASE_URL.replace(/\/+$/, '') + '/functions/v1/locke', {
  method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + ficha },
  body: JSON.stringify({ accion, ...datos }), ...extra
});
/** Llama a la función del servidor. */
export async function llamar(accion, datos = {}) {
  await sesionActual();
  let r;
  try { r = await peticion(accion, datos); } catch { throw new ErrorApi('No hay conexión con el servidor.', 'red', 0); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorApi(d.error || 'Error del servidor (' + r.status + ')', d.codigo, r.status);
  return d;
}
/** Envío de última hora al cerrar la pestaña: no espera respuesta. */
export const despedir = (accion, datos) => { try { peticion(accion, datos, { keepalive: true }).catch(() => {}); } catch {} };

/** Lee una consulta entera de mil en mil (límite del servidor). */
export async function todo(consulta) {
  const filas = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await consulta().range(i, i + 999);
    if (error) throw new ErrorApi(error.message);
    filas.push(...data);
    if (data.length < 1000) return filas;
  }
}
