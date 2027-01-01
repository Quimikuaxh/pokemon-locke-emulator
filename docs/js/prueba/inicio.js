// Modo prueba: se activa solo cuando js/config.js está vacío. La misma función del servidor corre en el navegador.
import { createClient, transaccion, borrarTodo } from './falso.js';
import { perfilPorCodigo } from '../nucleo/partida.js';
import { codigoRom } from '../nucleo/juegos/index.js';
import { olvidarRom, olvidarParche } from '../almacen.js';
import { h } from '../util.js';

document.body.dataset.papel = /admin(\.html)?$/.test(location.pathname) ? 'admin' : 'jugador';
document.querySelector('.cab').after(h('div', { class: 'franja' }, 'Modo prueba: todo se guarda solo en este navegador. ', h('a', { href: 'admin.html' }, 'Ver la administración'), ' ',
  h('button', { class: 'chico', onclick: async () => { if (confirm('Se borrarán la partida, el registro y la ROM recordada de esta prueba. ¿Seguir?')) { await borrarTodo(); await olvidarRom(); await olvidarParche(); location.reload(); } } }, 'Empezar de cero')));

window.supabase = { createClient };
let atender, rom;
window.Deno = { env: { get: k => k === 'SUPABASE_SERVICE_ROLE_KEY' ? 'modo prueba' : '' }, serve: f => { atender = f; } };
await import('./servidor.js');
// La primera ROM que se elige queda fijada como la del locke
document.addEventListener('change', async e => { const f = e.target.type === 'file' && e.target.files[0]; if (f) rom = { nombre: f.name, perfil: perfilPorCodigo(codigoRom(new Uint8Array(await f.slice(0, 0x200).arrayBuffer()))) }; }, true);
const real = window.fetch.bind(window);
window.fetch = async (u, o) => {
  if (!String(u).endsWith('/functions/v1/locke')) return real(u, o);
  const c = JSON.parse(o.body);
  if (c.accion === 'iniciar') await transaccion(d => { const x = d.config[0]; if (!x.rom_sha256) Object.assign(x, { rom_sha256: c.rom, rom_nombre: rom?.nombre || 'ROM de prueba', perfil: rom?.perfil || x.perfil }); });
  return atender(new Request('https://prueba.local/', { method: 'POST', headers: o.headers, body: o.body }));
};
