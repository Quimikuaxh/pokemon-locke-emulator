import { BOLSILLOS_BOUNDLESS, MAPAS_BOUNDLESS, SALVAJES_BOUNDLESS } from '../datos-boundless.js';
import b2w2 from './b2w2.js';

// Hack español de Negro 2 (v1.1.0). Conserva los números de Negro 2 y añade los suyos detrás: aquí solo va lo que cambia
const LIDER = 'Líder', ALTO = 'Alto Mando', TESELIA = [[156], [157], [154], [153], [158], [155], [159], [160], [344, 345], [38, 39, 40, 41], [341]];
export default {
  nombre: 'Boundless Black 2', gen: 5, codigos: ['IMW'],
  partida: { ...b2w2.partida, ranura: 0xC5000, sumas: 0x36200, sumasTam: 0xB4, medallasMax: 16 },
  rutas: MAPAS_BOUNDLESS, salvajes: SALVAJES_BOUNDLESS, lugares: null, salon: null,
  vencidos: [b2w2.vencidos[0], 1272], marcaFalsa: null, rivales: 'gen5', clases: 445,
  // Del 814 en adelante son suyos. Plata y Matís llevan el nombre que les pone el jugador: aquí, el oficial
  entrenadores: [
    ...b2w2.entrenadores.map(e => (e[1] === 'Matís' ? [...e, 824, 825, 826] : e[1] === 'Acromo' ? [...e, 852] : e)),
    [LIDER, 'Pegaso', 1086], [LIDER, 'Antón', 1108], [LIDER, 'Blanca', 1141], [LIDER, 'Morti', 1070], [LIDER, 'Aníbal', 1059], [LIDER, 'Yasmina', 1061], [LIDER, 'Fredo', 1153], [LIDER, 'Débora', 1213],
    [ALTO, 'Mento', 1237], [ALTO, 'Koga', 1238], [ALTO, 'Bruno', 1239], [ALTO, 'Karen', 1242], ['Campeón', 'Lance', 1243],
    ['Rival', 'Plata', 1083, 1244, 1260], ['Entrenadora', 'Lira', 1113, 1251], ['Entrenador', 'Rojo', 834], ['Campeona', 'Cintia', 456, 1261], ['Jefe del Equipo Galaxia', 'Helio', 854], ['Ejecutivo del Team Rocket', 'Protón', 1207],
    [LIDER, 'Lt. Surge', 822], [LIDER, 'Misty', 856], [LIDER, 'Erico', 833], [LIDER, 'Valeria', 823], [LIDER, 'Lem', 868], [LIDER, 'Corelia', 869],
    ['Jefe del Team Skull', 'Guzmán', 844], ['Presidenta', 'Samina', 848, 849], [LIDER, 'Junco', 855], ['Entrenador', 'Eusine', 1060], ['Científico del Team Flare', 'Xero', 1179], ['Entrenador', 'Kalm', 1180], ['Jefe del Team Flare', 'Lysson', 1235, 1236],
    ['Entrenadora', 'Liza', 1254], ['Entrenador', 'Lucho', 1255], ['Entrenador', 'A. Z.', 1262]
  ],
  // Las de Teselia, las mismas que en Negro 2, y detrás las de Johto, que en la web son las de HeartGold
  medallas: { primera: 24, segunda: 0, de: [...b2w2.medallas.de, 1086, 1108, 1141, 1070, 1059, 1061, 1153, 1213], comparten: b2w2.medallas.comparten,
    nombres: [...b2w2.medallas.nombres, 'Céfiro', 'Colmena', 'Planicie', 'Niebla', 'Tormenta', 'Mineral', 'Glaciar', 'Dragón'] },
  // Después de Iris sigue por Johto, por orden de nivel, hasta Lance; con él se acaba (Jose, 1/1/2027)
  pasos: [...TESELIA, [1059], [1061], [1070, 1086], [1108], [1141], [1153, 1213], [1237, 1238, 1239, 1242], [1243]],
  rom: b2w2.rom,
  // Los bolsillos son los de Negro 2, pero las MT nuevas van aparte (boundless.js). La 1178 del juego es la MO07
  mochila: { ...b2w2.mochila, bolsillos: BOLSILLOS_BOUNDLESS, mo: [420, 425, 1578] },
  ampliado: {
    tam: 0x100000, especies: [710, 1085], ataques: 919, objetos: { ultimo: 1178, desde: 1000, suma: 400 },
    cajas: [0x25F00, 16, 73], copias: [0x80000, 0xA0000], mt: 1024,
    memoria: { marcas: [0x208910, 0x20C11C], variables: [0x208914, 0x20BEDC], mt: [0x20890C, 0x2088CC] },
    medallas: 2914, liga: 299, vencidos: [1000, 0x200], propios: [1520, 880], primeraLiga: [344, 345, 38, 39, 40, 41, 341]
  }
};
