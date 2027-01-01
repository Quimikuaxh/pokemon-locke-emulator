import { BOLSILLOS_RFVH, GRUPOS_RFVH, MAPAS_RFVH, SALVAJES_RFVH } from '../datos-rfvh.js';

const LIDER = 'Líder', ALTO = 'Alto Mando', MARCAS = 0x1EE0 * 8, tres = (...l) => l.flatMap(n => [n, n + 1, n + 2]);
export default {
  nombre: 'Rojo Fuego / Verde Hoja', gen: 3, codigos: ['BPR', 'BPG'],
  partida: { juego: 4, tamJugador: 0xF24, tamJuego: 0x3D68, clave: 0xF20, pc: [0x1298, 30], ent: 0, equipo: 0x1038, mapa: 0x1004, x: 0x1000, y: 0x1002, dinero: 0x1290, medallas: MARCAS + 0x820, medallasMax: 8, liga: MARCAS + 0x82C, mochila: [0x1310, 186], cajas: 0x5004, cajaTam: 2400, nCajas: 14, grupos: GRUPOS_RFVH,
    memoria: { punteros: 0x4F58, separa: [0xFA4, 0x3DE8], cuantos: 0x24029, equipo: 0x24284, rival: 0x2402C, enCombate: 0x3479, tipo: 0x22B4C, rivales: 0x386AE, prestado: 0x10200, enJuego: 0x3040, resumen: 0x3ADFA } },
  rutas: MAPAS_RFVH, salvajes: SALVAJES_RFVH, lugares: null, salon: null,
  vencidos: [MARCAS + 0x500, 743], marcaFalsa: [326, 327, 328], rivales: 'gen3',
  // Números de pret/pokefirered. El rival tiene tres de cada combate, según con qué Pokémon empezara, y los dos últimos del Alto Mando y del Campeón son la segunda liga
  entrenadores: [
    [LIDER, 'Brock', 414], [LIDER, 'Misty', 415], [LIDER, 'Lt. Surge', 416], [LIDER, 'Erika', 417], [LIDER, 'Koga', 418], [LIDER, 'Sabrina', 420], [LIDER, 'Blaine', 419], [LIDER, 'Giovanni', 350],
    [ALTO, 'Lorelei', 410, 735], [ALTO, 'Bruno', 411, 736], [ALTO, 'Agatha', 412, 737], [ALTO, 'Lance', 413, 738], ['Campeón', 'Azul', ...tres(438, 739)],
    ['Rival', 'Azul', ...tres(326, 329, 332, 426, 429, 432, 435)], ['Jefe del Team Rocket', 'Giovanni', 348, 349]
  ],
  // Las de Kanto, que en la web son las mismas que en HeartGold/SoulSilver
  medallas: { primera: 8, segunda: null, de: [414, 415, 416, 417, 418, 420, 419, 350], comparten: {}, nombres: ['Roca', 'Cascada', 'Trueno', 'Arcoíris', 'Alma', 'Pantano', 'Volcán', 'Tierra'] },
  pasos: [[414], [415], [416], [417], [418], [420], [419], [350], [410], [411], [412], [413], [438, 439, 440]],
  rom: { especies: null, movs: null, pp: 4, nivel: null, textos: null, entrenadores: null, equipos: null },
  mochila: { bolsillos: BOLSILLOS_RFVH, premios: { 0: [0, 42], 2: [72, 13], 3: [85, 58], 4: [143, 43] }, editor: { 7: [42, 30] },
    nombres: { 0: 'Objetos', 2: 'Poké Balls', 3: 'MT y MO', 4: 'Bayas', 7: 'Objetos clave' }, clave: 7, mt: 3, maxMt: 999, max: 999, mo: [420, 427], sinMo: [], sumas: null },
  ampliado: null
};
