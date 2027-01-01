# Juegos de DS

Hechos del todo: HeartGold/SoulSilver (`hgss`), Platino (`pt`, visto con la ROM inglesa), Negro/Blanco (`bw`) y Negro 2/Blanco 2 (`b2w2`). A medias: Diamante/Perla (`dp`). Lo que le falta a cada uno lo dice el comprobador.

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
| Rival del combate | pret en 4.ª (`BattleSetup`; en Platino, `FieldBattleDTO`). En 5.ª, un bloque de memoria con etiqueta. Se busca por su forma, nunca por una dirección fija: cambia con la región y el hack |
| Entrenadores importantes | Lista de pret o nombres de la ROM. Incluir revanchas y las variantes del rival según el inicial |
| Tablas de la ROM | El número de cada archivo cambia entre juegos de la misma generación. Se reconoce por su contenido: el banco de especies tiene a Pikachu en el 25 |
| Bolsillos | `generar-premios.mjs`, que hay que ampliar al juego nuevo |

## Por juego

- **Platino y Diamante/Perla**: mismo Pokémon que el resto de 4.ª. Los números de entrenador no coinciden con los de HeartGold/SoulSilver. Lo demás:
  - Guardado: los datos generales se escriben siempre y las cajas solo si han cambiado, así que lo normal es tener cada mitad en una copia distinta. Mientras guarda las dos pasan unos segundos en los que no cuadran, y esa partida no vale (`a medio guardar`). Son del mismo guardado si coincide el primer contador del pie. Al escribir en la partida, la suma de las cajas va en la copia de las cajas, no en la de los generales.
  - Los guiones no marcan como vencidos a líderes, rivales, comandantes ni liga: a los líderes se les reconoce por la medalla y a los demás por el combate visto. Al ganar a un líder, el juego marca como vencidos a los entrenadores de su gimnasio aunque no se haya luchado contra ellos.
  - El primer combate con el rival se puede perder y la historia sigue.
  - Las medallas se guardan en un orden que no es en el que se ganan: Fantina es la quinta.
  - Cada equipo del bloque del combate ocupa 0x5B0 en Platino (visto en memoria): 0x590 del equipo y dos cabeceras de memoria de 0x10. En HeartGold/SoulSilver, 0xA1C.
  - Números de Platino en pret: el puesto en `generated/trainers.txt`, contando desde 0. Los mapas, igual en `generated/map_headers.txt`.
  - Preparar una partida de Platino para probar un sitio concreto: cambiar el mapa de 0x1280 no basta, porque las personas guardadas son las del mapa anterior. Se escribe el destino (mapa, -1, x, z, dirección, en enteros de 32 bits) en la cuarta posición guardada (0x1280 + 60), se activa la marca 2406 de las que empiezan en 0xFEC y se rehace la suma de los datos generales: al continuar, el juego entra en ese mapa como nuevo. Las casillas de cada sitio están en `res/field/maps/<mapa>/events.json`.
- **Negro 2/Blanco 2**: mismo Pokémon y misma lógica que Negro/Blanco, con otras posiciones, mapas y líderes. Las dos versiones comparten rutas, entrenadores y equipos. Lo que no se ve a primera vista:
  - Salvajes: en `a/1/2/7`, y el índice de cada mapa (posición 20 de su cabecera) lleva 3 bits altos que son otra cosa: `& 0x1FFF`.
  - El banco de especies tiene 687 nombres, por las formas.
  - Modo Desafío: los líderes y la liga llevan otros números, y sus niveles suben en marcha.
- **Preparar una partida de 5.ª para probar un sitio concreto**: el juego continúa donde dice el bloque 28 (0x19500, 0xA8 bytes): mapa en +0x80 y casilla x, altura y z en +0x84, +0x88 y +0x8C, en 16.16 y con medio punto (casilla 9 = 9,5). El mapa de +0x04 no lo mueve. Hay que rehacer la suma del bloque y la de la tabla. Las personas de un mapa solo se cargan al entrar en él: se pone en +0x80 un mapa vecino y, al dar un paso, el juego pasa al bueno.
