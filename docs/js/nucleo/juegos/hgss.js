import { MAPAS_HGSS, SALVAJES_HGSS } from '../datos.js';
import { BOLSILLOS4 } from '../datos-premios.js';

const LIDER = 'Líder', ALTO = 'Alto Mando', EJECUTIVO = 'Ejecutivo del Team Rocket';
export default {
  nombre: 'HeartGold / SoulSilver', gen: 4, codigos: ['IPK', 'IPG'],
  partida: { general: 0xF628, pie: 0x10, alm: 0xF700, almTam: 0x12310, cajas: 0, cajaTam: 0x1000, nCajas: 18, ent: 0x64, equipo: 0x98, mapa: 0x1234, x: 0x123C, y: 0x1240, medallasMax: 16, mochila: [0x644, 486] },
  rutas: MAPAS_HGSS, salvajes: SALVAJES_HGSS, lugares: null, salon: '306:',
  vencidos: [0x10C4 * 8 + 0x550, 738], marcaFalsa: null, rivales: 'hgss',
  // Lista de pret/pokeheartgold, comprobada con la ROM de Sacred Gold: conserva los números salvo el 2 y el 3, que en HeartGold son del rival y ahí son
  // reclutas, y por eso no están. Los de Giovanni, Máximo, Cintia, Lira y Eco, y los que siguen a cada ejecutivo, solo los usa el hack.
  entrenadores: [
    [LIDER, 'Pegaso', 20, 712], [LIDER, 'Antón', 21, 713], [LIDER, 'Blanca', 30, 714], [LIDER, 'Morti', 31, 715],
    [LIDER, 'Fredo', 32, 716], [LIDER, 'Yasmina', 33, 717], [LIDER, 'Aníbal', 34, 718], [LIDER, 'Débora', 35, 719, 734],
    [LIDER, 'Brock', 253, 720], [LIDER, 'Misty', 254, 721], [LIDER, 'Lt. Surge', 255, 722], [LIDER, 'Erika', 256, 723],
    [LIDER, 'Sachiko', 257, 724], [LIDER, 'Sabrina', 258, 725], [LIDER, 'Blaine', 259, 726], [LIDER, 'Azul', 261, 727],
    [ALTO, 'Mento', 245, 702], [ALTO, 'Koga', 247, 703], [ALTO, 'Bruno', 418, 704], [ALTO, 'Karen', 246, 705],
    ['Campeón', 'Lance', 244, 701, 733], ['Entrenador', 'Lance', 675], ['Entrenador', 'Rojo', 260], ['Jefe del Team Rocket', 'Giovanni', 700, 477],
    [EJECUTIVO, 'Atenea', 478, 479, 107, 475], [EJECUTIVO, 'Atlas', 485, 170, 476], [EJECUTIVO, 'Protón', 486, 706, 473], [EJECUTIVO, 'Petrel', 487, 488, 171, 474],
    ['Rival', 'Plata', 1, ...Array.from({ length: 10 }, (_, i) => 263 + i), 285, 286, 287, 288, 289, 489, 490, 491],
    ['Campeón', 'Máximo', 521], ['Campeona', 'Cintia', 526], ['Entrenadora', 'Lira', 11, 532], ['Entrenador', 'Eco', 19, 531]
  ],
  medallas: { primera: 0, segunda: 8, de: [20, 21, 30, 31, 34, 33, 32, 35, 253, 254, 255, 256, 257, 258, 259, 261], comparten: {},
    nombres: ['Céfiro', 'Colmena', 'Planicie', 'Niebla', 'Tormenta', 'Mineral', 'Glaciar', 'Dragón', 'Roca', 'Cascada', 'Trueno', 'Arcoíris', 'Alma', 'Pantano', 'Volcán', 'Tierra'] },
  pasos: [[20], [21], [30], [31], [32, 33, 34], [35], [245], [247], [418], [246], [244], [253, 254, 255, 256, 257, 258, 259], [261]],
  rom: { especies: 'a/0/0/2', movs: 'a/0/1/1', pp: 6, nivel: 'a/0/3/3', textos: 'a/0/2/7', entrenadores: 'a/0/5/5', equipos: 'a/0/5/6' },
  mochila: { bolsillos: BOLSILLOS4, premios: { 0: [0, 165], 3: [215, 101], 1: [328, 40], 4: [368, 64], 2: [432, 24], 6: [456, 30] }, editor: { 7: [165, 50], 5: [316, 12] },
    nombres: { 0: 'Objetos', 1: 'Medicinas', 2: 'Poké Balls', 3: 'MT y MO', 4: 'Bayas', 5: 'Cartas', 6: 'Objetos de combate', 7: 'Objetos clave' }, clave: 7, mt: 3, maxMt: 99, max: 999, mo: [420, 427], sinMo: [], sumas: null },
  ampliado: null
};
