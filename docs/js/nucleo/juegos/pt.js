import { MAPAS_PT } from '../datos.js';

export default {
  nombre: 'Platino', gen: 4, codigos: ['CPU'],
  partida: { general: 0xCF2C, pie: 0x14, alm: 0xCF2C, almTam: 0x121E4, cajas: 4, cajaTam: 0xFF0, nCajas: 18, ent: 0x68, equipo: 0xA0, mapa: 0x1280, x: 0x1288, y: 0x128C, medallasMax: 8, mochila: [0x630, 476] },
  rutas: MAPAS_PT, salvajes: null, lugares: null, salon: null,
  vencidos: null, marcaFalsa: null, rivales: null, entrenadores: null, medallas: null, pasos: null,
  rom: null, mochila: null
};
