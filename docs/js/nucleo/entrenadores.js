// Entrenadores importantes de HeartGold/SoulSilver por su número en el juego (lista de pret/pokeheartgold).
// Comprobada con la ROM de Sacred Gold: conserva los números salvo el 2 y el 3, que en HeartGold son del rival y ahí son reclutas, y por eso no están.
// Los números de Giovanni, Máximo, Cintia, Lira y Eco, y los que siguen a cada ejecutivo, solo los usa el hack.
const LIDER = 'Líder', ALTO = 'Alto Mando', EJECUTIVO = 'Ejecutivo del Team Rocket';
const HGSS = [
  [LIDER, 'Pegaso', 20, 712], [LIDER, 'Antón', 21, 713], [LIDER, 'Blanca', 30, 714], [LIDER, 'Morti', 31, 715],
  [LIDER, 'Fredo', 32, 716], [LIDER, 'Yasmina', 33, 717], [LIDER, 'Aníbal', 34, 718], [LIDER, 'Débora', 35, 719, 734],
  [LIDER, 'Brock', 253, 720], [LIDER, 'Misty', 254, 721], [LIDER, 'Lt. Surge', 255, 722], [LIDER, 'Erika', 256, 723],
  [LIDER, 'Sachiko', 257, 724], [LIDER, 'Sabrina', 258, 725], [LIDER, 'Blaine', 259, 726], [LIDER, 'Azul', 261, 727],
  [ALTO, 'Mento', 245, 702], [ALTO, 'Koga', 247, 703], [ALTO, 'Bruno', 418, 704], [ALTO, 'Karen', 246, 705],
  ['Campeón', 'Lance', 244, 701, 733], ['Entrenador', 'Lance', 675], ['Entrenador', 'Rojo', 260], ['Jefe del Team Rocket', 'Giovanni', 700, 477],
  [EJECUTIVO, 'Atenea', 478, 479, 107, 475], [EJECUTIVO, 'Atlas', 485, 170, 476], [EJECUTIVO, 'Protón', 486, 706, 473], [EJECUTIVO, 'Petrel', 487, 488, 171, 474],
  ['Rival', 'Plata', 1, ...Array.from({ length: 10 }, (_, i) => 263 + i), 285, 286, 287, 288, 289, 489, 490, 491],
  ['Campeón', 'Máximo', 521], ['Campeona', 'Cintia', 526], ['Entrenadora', 'Lira', 11, 532], ['Entrenador', 'Eco', 19, 531]
];
// Los de Negro/Blanco, sacados de la ROM con herramientas/generar-datos-bw.py. Randomizar no cambia los números.
const PLASMA = 'del Equipo Plasma';
const BW = [
  [LIDER, 'Zeo', 11], [LIDER, 'Millo', 12], [LIDER, 'Maíz', 13], [LIDER, 'Aloe', 21], [LIDER, 'Camus', 22], [LIDER, 'Camila', 23],
  [LIDER, 'Yakón', 24], [LIDER, 'Gerania', 25], [LIDER, 'Junco', 131], [LIDER, 'Iris', 132], [LIDER, 'Lirio', 133],
  [ALTO, 'Anís', 228, 563], [ALTO, 'Lotto', 229, 564], [ALTO, 'Aza', 230, 565], [ALTO, 'Catleya', 231, 566], ['Campeón', 'Mirto', 407],
  ['Rey ' + PLASMA, 'N', 64, 65, 89, 218, 586, 587], ['Sabio ' + PLASMA, 'Ghechis', 232], ['Jefe del Metro', 'Fero', 406], ['Jefe del Metro', 'Caril', 614],
  ['Rival', 'Cheren', 53, 54, 55, 56, 57, 58, 90, 91, 92, 287, 288, 289, 403, 404, 405, 539, 540, 541, 588, 589, 590, 591, 592, 593],
  ['Rival', 'Bel', 59, 60, 61, 491, 492, 493, 494, 495, 496, 498, 499, 500, 507, 508, 509, 594, 595, 596]
];
/** Puesto en la lista por su nombre completo: es también su sitio en img/entrenadores.webp. */
export const PUESTO = new Map([...HGSS, ...BW].map(([cargo, nombre], i) => [`${cargo} ${nombre}`, i]));
// En el orden en que las guarda cada juego: Johto, Kanto y Teselia. Es también su sitio en img/medallas.webp
const MEDALLAS = ['Céfiro', 'Colmena', 'Planicie', 'Niebla', 'Tormenta', 'Mineral', 'Glaciar', 'Dragón', 'Roca', 'Cascada', 'Trueno', 'Arcoíris', 'Alma', 'Pantano', 'Volcán', 'Tierra',
  'Trío', 'Base', 'Élitro', 'Voltio', 'Temblor', 'Jet', 'Candelizo', 'Leyenda'];
export const nombreMedalla = n => (MEDALLAS[n] ? 'Medalla ' + MEDALLAS[n] : null);
const porNumero = lista => new Map(lista.flatMap(([cargo, nombre, ...ns]) => ns.map(n => [n, { cargo, nombre }])));
const POR_NUMERO = { 4: porNumero(HGSS), 5: porNumero(BW) }, buscar = (n, gen) => POR_NUMERO[gen === 5 ? 5 : 4].get(n);
export const importante = (n, gen) => !!buscar(n, gen);
export const cargoEntrenador = (n, gen) => buscar(n, gen)?.cargo || null;
export const nombreEntrenador = (n, gen) => { const e = buscar(n, gen); return e ? `${e.cargo} ${e.nombre}` : `Entrenador n.º ${n}`; };

/** Los que pueden dar premio en cada juego, por su nombre completo. Vacío donde la partida no dice a quién se ha ganado. */
export const premiables = perfil => ({ hgss: HGSS, bw: BW }[perfil] || []).map(([cargo, nombre]) => ({ cargo, nombre: `${cargo} ${nombre}` }));
// De quién es cada medalla, en el orden de cada juego. En Negro/Blanco, la primera y la última dependen del inicial y de la versión
const DE_MEDALLA = { hgss: [20, 21, 30, 31, 34, 33, 32, 35, 253, 254, 255, 256, 257, 258, 259, 261], bw: [null, 21, 22, 23, 24, 25, 131, null] };
// Los que comparten medalla en Negro/Blanco: por ella sola no se sabe a cuál se ganó
const COMPARTEN = { bw: { 11: 0, 12: 0, 13: 0, 132: 7, 133: 7 } };
/** Qué bit de `insignias` pone el entrenador al ganarle, o null si no da medalla. */
export function medallaDe(n, perfil) {
  const i = COMPARTEN[perfil]?.[n] ?? (DE_MEDALLA[perfil] || []).indexOf(n);
  return i < 0 ? null : i + (perfil === 'bw' ? 16 : 0);
}
/** Números de los importantes a los que se ha ganado según una partida analizada: por su marca de vencido o, si es líder, por su medalla. */
export function ganadosEn(a) {
  const gen = a.gen, r = new Set(), v = a.vencidos || [], bits = gen === 5 ? (a.insignias || 0) >>> 16 : a.insignias || 0;
  for (const n of POR_NUMERO[gen === 5 ? 5 : 4].keys()) if (v[n >> 3] >> (n & 7) & 1) r.add(n);
  (DE_MEDALLA[a.perfil] || []).forEach((n, i) => { if (n && bits >> i & 1) r.add(n); });
  return [...r];
}
