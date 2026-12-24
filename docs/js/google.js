// Botón oficial de Google. Al pulsarlo, Google devuelve la credencial sin salir de la página y con ella se abre la sesión en Supabase.
// Descartado entrar con redirección: obliga a enseñar el dominio de Supabase al elegir la cuenta.
import { CLIENTE_GOOGLE } from './config.js';

const GUION = 'https://accounts.google.com/gsi/client';
let cargando = null;
const cargar = () => cargando ??= new Promise((bien, mal) => {
  const falla = () => mal(new Error('No se ha podido cargar la entrada de Google. Comprueba tu conexión o si algo la bloquea, y recarga la página.'));
  const s = document.createElement('script');
  Object.assign(s, { src: GUION, async: true, onload: () => window.google?.accounts?.id ? bien(window.google.accounts.id) : falla(), onerror: falla });
  document.head.append(s);
}).catch(e => { cargando = null; throw e; });
const huella = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');

/** Pinta el botón en `sitio`. alElegir recibe { token, nonce }: cada nonce sirve para una sola entrada, así que tras un fallo hay que pintarlo otra vez. */
export async function botonGoogle(sitio, alElegir) {
  const id = await cargar(), nonce = crypto.randomUUID();
  id.initialize({ client_id: CLIENTE_GOOGLE, nonce: await huella(nonce), use_fedcm_for_button: true, callback: ({ credential }) => alElegir({ token: credential, nonce }) });
  sitio.replaceChildren();
  id.renderButton(sitio, { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', locale: 'es' });
}
/** El correo de la credencial, solo para enseñarlo: quien la comprueba es Supabase. */
export function correoDe(token) {
  try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))).email || ''; } catch { return ''; }
}
