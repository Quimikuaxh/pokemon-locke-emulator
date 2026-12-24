// Entrada con Google. Google y Supabase son simulados: se comprueba lo que hace la página con sus respuestas.
import { createHash } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, elegirRom } from './apoyo.js';

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const CREDENCIAL = `${b64({ alg: 'RS256' })}.${b64({ email: 'ñu@gmail.com' })}.firma`;

/** respuesta: lo que contesta Supabase a la credencial. Devuelve lo que se le ha enviado. */
async function conServidor(page, respuesta, tablas = {}) {
  const enviado = [];
  await page.route('**/js/config.js*', r => r.fulfill({ contentType: 'text/javascript', body: "export const SUPABASE_URL = 'https://locke.supabase.co', CLAVE_PUBLICA = 'sb_publishable_prueba', CLIENTE_GOOGLE = 'cliente-de-prueba';" }));
  await page.route('https://accounts.google.com/gsi/client', r => r.fulfill({ contentType: 'text/javascript', body: `
    let o; window.google = { accounts: { id: { initialize(x) { o = x; window.pedido = { cliente: x.client_id, nonce: x.nonce }; },
      renderButton(s) { const b = document.createElement('button'); b.textContent = 'Iniciar sesión con Google'; b.onclick = () => o.callback({ credential: '${CREDENCIAL}' }); s.append(b); } } } };` }));
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  await page.route('https://locke.supabase.co/**', async r => {
    const u = new URL(r.request().url()); if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors });
    if (tablas.funcion && u.pathname === '/functions/v1/locke') return r.fulfill({ headers: cors, ...tablas.funcion });
    if (u.pathname !== '/auth/v1/token') return r.fulfill({ status: 200, headers: cors, json: tablas[u.pathname.split('/').pop()] || [] });
    enviado.push({ tipo: u.searchParams.get('grant_type'), ...r.request().postDataJSON(), pedido: await page.evaluate(() => window.pedido) });
    return r.fulfill({ headers: cors, ...respuesta });
  });
  return enviado;
}
const boton = page => page.getByRole('button', { name: 'Iniciar sesión con Google' });

const DENTRO = { status: 200, json: { access_token: `${b64({})}.${b64({ exp: 4e9 })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: 4e9, refresh_token: 'r', user: { id: 'u', email: 'ñu@gmail.com' } } };
test('con un correo dado de alta se entra a jugar @humo', async ({ page }) => {
  const enviado = await conServidor(page, DENTRO);
  await page.goto('/jugar.html');
  await boton(page).click();
  await expect(page.getByRole('heading', { name: 'Elige la ROM del locke' })).toBeVisible();
  expect(enviado).toHaveLength(1);
  expect(enviado[0]).toMatchObject({ tipo: 'id_token', provider: 'google', id_token: CREDENCIAL, pedido: { cliente: 'cliente-de-prueba' } });
  // A Google va la huella del nonce y a Supabase el original
  expect(createHash('sha256').update(enviado[0].nonce).digest('hex')).toBe(enviado[0].pedido.nonce);
});

test('con un correo sin dar de alta no se entra, se dice cuál es y se puede probar con otro', async ({ page }) => {
  const enviado = await conServidor(page, { status: 422, json: { code: 422, error_code: 'signup_disabled', msg: 'Signups not allowed for this instance' } });
  for (const ruta of ['/jugar.html', '/admin.html']) {
    await page.goto(ruta); enviado.length = 0;
    await boton(page).click();
    await expect(page.getByRole('alert')).toHaveText('La cuenta ñu@gmail.com no está dada de alta. Entra con el correo que diste a los administradores.');
    await boton(page).click();
    await expect.poll(() => enviado.length).toBe(2);
    expect(enviado[0].nonce).not.toBe(enviado[1].nonce);
    expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id)).toEqual([]);
  }
  if (process.env.CAPTURAS) await page.screenshot({ path: process.env.CAPTURAS + '/entrada.png' });
});

test('si no carga Google, se explica', async ({ page }) => {
  await conServidor(page, {});
  await page.route('https://accounts.google.com/gsi/client', r => r.abort());
  await page.goto('/jugar.html');
  await expect(page.getByRole('alert')).toContainText('No se ha podido cargar la entrada de Google');
});

for (const admin of [true, false]) test(`el enlace a la administración ${admin ? 'sale a un administrador' : 'no sale a un jugador'}`, async ({ page }) => {
  await conServidor(page, DENTRO, admin ? { config: [{ id: 1 }] } : {});
  await page.goto('/jugar.html');
  const enlace = page.getByRole('link', { name: 'Administración' });
  await expect(boton(page)).toBeVisible(); await expect(enlace).toHaveCount(0);
  const pregunta = page.waitForResponse(/rest\/v1\/config/);
  await boton(page).click(); await pregunta;
  await expect(page.getByRole('heading', { name: 'Elige la ROM del locke' })).toBeVisible();
  await expect(enlace).toHaveCount(admin ? 1 : 0);
  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(boton(page)).toBeVisible(); await expect(enlace).toHaveCount(0); await expect(page.getByRole('button', { name: 'Salir' })).toHaveCount(0);
});

test('la sesión se conserva al volver y aunque un administrador que no juega intente jugar', async ({ page }) => {
  await conServidor(page, DENTRO, { config: [{ id: 1, titulo: 'XDESEROS', vidas_iniciales: 10 }], funcion: { status: 403, json: { error: 'Esa cuenta de Google no está dada de alta como jugador.', codigo: 'entrar' } } });
  await page.goto('/admin.html'); await boton(page).click();
  const panel = page.getByRole('tab', { name: 'Registro' }); await expect(panel).toBeVisible();
  await page.reload(); await expect(panel).toBeVisible();
  await page.getByRole('link', { name: 'Jugar' }).click(); await elegirRom(page);
  await expect(page.getByRole('alert')).toContainText('no está dada de alta como jugador');
  await page.getByRole('link', { name: 'Administración' }).click(); await expect(panel).toBeVisible();
});

test('si la sesión ha caducado, se vuelve a pedir la entrada', async ({ page }) => {
  await conServidor(page, DENTRO, { funcion: { status: 401, json: { error: 'Tu sesión ha caducado. Vuelve a entrar.', codigo: 'entrar' } } });
  await page.goto('/jugar.html'); await boton(page).click(); await elegirRom(page);
  await expect(page.getByRole('alert')).toHaveText('Tu sesión ha caducado. Vuelve a entrar.'); await expect(boton(page)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Salir' })).toHaveCount(0);
});

test('un jugador que abre el panel no entra ni pierde la sesión', async ({ page }) => {
  await conServidor(page, DENTRO);
  await page.goto('/admin.html'); await boton(page).click();
  await expect(page.getByRole('alert')).toContainText('no es de administrador'); await expect(page.getByRole('tab')).toHaveCount(0);
  await page.getByRole('link', { name: 'Jugar' }).click(); await expect(page.getByRole('heading', { name: 'Elige la ROM del locke' })).toBeVisible();
});
