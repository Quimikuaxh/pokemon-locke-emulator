// Todo lo que cambia de un juego a otro, en una ficha por juego. Los demás módulos leen de aquí.
// Lo que un juego no tiene va a null, nunca se omite: así la web no enseña esa función, y una prueba (pruebas/juegos.test.js) avisa de lo que falte.
//   codigos      primeras letras del código de la ROM
//   partida      posiciones dentro de la partida. En 4.ª generación, desde el principio del bloque general; en 5.ª, desde el de la copia.
//                mochila: todos los bolsillos seguidos, en huecos de 4 bytes (objeto y cantidad): dónde empieza y cuántos hay.
//                liga: marca de haber entrado en el Salón de la Fama (en Negro/Blanco, haber ganado a Ghechis). En 4.ª generación va con los datos del entrenador
//   rutas        lugar de cada mapa. salvajes: mapas donde salen Pokémon andando. lugares: los que se llaman como otro
//   vencidos     un bit por entrenador al que se ha ganado, por su número: en qué bit empieza y cuántos hay
//   rivales      cómo se sabe contra quién se lucha (escaner.js). clases: cuántas clases de entrenador hay, en 5.ª generación
//   entrenadores los importantes: [cargo, nombre, ...números]
//   medallas     en el orden en que las guarda el juego. primera: qué número lleva la suya en la web, donde van seguidas las de todos los juegos. de: su líder. comparten: líder → medalla, si no es el de la lista
//   pasos        los del level cap, en orden y por su número. Van juntos los que se pueden hacer en distinto orden
//   rom          dónde está cada tabla y, dentro de cada ataque, sus PP
//   mochila      huecos de cada bolsillo, [primero, cuántos]: los que se dan como premio y los que además se editan. sumas: bloques que se escriben, en 5.ª generación
// Datos de PKHeX y pret, y de la propia ROM. Los de Negro/Blanco están comprobados jugando a Negro.
import dp from './dp.js';
import pt from './pt.js';
import hgss from './hgss.js';
import bw from './bw.js';
import b2w2 from './b2w2.js';
export const JUEGOS = { dp, pt, hgss, bw, b2w2 };
