import { MAPAS_PT } from '../datos.js';

export default {
  nombre: 'Diamante / Perla', gen: 4, codigos: ['ADA', 'APA'],
  partida: { general: 0xC100, pie: 0x14, alm: 0xC100, almTam: 0x121E0, cajas: 4, cajaTam: 0xFF0, nCajas: 18, ent: 0x64, equipo: 0x98, mapa: 0x1238, x: 0x1240, y: 0x1244, medallasMax: 8, mochila: [0x624, 476] },
  rutas: MAPAS_PT, salvajes: null, lugares: null, salon: null,
  vencidos: null, marcaFalsa: null, rivales: null, entrenadores: null, medallas: null, pasos: null,
  rom: null, mochila: null,
  ampliado: null
};
