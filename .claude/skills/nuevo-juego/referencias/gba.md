# Juegos de GBA (3.ª generación)

**Viable**, y la plataforma más fácil después de DS: el emulador es ligero, las partidas son pequeñas y hay decompilaciones completas. Es una generación nueva: el lector de partidas, el de memoria y el de la ROM se escriben desde cero. El rastreador, el servidor, los premios, las cartas y el panel se aprovechan.

No está probado nada en este proyecto. Lo que sigue sale de la documentación de pret y PKHeX y hay que verificarlo al empezar.

## Primero, la prueba que decide

Una tarde, antes de comprometerse: arrancar la ROM con el núcleo `mgba` de EmulatorJS, guardar, cerrar y continuar; encontrar en su memoria los 256 KB de RAM de la consola; y leer el equipo.

## Qué cambia respecto a DS

- **Emulador**: `emulador.js` da por hecho DeSmuME: ruta y ficha de la partida, `buscarRam`, turbo y pantalla táctil. Separar lo común de lo de cada núcleo. La pantalla es una sola y horizontal: revisar la página de juego, los mandos táctiles y el overlay.
- **Tamaños**: la partida ocupa 128 KB. El código compara con `0x80000` en `jugar.js`, `editor-partida.js`, `partida.js` y el comprobador: pasa a ser un dato del perfil. También la extensión `.nds`.
- **Partida**: dos copias de 14 secciones de 4 KB, que rotan de sitio en cada guardado. Cada una lleva su número, su suma y el contador. Las cajas ocupan varias secciones seguidas.
- **Pokémon**: 80 bytes en la caja y 100 en el equipo, con cuatro bloques ordenados según el número de personalidad y cifrados con él y el identificador del entrenador.
- **Especies**: el juego usa una numeración interna distinta de la nacional a partir de la 252. Convertir al leer y al escribir.
- **Memoria**: en Rojo Fuego/Verde Hoja y Esmeralda la partida cambia de dirección durante el juego y se llega a ella por un puntero. El dinero y las cantidades de objetos van cifrados con una clave de la propia partida.
- **Habilidad**: un bit que elige entre las dos de la especie. No hay habilidad oculta.
- **Textos**: alfabeto propio, distinto del de 4.ª.

## Fuentes

- pret: `pokeemerald`, `pokefirered` y `pokeruby`. Dan casi todo: estructuras, entrenadores, mapas, objetos y marcas.
- PKHeX: `SAV3`, `PK3` y `StringConverter3`.

## Hacks

Es el punto delicado. Los hacks modernos suelen partir de una base ampliada (`pokeemerald-expansion`, CFRU) con más especies, ataques, objetos y cajas, y cambian el Pokémon y la partida. Los datos de pret no valen y PKHeX normal no los abre. Antes de aceptar uno, comprobar:

- si PKHeX abre su partida y se ve todo bien. Si es así, se trata como un hack de un juego hecho
- si no, si su código es público. Con él se puede hacer un perfil propio
- sin ninguna de las dos cosas, no compensa
