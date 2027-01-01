import { MAPAS_B2W2, SALVAJES_B2W2 } from '../datos-bw.js';
import { BOLSILLOS5B } from '../datos-premios.js';

const LIDER = 'Líder', ALTO = 'Alto Mando', PLASMA = 'del Equipo Plasma', EVENTOS = 0x2025E * 8;
export default {
  nombre: 'Negro 2 / Blanco 2', gen: 5, codigos: ['IRE', 'IRD'],
  partida: { ranura: 0x26000, sumas: 0x25F00, sumasTam: 0x94, ent: 0x19400, equipo: 0x18E08, cajasDe: 0x400, medallas: 0x21104, medallasMax: 8, mapa: 0x19504, pasos: 0x1957C, dinero: 0x21100, mochila: [0x18400, 614], liga: EVENTOS + 2400 },
  rutas: MAPAS_B2W2, salvajes: SALVAJES_B2W2, lugares: null, salon: null,
  // 1520: la función que en Negro suma 1420, y comprobado ganando a una entrenadora de la Ruta 20
  vencidos: [EVENTOS + 1520, 814], marcaFalsa: null, rivales: 'gen5', clases: 236,
  // Sacados de la ROM con herramientas/generar-datos-bw.py. Los dos juegos llevan los mismos. Los números del 764 al 780 son del modo Desafío.
  // El rival lleva el nombre que le pone el jugador: aquí, el oficial
  entrenadores: [
    [LIDER, 'Cheren', 156, 764], [LIDER, 'Hiedra', 157, 765], [LIDER, 'Camus', 154, 766], [LIDER, 'Camila', 153, 767], [LIDER, 'Yakón', 158, 768], [LIDER, 'Gerania', 155, 769], [LIDER, 'Lirio', 159, 770], [LIDER, 'Ciprián', 160, 771],
    [ALTO, 'Anís', 38, 143, 772, 777], [ALTO, 'Lotto', 39, 144, 774, 779], [ALTO, 'Aza', 40, 145, 773, 778], [ALTO, 'Catleya', 41, 146, 775, 780], ['Campeona', 'Iris', 341, 536, 776, 781],
    ['Rival', 'Matís', 161, 162, 163, 166, 167, 168, 368, 369, 370, 378, 379, 380, 588, 589, 590, 684, 685, 686, 693, 694, 695, 696, 697, 698, 701, 702, 703, 794, 795, 796],
    ['Sabio ' + PLASMA, 'Ghechis', 345], ['Sabio ' + PLASMA, 'Menek', 347, 497, 584, 704], ['Trío', 'Sombrío', 348, 498, 499, 583, 687, 688, 689], ['Científico', 'Acromo', 344, 358, 813],
    ['Entrenador', 'N', 5, 6, 782, 783, 784, 785], ['Entrenador', 'Cheren', 371, 632, 709, 710, 711], ['Entrenadora', 'Bel', 4, 706, 707, 708], ['Entrenador', 'Mirto', 582], ['Jefe del Metro', 'Fero', 732], ['Jefe del Metro', 'Caril', 733]
  ],
  medallas: { primera: 24, segunda: null, de: [156, 157, 154, 153, 158, 155, 159, 160], comparten: { 764: 0, 765: 1, 766: 2, 767: 3, 768: 4, 769: 5, 770: 6, 771: 7 }, nombres: ['Base', 'Ponzoña', 'Élitro', 'Voltio', 'Temblor', 'Jet', 'Leyenda', 'Ola'] },
  // Tras la 8.ª medalla cuentan Acromo y Ghechis, y su nivel se queda hasta pasar la liga; contra cada miembro del Alto Mando manda el suyo (Jose, 31/12/2026).
  // Solo el modo normal: en el Desafío el juego sube los niveles en marcha y no salen en la ROM
  pasos: [[156], [157], [154], [153], [158], [155], [159], [160], [344, 345], [38, 39, 40, 41], [341]],
  rom: { especies: 'a/0/1/6', movs: 'a/0/2/1', pp: 5, nivel: 'a/0/1/8', textos: 'a/0/0/2', entrenadores: 'a/0/9/1', equipos: 'a/0/9/2' },
  mochila: { bolsillos: BOLSILLOS5B, premios: { 0: [0, 310], 2: [393, 109], 1: [502, 48], 3: [550, 64] }, editor: { 4: [310, 83] },
    nombres: { 0: 'Objetos', 1: 'Medicinas', 2: 'MT y MO', 3: 'Bayas', 4: 'Objetos clave' }, clave: 4, mt: 2, maxMt: 1, max: 999, mo: [420, 425], sinMo: [426, 427], sumas: [[25, 0x18400, 0x9EC], [26, 0x18E00, 0x534], [52, 0x21100, 0xF0]] },
  ampliado: null
};
