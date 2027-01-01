import { MAPAS_PT, SALVAJES_PT } from '../datos.js';

const LIDER = 'Líder', ALTO = 'Alto Mando', COMANDANTE = 'Comandante del Equipo Galaxia', tres = (...l) => l.flatMap(n => [n, n + 1, n + 2]);
export default {
  nombre: 'Platino', gen: 4, codigos: ['CPU'],
  partida: { general: 0xCF2C, pie: 0x14, alm: 0xCF2C, almTam: 0x121E4, cajas: 4, cajaTam: 0xFF0, nCajas: 18, ent: 0x68, equipo: 0xA0, mapa: 0x1280, x: 0x1288, y: 0x128C, medallasMax: 8, mochila: [0x630, 476] },
  rutas: MAPAS_PT, salvajes: SALVAJES_PT, lugares: null, salon: '187:',
  vencidos: [0xFEC * 8 + 0x550, 928], marcaFalsa: null, rivales: 'pt',
  // Números de pret/pokeplatinum. El rival tiene tres de cada combate, según con qué Pokémon empezara. No están los combates en los que va de compañero
  entrenadores: [
    [LIDER, 'Roco', 246, 858], [LIDER, 'Gardenia', 315, 857], [LIDER, 'Fantina', 318, 860], [LIDER, 'Brega', 317, 854], [LIDER, 'Mananti', 316, 859], [LIDER, 'Acerón', 250, 856], [LIDER, 'Inverna', 319, 853], [LIDER, 'Lectro', 320, 855, 921],
    [ALTO, 'Alecrán', 261, 866], [ALTO, 'Gaia', 262, 867], [ALTO, 'Fausto', 263, 868, 922], [ALTO, 'Delos', 264, 869], ['Campeona', 'Cintia', 267, 870],
    ['Rival', 'Israel', ...tres(850, 247, 470, 473, 476, 479, 837, 871)],
    ['Jefe del Equipo Galaxia', 'Helio', 913, 403, 404], [COMANDANTE, 'Venus', 295, 405, 528, 926], [COMANDANTE, 'Ceres', 406, 407, 927], [COMANDANTE, 'Saturno', 408, 409]
  ],
  // En el orden en que las guarda el juego, que no es en el que se ganan
  medallas: { primera: 40, segunda: null, de: [246, 315, 317, 316, 318, 250, 319, 320], comparten: {}, nombres: ['Lignito', 'Bosque', 'Adoquín', 'Ciénaga', 'Reliquia', 'Mina', 'Carámbano', 'Faro'] },
  pasos: [[246], [315], [318], [317], [316], [250], [319], [320], [261], [262], [263], [264], [267]],
  rom: { especies: 'poketool/personal/pl_personal.narc', movs: 'poketool/waza/pl_waza_tbl.narc', pp: 6, nivel: 'poketool/personal/wotbl.narc', textos: 'msgdata/pl_msg.narc', entrenadores: 'poketool/trainer/trdata.narc', equipos: 'poketool/trainer/trpoke.narc' },
  // Los objetos van en los mismos bolsillos que en HeartGold/SoulSilver, menos el 428, que aquí es clave, y solo hay hasta el 467
  mochila: { bolsillos: { 0: [[68, 112], [135, 136], [213, 327]], 1: [[17, 54]], 2: [[1, 16]], 3: [[328, 427]], 4: [[149, 212]], 5: [[137, 148]], 6: [[55, 67]], 7: [[428, 467]] },
    premios: { 0: [0, 165], 3: [215, 100], 1: [327, 40], 4: [367, 64], 2: [431, 15], 6: [446, 30] }, editor: { 7: [165, 50], 5: [315, 12] },
    nombres: { 0: 'Objetos', 1: 'Medicinas', 2: 'Poké Balls', 3: 'MT y MO', 4: 'Bayas', 5: 'Cartas', 6: 'Objetos de combate', 7: 'Objetos clave' }, clave: 7, mt: 3, maxMt: 99, max: 999, mo: [420, 427], sinMo: [], sumas: null },
  ampliado: null
};
