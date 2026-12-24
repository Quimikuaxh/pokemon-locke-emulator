// Cifrado de la partida entre la web y el servidor. Lo usan los dos lados.
//  1. Al entrar, cada lado crea un par de claves de un solo uso (ECDH) y de ahí sale una clave común que no viaja.
//  2. Con ella, el servidor manda envuelta la llave de la sesión, y con esa llave va cifrada la partida en los dos sentidos.
//  3. El servidor no guarda la llave: la vuelve a calcular a partir de su clave secreta y del número de sesión.
const S = crypto.subtle, CURVA = { name: 'ECDH', namedCurve: 'P-256' }, AES = { name: 'AES-GCM', length: 256 };
const texto = t => new TextEncoder().encode(t);

export const aB64 = b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

const derivar = async (base, sesion, uso, extraible, usos) => S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: texto(sesion), info: texto('xdeseros ' + uso) },
  await S.importKey('raw', base, 'HKDF', false, ['deriveKey']), AES, extraible, usos);
// El contexto (sesión y sentido) va autenticado: lo cifrado para una cosa no vale para otra
const gcm = (iv, sesion, uso) => ({ name: 'AES-GCM', iv, additionalData: texto(uso + ' ' + sesion) });
const unir = (iv, c) => { const r = new Uint8Array(12 + c.byteLength); r.set(iv); r.set(new Uint8Array(c), 12); return r; };
const juntar = (iv, c) => aB64(unir(iv, c));
const nuevoIv = () => crypto.getRandomValues(new Uint8Array(12));

/** Par de claves de un solo uso. `publica` se envía al otro lado. */
export async function crearPar() {
  const p = await S.generateKey(CURVA, false, ['deriveBits']);
  return { privada: p.privateKey, publica: aB64(new Uint8Array(await S.exportKey('raw', p.publicKey))) };
}
const comun = async (privada, publica, sesion) => derivar(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', deB64(publica), CURVA, false, []) }, privada, 256), sesion, 'entrada', false, ['wrapKey', 'unwrapKey']);

/** Servidor: la llave de una sesión, siempre la misma para la misma sesión. */
export function llaveDeSesion(secreto, sesion) {
  if (!secreto) throw new Error('Falta la clave secreta del servidor');
  return derivar(texto(secreto), sesion, 'partida', true, ['encrypt', 'decrypt']);
}
/** Servidor: envuelve la llave para quien envió `publica`. */
export async function entregarLlave(llave, publica, sesion) {
  const par = await crearPar(), iv = nuevoIv();
  return { publica: par.publica, llave: juntar(iv, await S.wrapKey('raw', llave, await comun(par.privada, publica, sesion), gcm(iv, sesion, 'llave'))) };
}
/** Navegador: recupera la llave. No se puede exportar. */
export async function recibirLlave(privada, entrega, sesion) {
  const b = deB64(entrega.llave);
  return S.unwrapKey('raw', b.subarray(12), await comun(privada, entrega.publica, sesion), gcm(b.subarray(0, 12), sesion, 'llave'), AES, false, ['encrypt', 'decrypt']);
}

/** `sentido`: 'bajar' (del servidor a la web) o 'subir'. */
export async function cifrar(llave, datos, sesion, sentido) { const iv = nuevoIv(); return juntar(iv, await S.encrypt(gcm(iv, sesion, sentido), llave, datos)); }
/** Falla si se ha tocado algo o si no era para esa sesión y ese sentido. */
export async function descifrar(llave, cifrado, sesion, sentido) { const b = deB64(cifrado); return new Uint8Array(await S.decrypt(gcm(b.subarray(0, 12), sesion, sentido), llave, b.subarray(12))); }

// El randomizado de cada jugador se guarda ya cifrado en el almacén, con su propia clave: así puede bajarse directo y quedarse en el navegador.
const conClave = (clave, uso) => S.importKey('raw', deB64(clave), 'AES-GCM', false, [uso]);
export const nuevaClave = () => aB64(crypto.getRandomValues(new Uint8Array(32)));
export async function sellar(clave, datos, id) { const iv = nuevoIv(); return unir(iv, await S.encrypt(gcm(iv, id, 'randomizado'), await conClave(clave, 'encrypt'), datos)); }
export async function abrirSello(clave, b, id) { return new Uint8Array(await S.decrypt(gcm(b.subarray(0, 12), id, 'randomizado'), await conClave(clave, 'decrypt'), b.subarray(12))); }
