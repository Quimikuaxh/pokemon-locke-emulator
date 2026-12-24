// Entrenadores importantes de HeartGold/SoulSilver por su número en el juego (lista de pret/pokeheartgold).
// Un hack puede cambiar sus equipos, pero normalmente conserva los números.
const LIDER = 'Líder', ALTO = 'Alto Mando', EJECUTIVO = 'Ejecutivo del Team Rocket';
const HGSS = [
  [LIDER, 'Pegaso', 20, 712], [LIDER, 'Antón', 21, 713], [LIDER, 'Blanca', 30, 714], [LIDER, 'Morti', 31, 715],
  [LIDER, 'Fredo', 32, 716], [LIDER, 'Yasmina', 33, 717], [LIDER, 'Aníbal', 34, 718], [LIDER, 'Débora', 35, 719, 734],
  [LIDER, 'Brock', 253, 720], [LIDER, 'Misty', 254, 721], [LIDER, 'Lt. Surge', 255, 722], [LIDER, 'Erika', 256, 723],
  [LIDER, 'Sachiko', 257, 724], [LIDER, 'Sabrina', 258, 725], [LIDER, 'Blaine', 259, 726], [LIDER, 'Azul', 261, 727],
  [ALTO, 'Mento', 245, 702], [ALTO, 'Koga', 247, 703], [ALTO, 'Bruno', 418, 704], [ALTO, 'Karen', 246, 705],
  ['Campeón', 'Lance', 244, 701, 733], ['Entrenador', 'Lance', 675], ['Entrenador', 'Rojo', 260], ['Jefe del Team Rocket', 'Giovanni', 700],
  [EJECUTIVO, 'Atenea', 478, 479], [EJECUTIVO, 'Atlas', 485], [EJECUTIVO, 'Protón', 486, 706], [EJECUTIVO, 'Petrel', 487, 488],
  ['Rival', 'Plata', 1, 2, 3, ...Array.from({ length: 10 }, (_, i) => 263 + i), 285, 286, 287, 288, 289, 489, 490, 491]
];
/** Puesto en la lista por su nombre completo: es también su sitio en img/entrenadores.webp. */
export const PUESTO = new Map(HGSS.map(([cargo, nombre], i) => [`${cargo} ${nombre}`, i]));
// En el orden en que las guarda el juego, que es también el de img/medallas.webp
const MEDALLAS = ['Céfiro', 'Colmena', 'Planicie', 'Niebla', 'Tormenta', 'Mineral', 'Glaciar', 'Dragón', 'Roca', 'Cascada', 'Trueno', 'Arcoíris', 'Alma', 'Pantano', 'Volcán', 'Tierra'];
export const nombreMedalla = n => (MEDALLAS[n] ? 'Medalla ' + MEDALLAS[n] : null);
const POR_NUMERO = new Map(HGSS.flatMap(([cargo, nombre, ...ns]) => ns.map(n => [n, { cargo, nombre }])));
export const importante = n => POR_NUMERO.has(n);
export const cargoEntrenador = n => POR_NUMERO.get(n)?.cargo || null;
export const nombreEntrenador = n => { const e = POR_NUMERO.get(n); return e ? `${e.cargo} ${e.nombre}` : `Entrenador n.º ${n}`; };
