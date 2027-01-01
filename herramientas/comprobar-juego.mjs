// Dice qué funciona de la web con un juego, qué falta y qué no cuadra. Para añadir un juego o un hack: .claude/skills/nuevo-juego/SKILL.md
// Uso: node herramientas/comprobar-juego.mjs ROM [PARTIDA.sav]      No sale nada del equipo. Acaba con error si algo falta.
import { openSync, readSync, closeSync, readFileSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PERFILES, crc16, perfilPorCodigo, detectar, leerGeneral, analizarPartida } from '../docs/js/nucleo/partida.js';
import { archivos, narc, banco, leerDatosRom, leerNiveles, sabeLeerRom, TABLAS } from '../docs/js/nucleo/rom.js';
import { abrirPartida, bolsilloDe, bolsilloEditable, seEdita } from '../docs/js/nucleo/premios.js';
import { PASOS, conTope } from '../docs/js/nucleo/tope.js';
import { importante, nombreEntrenador, premiables } from '../docs/js/nucleo/entrenadores.js';
import { nombreEspecie, nombreHabilidad, nombreLugar, nombreObjeto, objetoAmpliado } from '../docs/js/nucleo/pk.js';
import { especiesDe } from '../docs/js/nucleo/adaptar.js';
import { nombreAtaque } from '../docs/js/nucleo/diferencias.js';
import { LETRAS4 } from '../docs/js/nucleo/datos-editor.js';
import { consolaDe } from '../docs/js/nucleo/juegos/index.js';
import { LETRAS3 } from '../docs/js/nucleo/letras3.js';
import { tablas3, texto3 } from '../docs/js/nucleo/rom3.js';
import { objetoDeJuego } from '../docs/js/nucleo/gen3.js';

const texto = (b, o, n) => String.fromCharCode(...b.subarray(o, o + n)).replace(/\0.*$/s, '').trim();
const unos = (l, n = 12) => l.slice(0, n).join(', ') + (l.length > n ? ` y ${l.length - n} más` : '');
const SIN_NOMBRE = /n\.º|^\(\?\)$|^\?+$/;

/** De qué plataforma es, por su cabecera: { plataforma, codigo, titulo }. */
export function identificar(b) {
  // En DS, la suma del logotipo, que es siempre la misma, o la de la cabecera, que algún hack no recalcula
  if (b.length >= 0x160 && ((b[0x15C] === 0x56 && b[0x15D] === 0xCF) || crc16(b, 0, 0x15E) === (b[0x15E] | b[0x15F] << 8))) return { plataforma: 'ds', codigo: texto(b, 12, 4), titulo: texto(b, 0, 12) };
  if (b.length >= 0xC0 && b[0xB2] === 0x96) return { plataforma: 'gba', codigo: texto(b, 0xAC, 4), titulo: texto(b, 0xA0, 12) };
  const m = texto(b, 0x100, 4); if (m === 'NCSD' || m === 'NCCH') return { plataforma: '3ds', codigo: '', titulo: '' };
  return { plataforma: null, codigo: '', titulo: '' };
}

/** Qué hay hecho para ese perfil: [[función, sí o no, dónde se hace]…]. Sale del propio código, para que no se quede viejo. */
export function funciones(id) {
  const P = PERFILES[id], g = leerGeneral(new Uint8Array(consolaDe(id).partida), 0, id, true), D = 'docs/js/nucleo/', F = `${D}juegos/${id}.js`;
  return [
    ['Leer la partida: equipo, cajas, capturas y muertes', true, D + 'partida.js'], ['Saber si se ha pasado la liga', g.liga !== undefined, D + 'partida.js'],
    ['Rutas', !!P.zonas, F + ' (rutas)'], ['Aviso de ruta nueva', !!P.salvajes, F + ' (salvajes)'],
    ['Dinero', g.dinero !== undefined, D + 'partida.js'], ['Objetos y Poké Balls', !!P.mochila, F + ' (partida.mochila)'], ['Qué medallas tiene, no solo cuántas', g.insignias !== undefined, F + ' (medallas)'],
    ['Contra quién se lucha', !!P.rivales, F + ' (rivales), y escaner.js'], ['A quién se ha ganado', !!P.vencidos, F + ' (vencidos)'], ['Premios por entrenador', premiables(id).length > 0, F + ' (entrenadores)'],
    ['Leer la ROM: habilidades, ataques y niveles', sabeLeerRom(id), F + ' (rom)'], ['Level cap', conTope(id).length > 0, F + ' (pasos)'], ['Premios en la partida y editor', seEdita(id), F + ' (mochila)']
  ];
}

// El 0x120 es el «&» de las parejas de entrenadores, que no está en el alfabeto de los motes
const letra4 = c => (c === 0x120 ? '&' : LETRAS4[c - 0x121] || '\uFFFD');
/** Un texto de la ROM. Algunos bancos, como el de entrenadores, llevan 9 bits por letra detrás de un 0xF100. En 4.ª generación se usan 15 bits de cada número, y en 5.ª, 16. */
export function leerTexto(t, gen) {
  let l = t;
  if (t[0] === 0xF100) {
    const usa = gen === 4 ? 15 : 16; let n = 0n; t.slice(1).forEach((x, i) => { n |= BigInt(x & (1 << usa) - 1) << BigInt(i * usa); });
    l = []; for (let i = 0; (i + 1) * 9 <= (t.length - 1) * usa; i++) { const c = Number(n >> BigInt(i * 9) & 511n); if (c === 511) break; l.push(c); }
  }
  return l.map(c => (gen === 4 ? letra4(c) : String.fromCharCode(c))).join('');
}

const limpio = t => t.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
// Los nombres de especie que traen como mucho los juegos originales, con huevos y formas: 496 en 4.ª generación, y 652 (Negro) o 687 (Negro 2) en 5.ª
const MAX_ESPECIES = { 4: 500, 5: 700 };
/** Cuántas especies nombra una ROM de DS sin perfil: { n, max }, o null si no se encuentran. Si pasa de `max`, es un hack ampliado. */
export function contarEspecies(b) {
  let F; try { F = archivos(b); } catch { return null; }
  for (const { gen, textos } of Object.values(TABLAS)) {
    let n = 0; try { for (const x of narc(F.get(textos))) { let l; try { l = banco(x, gen); } catch { continue; } if (l[25] && limpio(leerTexto(l[25], gen)) === 'pikachu') n = Math.max(n, l.length); } } catch { continue; }
    if (n) return { n, max: MAX_ESPECIES[gen] };
  }
  return null;
}

/** Los textos de una ROM: { decir: de los códigos del juego a texto, objetos: sus nombres por el número de la web, entrenadores: ídem }. */
function textosDe(b, T, gen, id) {
  if (gen === 3) {
    const t = tablas3(b), objetos = []; for (let i = 1; i < 377; i++) { const o = t.objetos + i * 44; if (i < 375 || b[o + 14] + b[o + 15] * 256 === i) objetos[objetoDeJuego(i)] = texto3(b, o, 14); }   // Rojo Fuego/Verde Hoja tiene dos menos
    return { decir: q => (q || []).map(c => LETRAS3[c]).join(''), objetos: Array.from(objetos, x => x || ''), entrenadores: Array.from({ length: PERFILES[id].vencidos[1] }, (_, n) => texto3(b, t.entrenadores + n * 40 + 4, 12)) };
  }
  const F = archivos(b), bancos = narc(F.get(T.textos)).map(x => { try { return banco(x, gen); } catch { return []; } }), decir = t => leerTexto(t || [], gen);
  // El banco de objetos empieza igual en todos los idiomas: 1 Master Ball, 2 Ultra Ball
  const objetos = bancos.find(x => limpio(decir(x[1])) === 'masterball' && limpio(decir(x[2])) === 'ultraball')?.map(decir);
  let cuantos = 0, mal; try { cuantos = narc(F.get(T.entrenadores)).length; } catch (e) { mal = e.message; }
  const nums = Array.from({ length: cuantos }, (_, i) => i).filter(n => importante(n, id));
  return { decir, objetos, mal, entrenadores: cuantos ? bancos.filter(x => x.length === cuantos).map(x => x.map(decir)).find(x => nums.some(n => limpio(x[n] || ''))) : null };
}

/** Comprueba una ROM. Devuelve [{ estado: ok | falta | mirar, que, detalle }]. */
export function comprobarRom(b, id) {
  const r = [], pon = (estado, que, detalle = '') => r.push({ estado, que, detalle }), T = TABLAS[id], gen = PERFILES[id].gen;
  // Lo que no depende de la ROM: que las tablas del repositorio se completen entre sí
  if (PERFILES[id].zonas) {
    const sin = [...new Set(PERFILES[id].zonas)].filter(n => n && SIN_NOMBRE.test(nombreLugar(n, gen, id)));
    pon(sin.length ? 'falta' : 'ok', 'Nombre de las rutas', sin.length ? 'Sin nombre: ' + unos(sin) : '');
  }
  if (!T) { pon('falta', 'Tablas de la ROM', 'No se sabe dónde están las de este juego: añádelas a su ficha, en docs/js/nucleo/juegos/.'); return r; }

  let textos; try { textos = textosDe(b, T, gen, id); } catch (e) { pon('falta', 'Archivos de la ROM', e.message); return r; }
  const { decir, objetos, entrenadores: nombres, mal } = textos;

  try {
    const d = leerDatosRom(b, id), hay = especiesDe(id), n = hay.length, distintos = [];
    pon('ok', 'Datos de los Pokémon', `${n} especies y ${d.pp.length} ataques`);
    for (const i of hay) if (limpio(decir(d.especies[i].q)) !== limpio(nombreEspecie(i))) distintos.push(`${i} ${decir(d.especies[i].q)}`);
    if (distintos.length) pon('mirar', 'Especies con otro nombre', `${unos(distintos)}. Si son otros Pokémon, el hack no es compatible.`);
    const vacias = d.especies.map((e, i) => [e, i]).filter(([e, i]) => i && e && (!e.b.every(Boolean) || !e.n.length || !e.h.some(Boolean))).map(([, i]) => nombreEspecie(i));
    if (vacias.length) pon('mirar', 'Especies sin características, ataques o habilidad', unos(vacias));
    const hab = [...new Set(d.especies.flatMap(e => e?.h || []))].filter(x => x && SIN_NOMBRE.test(nombreHabilidad(x))); if (hab.length) pon('falta', 'Habilidades sin nombre', unos(hab));
    const mov = [...new Set(d.especies.flatMap(e => (e?.n || []).filter((_, i) => i % 2)))].filter(x => SIN_NOMBRE.test(nombreAtaque(x))); if (mov.length) pon('falta', 'Ataques sin nombre', unos(mov));
  } catch (e) { pon('falta', 'Datos de los Pokémon', e.message); }

  if (!objetos) pon('mirar', 'Objetos', 'No se encuentran sus nombres en la ROM: no se pueden comparar.');
  else {
    const sin = [], fuera = [], amp = PERFILES[id].ampliado; objetos.forEach((suyo, suN) => { const n = amp ? objetoAmpliado(suN, amp) : suN; if (!n || !limpio(suyo) || SIN_NOMBRE.test(suyo)) return; if (SIN_NOMBRE.test(nombreObjeto(n))) sin.push(`${n} ${suyo}`); else if (seEdita(id) && bolsilloEditable(id, n) === null && bolsilloDe(id, n) === null) fuera.push(`${n} ${suyo}`); });
    pon(sin.length ? 'falta' : 'ok', 'Nombre de los objetos', sin.length ? 'Sin nombre en la web: ' + unos(sin) : `${objetos.length - 1} comparados`);
    if (fuera.length) pon('mirar', 'Objetos sin bolsillo', unos(fuera) + '. No se podrán dar ni editar.');
  }

  if (mal) pon('falta', 'Entrenadores', mal);
  else {
    const nums = (nombres || []).map((_, i) => i).filter(n => importante(n, id));
    if (!nombres) pon('mirar', 'Nombres de los entrenadores', 'No se encuentran en la ROM: comprueba a mano los números de su ficha.');
    else {
      const de = new Map(); for (const n of nums) { const k = nombreEntrenador(n, id); if (!de.has(k)) de.set(k, new Map()); const x = nombres[n] || '(vacío)'; de.get(k).set(x, [...de.get(k).get(x) || [], n]); }
      pon('mirar', 'Entrenadores, como los llama la web y como salen en la ROM', [...de].map(([k, v]) => `\n      ${v.size > 1 ? '!' : ' '} ${k}: ${[...v].map(([x, ns]) => `${x} (${unos(ns)})`).join(', ')}`).join(''));
      // Un nombre que la ROM pone a varios de la web es de relleno («Ash» en los números sin usar de HeartGold): no dice de quién es
      const suyos = new Map(); for (const [k, v] of de) for (const x of v.keys()) suyos.set(x, suyos.has(x) ? null : k);
      const fuera = nombres.map((x, n) => [x, n]).filter(([x, n]) => limpio(x) && suyos.get(x) && !importante(n, id)).map(([x, n]) => `${n} ${x} (${suyos.get(x)})`);
      if (fuera.length) pon('mirar', 'Se llaman como un entrenador importante y no están en la web', `${unos(fuera)}. Si se lucha contra ellos, añádelos a su ficha.`);
    }
    const pide = conTope(id), niveles = leerNiveles(b, id, pide), faltan = pide.filter(n => !niveles[n]);
    if (pide.length) {
      pon(faltan.length ? 'falta' : 'ok', 'Niveles del level cap', (faltan.length ? 'No se leen los de ' + unos(faltan.map(n => `${nombreEntrenador(n, id)} (${n})`)) + '. ' : '') + PASOS[id].map(p => Math.max(0, ...p.map(n => niveles[n] || 0))).join(' → '));
      const tope = PASOS[id].map(p => [p, Math.max(0, ...p.map(n => niveles[n] || 0))]), baja = tope.filter(([, x], i) => i && x && x < tope[i - 1][1]).map(([p]) => nombreEntrenador(p[0], id));
      if (baja.length) pon('mirar', 'El level cap baja', `Al llegar a ${unos(baja)}. ¿El hack cambia el orden de los líderes?`);
    }
  }
  return r;
}

/** Comprueba una partida guardada: que se lea, y que escribirla y volverla a leer no la cambie. */
export function comprobarPartida(sav, id, rom = null) {
  const r = [], pon = (estado, que, detalle = '') => r.push({ estado, que, detalle }), b = sav.slice(0, consolaDe(id).partida), P = PERFILES[id], visto = detectar(b), a = analizarPartida(b, id);   // lo que pase de ahí es la ficha de algún emulador
  if (visto !== id) pon('falta', 'La partida es de otro juego', `Parece de ${PERFILES[visto]?.nombre || 'ninguno conocido'}, no de ${P.nombre}.`);
  if (!a.valida) { pon('falta', 'Leer la partida', 'Motivo: ' + a.motivo); return r; }
  pon('mirar', 'Compara con lo que se ve en el juego', [`${a.medallas} medallas`, `${a.horas}:${String(a.min).padStart(2, '0')} jugadas`, a.dinero !== undefined && `${a.dinero} ₽`, P.zonas && `en ${nombreLugar(a.lugar, P.gen, id) || 'un sitio sin nombre (mapa ' + a.mapa + ')'}`,
    'equipo: ' + a.equipo.map(m => `${nombreEspecie(m.especie)} ${m.nivel}, ${m.ps}/${m.psMax} PS`).join('; '), `${a.cajas.length} en las cajas`].filter(Boolean).join(' · '));
  if (P.mochila && a.mochila === null) pon('falta', 'Mochila', 'No se lee: algún objeto o cantidad no cuadra.');
  else if (P.mochila) { const sin = Object.keys(a.mochila).filter(n => SIN_NOMBRE.test(nombreObjeto(+n))); pon(sin.length ? 'falta' : 'mirar', 'Mochila', sin.length ? 'Objetos sin nombre: ' + unos(sin) : unos(Object.entries(a.mochila).map(([n, c]) => `${nombreObjeto(+n)} ×${c}`), 20) || 'Vacía'); }
  if (seEdita(id)) {
    let datos = null; try { datos = rom && leerDatosRom(rom, id); } catch { /* ya se ha dicho al comprobar la ROM */ }
    const p = abrirPartida(b, id), antes = p.foto(datos), rotos = antes.lista.rotos.length, otra = p.cerrar(), z = analizarPartida(otra, id);
    if (rotos) pon('mirar', 'Pokémon dañados', String(rotos));
    const igual = z.valida && JSON.stringify(abrirPartida(otra, id).foto(datos)) === JSON.stringify(antes);
    pon(igual ? 'ok' : 'falta', 'Escribir la partida y volver a leerla', igual ? '' : 'No queda igual: no des premios ni uses el editor.');
  }
  return r;
}

const MARCA = { ok: '  bien ', falta: '  FALTA', mirar: '  mirar' }, GUIA = '.claude/skills/nuevo-juego/SKILL.md';
export function informe(l) { return l.map(x => `${MARCA[x.estado]}  ${x.que}${x.detalle ? ': ' + x.detalle : ''}`).join('\n'); }

function principal([ruta, sav]) {
  if (!ruta || !existsSync(ruta)) { console.error('Uso: node herramientas/comprobar-juego.mjs ROM [PARTIDA.sav]'); return 2; }
  if (statSync(ruta).isDirectory()) { const rpg = ['Game.ini', 'mkxp.json', 'Data/Scripts.rxdata', 'Game.rgssad'].some(f => existsSync(join(ruta, f))); console.log(rpg ? `Es un juego de RPG Maker: no tiene ROM ni soporte. Mira «Fangames» en ${GUIA}.` : 'Es una carpeta, no una ROM.'); return 1; }
  // Primero solo la cabecera: una ROM de 3DS ocupa varios GB
  const cab = new Uint8Array(0x200), f = openSync(ruta, 'r'); readSync(f, cab, 0, 0x200, 0); closeSync(f);
  const { plataforma, codigo, titulo } = identificar(cab);
  if (plataforma !== 'ds' && plataforma !== 'gba') { console.log(plataforma ? `Es de ${plataforma.toUpperCase()} (${codigo || 'sin código'}): esa plataforma no tiene soporte. Mira su sección en ${GUIA}.` : 'No se reconoce: no parece una ROM de DS, GBA ni 3DS.'); return 1; }
  const b = new Uint8Array(readFileSync(ruta)), id = perfilPorCodigo(codigo);
  console.log(`${titulo} · código ${codigo} · ${(b.length / 2 ** 20).toFixed(0)} MB\nHuella: ${createHash('sha256').update(b).digest('hex')}`);
  const esp = id || plataforma !== 'ds' ? null : contarEspecies(b);
  if (esp?.n > esp?.max) { console.log(`Ningún perfil usa ese código y nombra ${esp.n} especies, más que cualquier juego original de su generación: es un hack ampliado y no es compatible. No añadas su código. Mira «Condiciones para que un juego entre» en ${GUIA}.`); return 1; }
  if (!id) { console.log(`Ningún perfil usa ese código. Si es un hack compatible de otro juego, con otro código, añádelo a la ficha de ese juego, en docs/js/nucleo/juegos/. Si es otro juego, mira ${GUIA}.`); return 1; }
  const hay = funciones(id), rom = comprobarRom(b, id), partida = sav ? comprobarPartida(new Uint8Array(readFileSync(sav)), id, b) : [];
  console.log(`\nPerfil: ${PERFILES[id].nombre} (${id})\n${hay.map(([q, si, d]) => `  ${si ? 'sí' : 'NO'}  ${q}${si ? '' : `  → ${d}`}`).join('\n')}\n\nROM\n${informe(rom)}`);
  console.log(sav ? `\nPartida\n${informe(partida)}` : '\nSin partida: pásala como segundo argumento para comprobar también que se lee.');
  const faltan = [...rom, ...partida].filter(x => x.estado === 'falta').length, no = hay.filter(x => !x[1]).length;
  console.log(`\n${faltan ? plural(faltan, 'cosa falla', 'cosas fallan') : 'Nada falla'}${no ? ` y ${plural(no, 'función no está hecha', 'funciones no están hechas')} para este juego` : ''}. Lo marcado con «mirar» lo tiene que comprobar una persona.`);
  return faltan ? 1 : 0;
}
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) process.exitCode = principal(process.argv.slice(2));
