// Qué muertes quitan vida. Lo usan el rastreador (para no descontarla en pantalla) y el servidor, que es quien decide.

/** Las reglas a partir de los ajustes del locke: desde qué medalla cuentan (0, desde el principio) y si dejan de contar al pasarse la liga. */
export const reglasMuertes = cfg => ({ desde: cfg.muertes_desde ?? 1, hastaLiga: cfg.muertes_hasta_liga !== false });

/** Por qué no cuenta una muerte en este punto de la partida ('inicio' o 'liga'), o null si cuenta. Se mira cómo está la partida al morir:
    la medalla llega después del combate, así que el del líder que cierra la zona inicial tampoco cuenta, y el del Campeón sí. */
export function noCuenta({ medallas, liga }, reglas) {
  if (!reglas) return null;
  return liga && reglas.hastaLiga ? 'liga' : medallas < reglas.desde ? 'inicio' : null;
}
