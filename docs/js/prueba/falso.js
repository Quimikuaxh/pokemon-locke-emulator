// Servidor de mentira para el modo prueba: guarda todo en IndexedDB de este navegador.
const abrir = () => new Promise((ok, mal) => { const r = indexedDB.open('xdeseros-prueba', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
let con; const op = async (m, f) => { con ||= await abrir(); return new Promise((ok, mal) => { const t = con.transaction('d', m), r = f(t.objectStore('d')); t.oncomplete = () => ok(r.result); t.onerror = () => mal(t.error); }); };
const leer = k => op('readonly', s => s.get(k)), poner = (k, v) => op('readwrite', s => s.put(v, k)), quitar = k => op('readwrite', s => s.delete(k));
export const ADMIN = '00000000-0000-4000-8000-000000000001', JUGADOR = '00000000-0000-4000-8000-000000000002';
const TABLAS = ['config', 'admins', 'jugadores', 'sesiones', 'eventos', 'partidas', 'capturas', 'muertes', 'randomizados', 'notificaciones_leidas', 'datos_rom', 'cartas', 'cofres', 'cartas_jugador', 'ruleta', 'overlays', 'fondos', 'dibujos', 'tickets'];
const inicial = () => ({ sec: 0, ...Object.fromEntries(TABLAS.map(t => [t, []])),
  config: [{ id: 1, titulo: 'XDESEROS', vidas_iniciales: 10, perfil: null, rom_nombre: null, rom_sha256: null, turbo: true, ver_pokemon: true, bloquear_sin_vidas: false, muertes_desde: 1, muertes_hasta_liga: true, objetos_iniciales: [], cofre_cartas: 3, cofre_rarezas: { comun: 60, rara: 25, epica: 10, legendaria: 5 }, medalla_tiradas: 0, medalla_intercambios: 0, premios_entrenadores: [], wonder_legendarios: true, abierto: true }],
  admins: [{ user_id: ADMIN }], jugadores: [{ id: JUGADOR, nick: 'Nacho', correo: 'nacho@prueba.local', activo: true, vidas: 10, tiradas: 0, intercambios: 0, medallas_premiadas: 0, entrenadores_ganados: '', iniciales_dados: false, medallas: 0, medallas_max: 8, tiempo: 0, ultimo_guardado: null }] });
const cerrojo = f => navigator.locks ? navigator.locks.request('xdeseros-prueba', f) : (cola = cola.then(f, f)); let cola = Promise.resolve();
export const borrarTodo = () => op('readwrite', s => s.clear());
export const transaccion = f => cerrojo(async () => { const d = { ...inicial(), ...await leer('db') }; const antes = JSON.stringify(d), r = f(d); if (JSON.stringify(d) !== antes) await poner('db', d); return r; });

const ahora = () => new Date().toISOString(), uid = () => crypto.randomUUID();
const DEF = {
  jugadores: () => ({ id: uid(), activo: true, tiradas: 0, intercambios: 0, medallas_premiadas: 0, entrenadores_ganados: '', iniciales_dados: false, medallas: 0, medallas_max: 8, tiempo: 0, ultimo_guardado: null, creado: ahora() }),
  sesiones: () => ({ id: uid(), inicio: ahora(), latido: ahora(), fin: null, motivo: null }), eventos: d => ({ id: ++d.sec, uid: uid(), sesion: null, datos: {}, momento: ahora() }),
  partidas: d => ({ id: uid(), orden: ++d.sec, avisos: [], momento: ahora() }), capturas: d => ({ id: ++d.sec, variocolor: false, momento: ahora() }), muertes: d => ({ id: ++d.sec, anulada: false, momento: ahora() }), randomizados: () => ({ momento: ahora() }),
  tickets: d => ({ id: ++d.sec, datos: {}, momento: ahora(), resuelto: null }), ruleta: d => ({ id: ++d.sec, activa: true }), overlays: () => ({ camara: true, capturas: true, muertes: true, equipo: [] }), cartas: d => ({ id: ++d.sec, texto: '', activa: true }), cofres: d => ({ id: ++d.sec, dado: ahora(), abierto: null }), cartas_jugador: d => ({ id: ++d.sec, usada: null })
};
const viva = (d, j) => d.muertes.filter(m => m.jugador === j && !m.anulada);
const VISTAS = {
  publico_config: d => d.config,
  clasificacion: d => d.jugadores.filter(j => j.activo).map(({ correo, ...j }) => { const n = viva(d, j.id).length; return { ...j, vidas_max: j.vidas, muertes: n, vidas: Math.max(j.vidas - n, 0), capturas: d.capturas.filter(c => c.jugador === j.id).length,
    jugando: d.sesiones.some(s => s.jugador === j.id && !s.fin && Date.now() - Date.parse(s.latido) < 18e4) }; }),
  notificaciones: d => d.eventos.filter(e => ['muerto_pelea', 'sobrenivel', 'sin_guardar', 'ticket'].includes(e.tipo) || (e.tipo === 'partida_guardada' && e.datos.avisos?.length) || (e.tipo === 'captura' && e.datos.fuera) || (e.tipo === 'carta_usada' && e.datos.manual))
    .map(e => ({ ...e, leida: d.notificaciones_leidas.some(l => l.evento === e.id && l.admin === ADMIN) })),
  clasificacion_capturas: d => d.capturas.map(c => ({ ...c, muerto: viva(d, c.jugador).some(m => m.clave === c.clave) }))
};
// Como en Postgres, ->> devuelve siempre texto
const texto = v => v === undefined || v === null ? null : typeof v === 'object' ? JSON.stringify(v) : String(v);
const val = (f, c) => c.includes('->>') ? texto(f[c.split('->>')[0]]?.[c.split('->>')[1]]) : f[c];

class Consulta {
  constructor(t) { this.t = t; this.f = []; this.que = 'select'; }
  select(c = '*') { this.cols = c; return this; }
  insert(x) { this.que = 'insert'; this.x = x; return this; } upsert(x, o) { this.que = 'upsert'; this.x = x; this.o = o; return this; }
  update(x) { this.que = 'update'; this.x = x; return this; } delete() { this.que = 'delete'; return this; }
  neq(c, v) { return this.#y(f => val(f, c) !== v); } eq(c, v) { return this.#y(f => val(f, c) === v); } is(c, v) { return this.#y(f => (val(f, c) ?? null) === v); } in(c, l) { return this.#y(f => l.includes(val(f, c))); }
  gt(c, v) { return this.#y(f => val(f, c) > v); } gte(c, v) { return this.#y(f => val(f, c) >= v); } lt(c, v) { return this.#y(f => val(f, c) < v); }
  #y(g) { this.f.push(g); return this; }
  order(c, o) { this.ord = [c, o?.ascending === false ? -1 : 1]; return this; } limit(n) { this.r = [0, n - 1]; return this; } range(a, b) { this.r = [a, b]; return this; }
  single() { this.uno = 1; return this; } maybeSingle() { this.uno = 2; return this; }
  then(a, b) { return transaccion(d => this.#haz(d)).then(data => ({ data, error: null }), e => ({ data: null, error: { message: e.message } })).then(a, b); }
  #haz(d) {
    const pasa = f => this.f.every(g => g(f)), T = d[this.t]; let s;
    if (this.que === 'insert' || this.que === 'upsert') {
      s = [];
      for (const x of [].concat(this.x)) {
        const k = this.o?.onConflict?.split(','); if (k && T.some(f => k.every(c => f[c] === x[c]))) continue;
        const n = { ...(DEF[this.t]?.(d) || {}), ...x }; T.push(n); s.push(n);
      }
    } else if (this.que === 'update') { s = T.filter(pasa); s.forEach(f => Object.assign(f, this.x)); }
    else if (this.que === 'delete') { s = T.filter(pasa); d[this.t] = T.filter(f => !pasa(f)); }
    else {
      s = (VISTAS[this.t]?.(d) || T).filter(pasa);
      if (this.ord) { const [c, n] = this.ord; s = [...s].sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * n); }
      if (this.r) s = s.slice(this.r[0], this.r[1] + 1);
      if (this.cols?.includes(':')) s = s.map(f => Object.fromEntries(this.cols.split(',').map(c => { const [n, v] = c.trim().split(':'); return [n, val(f, v || n)]; })));
    }
    s = structuredClone(s);
    if (this.uno) { if (!s.length && this.uno === 1) throw new Error('No hay datos'); return s[0] ?? null; }
    return s;
  }
}
const papel = () => document.body.dataset.papel === 'admin' ? ADMIN : JUGADOR;
export function createClient() {
  return {
    from: t => new Consulta(t),
    rpc: (n, { correo, direccion } = {}) => transaccion(d => {
      if (n === 'overlay' || n === 'overlay_fondo') {
        const o = d.overlays.find(x => x.clave === direccion), j = o && d.jugadores.find(x => x.id === o.jugador && x.activo), f = o && d.fondos.find(x => x.variante === (o.camara ? 'con' : 'sin')); if (!j) return null;
        return n === 'overlay_fondo' ? f?.datos ?? null : { nick: j.nick, camara: o.camara, equipo: o.equipo, fondo: f?.version ?? null, avisos: d.eventos.filter(e => e.jugador === j.id && Date.now() - Date.parse(e.momento) < 12e4 && ((o.capturas && e.tipo === 'captura') || (o.muertes && e.tipo === 'muerte' && !e.datos.no_cuenta))).map(e => ({ id: e.id, tipo: e.tipo, especie: e.datos.especie, nombre: e.datos.pokemon, nivel: e.datos.nivel, variocolor: e.datos.variocolor })) };
      }
      if (n === 'cuenta_de') return d.jugadores.find(j => j.correo === correo)?.id ?? null; if (n !== 'cerrar_caducadas') return null; for (const s of d.sesiones) if (!s.fin && Date.now() - Date.parse(s.latido) > 18e4) { s.fin = s.latido; s.motivo = 'sin_senal';
      d.eventos.push({ ...DEF.eventos(d), jugador: s.jugador, sesion: s.id, tipo: 'sesion_cierre', momento: s.latido, datos: { motivo: 'sin_senal', duracion: Math.round((Date.parse(s.latido) - Date.parse(s.inicio)) / 1000) } }); } return null; }).then(data => ({ data, error: null })),
    storage: { from: () => ({ upload: async (k, b) => { await poner('a/' + k, new Uint8Array(b)); return { error: null }; }, download: async k => { const b = await leer('a/' + k); return b ? { data: new Blob([b]), error: null } : { data: null, error: { message: 'no existe' } }; },
      createSignedUploadUrl: async path => ({ data: { path, token: 'prueba' }, error: null }), uploadToSignedUrl: async (k, _, b) => { await poner('a/' + k, new Uint8Array(await new Blob([b]).arrayBuffer())); return { error: null }; },
      createSignedUrl: async k => { const b = await leer('a/' + k); return b ? { data: { signedUrl: URL.createObjectURL(new Blob([b])) + '#parche' }, error: null } : { data: null, error: { message: 'no existe' } }; },
      list: async c => { const l = []; if (!c) return { data: [...new Set((await op('readonly', s => s.getAllKeys())).filter(k => String(k).startsWith('a/')).map(k => k.split('/')[1]))].map(name => ({ name })), error: null }; for (const k of await op('readonly', s => s.getAllKeys())) if (String(k).startsWith(`a/${c}/`)) l.push({ name: k.slice(c.length + 3), metadata: { size: (await leer(k)).length } }); return { data: l, error: null }; },
      remove: async l => { for (const k of l) await quitar('a/' + k); return { error: null }; } }) },
    auth: {
      onAuthStateChange() {}, getSession: async () => ({ data: { session: { access_token: papel() } } }), getUser: async t => ({ data: { user: { id: t } }, error: null }),
      signOut: async () => ({}), signInWithIdToken: async () => ({ data: { session: { access_token: papel() } }, error: null }),
      admin: { createUser: async () => ({ data: { user: { id: uid() } }, error: null }), updateUserById: async () => ({ error: null }),
        deleteUser: id => transaccion(d => { d.jugadores = d.jugadores.filter(j => j.id !== id); for (const t of ['sesiones', 'eventos', 'partidas', 'capturas', 'muertes', 'randomizados', 'cofres', 'cartas_jugador', 'overlays', 'tickets']) d[t] = d[t].filter(x => x.jugador !== id); }).then(() => ({ error: null })) }
    }
  };
}
