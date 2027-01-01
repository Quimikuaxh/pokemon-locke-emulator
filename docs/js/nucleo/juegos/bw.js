import { MAPAS_BW, SALVAJES_BW } from '../datos-bw.js';
import { BOLSILLOS5 } from '../datos-premios.js';

const LIDER = 'Líder', ALTO = 'Alto Mando', PLASMA = 'del Equipo Plasma', EVENTOS = 0x2037C * 8;
export default {
  nombre: 'Negro / Blanco', gen: 5, codigos: ['IRB', 'IRA'],
  partida: { ranura: 0x24000, sumas: 0x23F00, sumasTam: 0x8C, ent: 0x19400, equipo: 0x18E08, cajasDe: 0x400, medallas: 0x21204, medallasMax: 8, mapa: 0x19504, pasos: 0x1957C, dinero: 0x21200, mochila: [0x18400, 614], liga: EVENTOS + 2400 },
  // La lista de lugares es la de Negro 2/Blanco 2, donde el 36 pasó a ser el PWT. Es el único que cambia de nombre
  rutas: MAPAS_BW, salvajes: SALVAJES_BW, lugares: { 36: 84 }, salon: null,
  vencidos: [EVENTOS + 1420, 616], marcaFalsa: null, rivales: 'gen5', clases: 105,
  // Sacados de la ROM con herramientas/generar-datos-bw.py. Randomizar no cambia los números.
  entrenadores: [
    [LIDER, 'Zeo', 11], [LIDER, 'Millo', 12], [LIDER, 'Maíz', 13], [LIDER, 'Aloe', 21], [LIDER, 'Camus', 22], [LIDER, 'Camila', 23],
    [LIDER, 'Yakón', 24], [LIDER, 'Gerania', 25], [LIDER, 'Junco', 131], [LIDER, 'Iris', 132], [LIDER, 'Lirio', 133],
    [ALTO, 'Anís', 228, 563], [ALTO, 'Lotto', 229, 564], [ALTO, 'Aza', 230, 565], [ALTO, 'Catleya', 231, 566], ['Campeón', 'Mirto', 407],
    ['Rey ' + PLASMA, 'N', 64, 65, 89, 218, 586, 587], ['Sabio ' + PLASMA, 'Ghechis', 232], ['Jefe del Metro', 'Fero', 406], ['Jefe del Metro', 'Caril', 614],
    ['Rival', 'Cheren', 53, 54, 55, 56, 57, 58, 90, 91, 92, 287, 288, 289, 403, 404, 405, 539, 540, 541, 588, 589, 590, 591, 592, 593],
    ['Rival', 'Bel', 59, 60, 61, 491, 492, 493, 494, 495, 496, 498, 499, 500, 507, 508, 509, 594, 595, 596]
  ],
  // La primera y la última dependen del inicial y de la versión: por ellas solas no se sabe a cuál se ganó
  medallas: { primera: 16, segunda: null, de: [null, 21, 22, 23, 24, 25, 131, null], comparten: { 11: 0, 12: 0, 13: 0, 132: 7, 133: 7 }, nombres: ['Trío', 'Base', 'Élitro', 'Voltio', 'Temblor', 'Jet', 'Candelizo', 'Leyenda'] },
  // Acaba con N y Ghechis en vez de con el Campeón, que sale después de la liga. De los tres primeros líderes toca uno, según el inicial, y de Iris y Lirio, otro, según la versión
  pasos: [[11, 12, 13], [21], [22], [23], [24], [25], [131], [132, 133], [228, 229, 230, 231], [64, 65, 89, 218, 586, 587, 232]],
  rom: { especies: 'a/0/1/6', movs: 'a/0/2/1', pp: 5, nivel: 'a/0/1/8', textos: 'a/0/0/2', entrenadores: 'a/0/9/2', equipos: 'a/0/9/3' },
  mochila: { bolsillos: BOLSILLOS5, premios: { 0: [0, 310], 2: [393, 109], 1: [502, 48], 3: [550, 64] }, editor: { 4: [310, 83] },
    nombres: { 0: 'Objetos', 1: 'Medicinas', 2: 'MT y MO', 3: 'Bayas', 4: 'Objetos clave' }, clave: 4, mt: 2, maxMt: 1, max: 999, mo: [420, 425], sinMo: [426, 427], sumas: [[25, 0x18400, 0x9C0], [26, 0x18E00, 0x534], [52, 0x21200, 0xEC]] },
  ampliado: null
};
