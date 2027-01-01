import { BOLSILLOS_ESM, GRUPOS_ESM, MAPAS_ESM, SALVAJES_ESM } from '../datos-esm.js';

const LIDER = 'Líder', ALTO = 'Alto Mando', MARCAS = 0x2270 * 8, cuatro = n => [n, n + 1, n + 2, n + 3];
export default {
  nombre: 'Esmeralda', gen: 3, codigos: ['BPE'],
  partida: { juego: 3, tamJugador: 0xF2C, tamJuego: 0x3D88, clave: 0xAC, pc: [0x1498, 50], ent: 0, equipo: 0x1238, mapa: 0x1004, x: 0x1000, y: 0x1002, dinero: 0x1490, medallas: MARCAS + 0x867, medallasMax: 8, liga: MARCAS + 0x864, mochila: [0x1560, 186], cajas: 0x5004, cajaTam: 2400, nCajas: 14, grupos: GRUPOS_ESM,
    memoria: { punteros: 0x5D8C, separa: [0xFAC, 0x3E08], cuantos: 0x244E9, equipo: 0x244EC, rival: 0x24744, enCombate: 0x26F9, tipo: 0x22FEC, rivales: 0x38BCA, prestado: 0x200, enJuego: null, resumen: null } },
  rutas: MAPAS_ESM, salvajes: SALVAJES_ESM, lugares: null, salon: null,
  vencidos: [MARCAS + 0x500, 855], marcaFalsa: null, rivales: 'gen3',
  // Números de pret/pokeemerald y nombres de la ROM española. Detrás del primer combate con cada líder van sus revanchas
  entrenadores: [
    [LIDER, 'Petra', 265, ...cuatro(770)], [LIDER, 'Marcial', 266, ...cuatro(774)], [LIDER, 'Erico', 267, ...cuatro(778)], [LIDER, 'Candela', 268, ...cuatro(782)],
    [LIDER, 'Norman', 269, ...cuatro(786)], [LIDER, 'Alana', 270, ...cuatro(790)], [LIDER, 'Vito y Leti', 271, ...cuatro(794)], [LIDER, 'Galano', 272, ...cuatro(798)],
    [ALTO, 'Sixto', 261], [ALTO, 'Fátima', 262], [ALTO, 'Nívea', 263], [ALTO, 'Dracón', 264], ['Campeón', 'Plubio', 335], ['Entrenador', 'Máximo', 804],
    ['Rival', 'Bruno', 520, 521, 522, 523, 524, 525, 526, 527, 528, 592, 593, 599, 661, 662, 663], ['Rival', 'Aura', 529, 530, 531, 532, 533, 534, 535, 536, 537, 600, 768, 769, 664, 665, 666], ['Rival', 'Blasco', 656, 519, 657, 658, 659, 660],
    ['Jefe del Equipo Magma', 'Magno', 601, 602, 734], ['Magma', 'Tatiano', 514, 597, 732], ['Jefe del Equipo Aqua', 'Aquiles', 34], ['Aqua', 'Tolo', 30], ['Aqua', 'Silvina', 32, 33]
  ],
  // El 32 y siguientes caben porque `insignias` lleva solo las de un juego: ver index.js
  medallas: { primera: 32, segunda: null, de: [265, 266, 267, 268, 269, 270, 271, 272], comparten: {}, nombres: ['Piedra', 'Puño', 'Dinamo', 'Calor', 'Equilibrio', 'Pluma', 'Mente', 'Lluvia'] },
  pasos: [[265], [266], [267], [268], [269], [270], [271], [272], [261], [262], [263], [264], [335]],
  rom: { especies: null, movs: null, pp: 4, nivel: null, textos: null, entrenadores: null, equipos: null },
  mochila: { bolsillos: BOLSILLOS_ESM, premios: { 0: [0, 30], 2: [60, 16], 3: [76, 64], 4: [140, 46] }, editor: { 7: [30, 30] },
    nombres: { 0: 'Objetos', 2: 'Poké Balls', 3: 'MT y MO', 4: 'Bayas', 7: 'Objetos clave' }, clave: 7, mt: 3, maxMt: 99, max: 99, mo: [420, 427], sinMo: [], sumas: null },
  ampliado: null
};
