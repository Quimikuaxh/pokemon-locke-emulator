// Todo lo que cambia de un juego a otro, en una ficha por juego. Los demás módulos leen de aquí.
// Lo que un juego no tiene va a null, nunca se omite: así la web no enseña esa función, y una prueba (pruebas/juegos.test.js) avisa de lo que falte.
//   codigos      primeras letras del código de la ROM
//   partida      posiciones dentro de la partida. En 4.ª generación, desde el principio del bloque general; en 5.ª, desde el de la copia.
//                mochila: todos los bolsillos seguidos, en huecos de 4 bytes (objeto y cantidad): dónde empieza y cuántos hay.
//                liga: marca de haber entrado en el Salón de la Fama (en Negro/Blanco, haber ganado a Ghechis). En 4.ª generación va con los datos del entrenador
//   rutas        lugar de cada mapa. salvajes: mapas donde salen Pokémon andando. lugares: los que se llaman como otro
//   salon        cómo empieza la posición en el Salón de la Fama, si tras los créditos el juego vuelve a la hora de ese guardado (rastreador.js)
//   vencidos     un bit por entrenador al que se ha ganado, por su número: en qué bit empieza y cuántos hay
//   marcaFalsa   entrenadores que el juego da por vencidos aunque ganen ellos: si se les ha ganado lo dice solo el registro
//   rivales      cómo se sabe contra quién se lucha (escaner.js). clases: cuántas clases de entrenador hay, en 5.ª generación
//   entrenadores los importantes: [cargo, nombre, ...números]
//   medallas     en el orden en que las guarda el juego. primera: qué número lleva la suya en la web, donde van seguidas las de todos los juegos. segunda: lo mismo para las 8 de la segunda región. de: su líder. comparten: líder → medalla, si no es el de la lista.
//                En `insignias` va un bit por medalla, en su número. Las operaciones de bits de JavaScript dan la vuelta a los 32: dos medallas de un juego no pueden caer en el mismo bit, ni cada grupo de 8 empezar en una vuelta y acabar en otra
//   pasos        los del level cap, en orden y por su número. Van juntos los que se pueden hacer en distinto orden
//   rom          dónde está cada tabla y, dentro de cada ataque, sus PP
//                En 3.ª generación las tablas se buscan (rom3.js) y las posiciones de la partida son las del bloque seguido que monta gen3.js.
//                juego: su número en los Pokémon capturados. clave: la que cifra dinero y mochila. pc: los objetos guardados en el PC.
//                memoria: los tres punteros a la partida y cuánto se separan, el equipo y el combate. prestado: tipos de combate que no son del jugador.
//                enJuego: va a cero en el título y el menú. resumen: más de 1 mientras el juego repasa la aventura al continuar
//   mochila      huecos de cada bolsillo, [primero, cuántos]: los que se dan como premio y los que además se editan. mo: de cuál a cuál, y otra suelta. sumas: bloques que se escriben, en 5.ª generación
//   ampliado     lo que añade un hack que pasa de los límites de su generación (bb2.js). tam: lo que ocupa la partida. especies: primera y última de las suyas. ataques: el último.
//                objetos: el último, y los que en la web llevan otro número (desde cuál, y cuánto se les suma) porque aquí ya es de otro objeto.
//                cajas: dónde siguen a partir de la 25, cuántas más hay y qué número de suma lleva la primera. mt: el primer objeto de las MT que van en su bloque propio. copias: las dos de su bloque propio, del que salen medallas, liga (las de la segunda región) y vencidos desde el que se dice.
//                propios: los vencidos del bloque normal, desde qué bit de los sucesos y cuántos caben. primeraLiga: los del level cap que se dan por ganados al pasar la primera; `liga` es la segunda
//                memoria: lo mismo en el juego en marcha, [dónde dice si lo hay, dónde está]
// Datos de PKHeX y pret, y de la propia ROM. Los de Negro/Blanco están comprobados jugando a Negro.
import dp from './dp.js';
import pt from './pt.js';
import hgss from './hgss.js';
import bw from './bw.js';
import b2w2 from './b2w2.js';
import esm from './esm.js';
import rfvh from './rfvh.js';
import bb2 from './bb2.js';
// El orden decide el sitio de cada retrato en img/entrenadores.webp: uno nuevo con entrenadores va al final
export const JUEGOS = { dp, hgss, bw, b2w2, esm, rfvh, pt, bb2 };

/** Lo que depende de la consola. codigo: dónde lleva la ROM el suyo. partida: lo que ocupa. xy: si tiene esos botones. */
const CONSOLAS = {
  ds: { id: 'ds', nombre: 'Nintendo DS', ext: '.nds', codigo: 0x0C, partida: 0x80000, xy: true },
  gba: { id: 'gba', nombre: 'Game Boy Advance', ext: '.gba', codigo: 0xAC, partida: 0x20000, xy: false }
};
export const consolaDe = perfil => { const j = JUEGOS[perfil], c = CONSOLAS[j?.gen === 3 ? 'gba' : 'ds']; return j?.ampliado ? { ...c, partida: j.ampliado.tam } : c; };
export const EXTENSIONES = Object.values(CONSOLAS).map(c => c.ext).join();
/** El código de la ROM, o '' si no es de ninguna consola conocida. La cabecera de GBA lleva siempre 0x96 en el mismo sitio. */
export function codigoRom(b) { const o = (b[0xB2] === 0x96 && b[3] === 0xEA ? CONSOLAS.gba : CONSOLAS.ds).codigo; return String.fromCharCode(...b.subarray(o, o + 4)); }
