# Juegos de GBA (3.ª generación)

**Viable**, y la plataforma más fácil después de DS: el emulador es ligero, las partidas son pequeñas y hay decompilaciones completas. Las españolas de Esmeralda (`BPES`), Rojo Fuego (`BPRS`) y Verde Hoja (`BPGS`) están hechas, con todas las funciones. Lo que no lleve «comprobado» sale de la documentación de pret y PKHeX y hay que verificarlo.

## Comprobado con Esmeralda

En Chromium de escritorio, con EmulatorJS 4.2.3 y su núcleo `mgba` sin cambios (1 MB):

- **Velocidad**: 60 fotogramas por segundo, y unos 300 con turbo sin límite. No hace falta compilar un núcleo propio, al revés que en DS.
- **Partida**: `/data/saves/mGBA/<nombre>.srm`, 131.072 bytes y sin ficha al final. Se deja puesta antes de encender y el juego la continúa. Tras guardar, `saveSaveFiles()` la saca al día. Solo está escrita la copia usada: la otra queda vacía hasta el segundo guardado.
- **Memoria**: los 256 KB de EWRAM (`0x02000000`) van seguidos de los 32 KB de IWRAM (`0x03000000`). Se localizan buscando los tres punteros a la partida, que van juntos en `0x03005D8C`: `gSaveBlock1Ptr`, `gSaveBlock2Ptr` y `gPokemonStoragePtr`. Entre ellos hay siempre la misma distancia (el primero menos el segundo, `0xFAC`; el tercero menos el primero, `0x3E08`) y en toda la memoria del emulador solo cuadra un sitio. No vale buscar la cabecera del juego, como en DS.
- **Los punteros cambian** al continuar una partida: se leen cada vez, no se guardan.
- **Equipo** en `0x020244EC` y rival en `0x02024744`, como en la versión americana. Especie, nivel, PS, ataques y PP coinciden con la pantalla durante el combate. Durante el combate hay otra copia de los dos equipos, tal como estaban al empezar: se leen las direcciones, no se busca por toda la memoria.
- **Posición y mapa** al principio de `SaveBlock1`: x, y, grupo y número de mapa.
- **Escribir**: cambiados dinero, nivel del equipo y objetos con la clave de `SaveBlock2 + 0xAC` y la suma de la sección, el juego carga la partida y lo enseña bien.

Trampa: si a EmulatorJS le falta un fichero en local, lo baja de su CDN sin avisar. Con `options` vacío en `reports/mgba.json` pide la variante `legacy` aunque haya WebGL 2. Van las dos variantes en `docs/emulador/cores` y `defaultWebGL2: true` en el informe, como con DeSmuME.

En WebKit y con el tamaño de un móvil también arranca, continúa y guarda. Falta un móvil de verdad.

En móvil, este núcleo pega la imagen arriba y no hace caso a `video_top_portrait_viewport` ni a `video_viewport_bias_y`: se centra con CSS (`.consola.apaisada`).

Los interiores pequeños, como un Centro Pokémon, salen con el borde negro: lo pinta el juego, no es un fallo de proporción.

## Comprobado con Rojo Fuego y Verde Hoja

Comparten ficha (`rfvh`) y datos: las dos ROM dan los mismos.

- **Memoria**: la EWRAM está donde en la americana, pero la IWRAM va `0xB0` antes: los punteros, en `0x03004F58`, y `gMain.inBattle`, en `0x03003479`. Las direcciones de pret para IWRAM no valen sin comprobarlas en la ROM.
- **Distinguir la partida**: pesa lo mismo que la de Esmeralda. `SaveBlock2 + 0xAC` vale 1 en Rojo Fuego/Verde Hoja; en Esmeralda empieza ahí la clave de cifrado. La suma de cada sección también lo descarta, porque sus tamaños son otros.
- **El resumen de la aventura**: al continuar, el juego repite lo último que se hizo y, mientras dura, vacía la mochila, mueve al jugador y cambia equipo, cajas y marcas en la partida de la memoria. Hay que ignorarla mientras `gQuestLogState` (`resumen` en la ficha) pase de 1, o salen sucesos falsos.
- **El equipo ya está cargado en el menú «Continuar»**, al revés que en Esmeralda. Se sabe que se está jugando porque `gMain.callback1` (`enJuego` en la ficha) deja de ser cero.
- **El primer combate con el rival lo da por vencido aunque gane él**: si ha caído todo el equipo, manda eso y no la marca (`marcaFalsa` en la ficha, para los premios).
- **Fantasma sin el Scope Silph**: es un combate salvaje con otro tipo; no se registra, porque no se puede capturar ni se sabe qué es.
- **Equipo prestado**: el anciano que enseña a capturar y la tele de Poké Dude.
- **Los bolsillos** van en otro orden y cada objeto llega a 999, no a 99.

## Cómo está hecho

La 3.ª generación se convierte en la frontera: al leer pasa a la numeración y la forma que ya usa la web, y al escribir se deshace. Se descartó tratar la 3.ª en cada fichero, porque habría que repetir la excepción en el rastreador, los premios, el editor y el servidor.

| Qué | Dónde |
|---|---|
| Cifrado, Pokémon de 80 y 100 bytes, secciones de la partida, números de especies y objetos, memoria | `gen3.js` |
| Tablas de la ROM y textos | `rom3.js`, `letras3.js` |
| Lo de cada juego | Su ficha y su `datos-*.js` |
| Núcleo, tamaño de la partida, botones | `NUCLEOS` en `emulador.js` y `consolaDe` en `juegos/index.js` |

- **Objetos**: los que solo existen en GBA llevan 1000 o más. Al añadir un tramo de la tabla, `comprobar-juego.mjs` no ve un nombre cambiado si los dos existen: las seis bayas de los concursos (168 a 174) no siguen el orden de 4.ª. Comparar la lista entera con los nombres de la ROM.
- **Habilidad**: el Pokémon guarda solo cuál de las dos tiene; cuál es depende de su ROM. Con una randomizada hay que pasar siempre por `habilidadCon`.
- **Mote**: sin mote lleva el nombre de la especie en mayúsculas. La letra 0 es el espacio, no el final.
- **Medallas**: las de Hoenn empiezan en la 32 (`primera`). Los desplazamientos de JavaScript dan la vuelta en 32: `insignias` lleva solo las del juego.
- **Los rivales del Frente Batalla** usan otra numeración: esos combates no llevan entrenador.
- **El combate en el que Blasco aprende a capturar** se juega con un equipo prestado: no se registra.

## Otro juego de GBA

1. Copiar la ficha más parecida. Cambian las posiciones de la partida, los punteros de memoria, la distancia entre ellos y los números de entrenador (`partida` en la ficha; qué es cada campo, en `juegos/index.js`).
2. Añadir su código a `generar-datos-gba.mjs` y sacar sus datos.
3. Retratos: `sacar-retratos-gba.py`. La tabla buena tiene 93 entradas de 0x800 o 0x1000 bytes; otras parecidas son de Pokémon. Después, `generar-iconos.py`.
4. Comprobar en el juego que las direcciones del combate cuadran: cambian con el idioma.

## Fuentes

- pret: `pokeemerald`, `pokefirered` y `pokeruby`. Dan casi todo: estructuras, entrenadores, mapas, objetos y marcas.
- PKHeX: `SAV3`, `PK3` y `StringConverter3`.

## Hacks

Es el punto delicado. Los hacks modernos suelen partir de una base ampliada (`pokeemerald-expansion`, CFRU) con más especies, ataques, objetos y cajas, y cambian el Pokémon y la partida. Los datos de pret no valen y PKHeX normal no los abre. Antes de aceptar uno, comprobar:

- si PKHeX abre su partida y se ve todo bien. Si es así, se trata como un hack de un juego hecho
- si no, si su código es público. Con él se puede hacer un perfil propio
- sin ninguna de las dos cosas, no compensa
