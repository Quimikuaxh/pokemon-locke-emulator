# Juegos de DS

Hechos del todo: HeartGold/SoulSilver (`hgss`), Negro/Blanco (`bw`) y Negro 2/Blanco 2 (`b2w2`). A medias: Diamante/Perla (`dp`) y Platino (`pt`). Lo que le falta a cada uno lo dice el comprobador.

## Dónde buscar

- **PKHeX** (`kwsch/PKHeX`): posiciones dentro de la partida. `PKHeX.Core/Saves/` (`SAV4DP`, `SAV4Pt`, `SAV4HGSS`, `SAV5BW`, `SAV5B2W2`), `Items/Bags/` para los bolsillos y su tamaño, `PKM/` para el Pokémon y `Resources/text/` para los nombres en español. Es la primera fuente para todo lo de la partida.
- **pret**: `pokeheartgold`, `pokeplatinum` y `pokediamond`. Números de entrenadores, mapas, marcas, estructura del combate y reglas del guardado. En 5.ª generación no hay una equivalente completa: se saca de la ROM y de la memoria.
- **La ROM**: con `archivos` y `narc` de `rom.js`. Los textos se leen con `banco`; los nombres de entrenador van apretados a 9 bits por letra (`leerTexto`, en `comprobar-juego.mjs`). El `&` de las parejas de 4.ª es el 0x120, que no está en `LETRAS4`.
- **La memoria**: lo que no está en ningún sitio se busca comparando dos volcados, antes y después de que cambie justo eso.

## Cómo sacar cada dato

| Dato | Cómo |
|---|---|
| Posiciones de la partida | PKHeX. Las del perfil son respecto al principio del bloque general (4.ª) o de la ranura (5.ª) |
| Mapa → ruta | 4.ª: pret, con `generar-datos.py`. 5.ª: la ROM, con `generar-datos-bw.py` como modelo |
| Mapas con salvajes | Las tablas de encuentros. Solo los de andar: con los demás, el aviso sale en todos los pueblos |
| Vencidos | Marcas de la partida: primer bit y cuántos entrenadores hay. Va en bits, no en bytes |
| Medallas | Un bit por medalla: hacen falta cuáles son (`insignias`), no solo cuántas |
| Rival del combate | pret en 4.ª (`BattleSetup`). En 5.ª, un bloque de memoria con etiqueta. Se busca por su forma, nunca por una dirección fija: cambia con la región y el hack |
| Entrenadores importantes | Lista de pret o nombres de la ROM. Incluir revanchas y las variantes del rival según el inicial |
| Tablas de la ROM | El número de cada archivo cambia entre juegos de la misma generación. Se reconoce por su contenido: el banco de especies tiene a Pikachu en el 25 |
| Bolsillos | `generar-premios.mjs`, que hay que ampliar al juego nuevo |

## Por juego

- **Platino y Diamante/Perla**: mismo Pokémon y misma lógica de guardado que el resto de 4.ª; las dos mitades de la partida se guardan por separado y cada una elige su copia. Los números de entrenador no coinciden con los de HeartGold/SoulSilver.
- **Negro 2/Blanco 2**: mismo Pokémon y misma lógica que Negro/Blanco, con otras posiciones, mapas y líderes. Las dos versiones comparten rutas, entrenadores y equipos. Lo que no se ve a primera vista:
  - Salvajes: en `a/1/2/7`, y el índice de cada mapa (posición 20 de su cabecera) lleva 3 bits altos que son otra cosa: `& 0x1FFF`.
  - El banco de especies tiene 687 nombres, por las formas.
  - Modo Desafío: los líderes y la liga llevan otros números, y sus niveles suben en marcha.
- **Preparar una partida de 5.ª para probar un sitio concreto**: el juego continúa donde dice el bloque 28 (0x19500, 0xA8 bytes): mapa en +0x80 y casilla x, altura y z en +0x84, +0x88 y +0x8C, en 16.16 y con medio punto (casilla 9 = 9,5). El mapa de +0x04 no lo mueve. Hay que rehacer la suma del bloque y la de la tabla. Las personas de un mapa solo se cargan al entrar en él: se pone en +0x80 un mapa vecino y, al dar un paso, el juego pasa al bueno.
