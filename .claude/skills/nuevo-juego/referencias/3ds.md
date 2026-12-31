# Juegos de 3DS (6.ª y 7.ª generación)

**No apto para un torneo por ahora** (valorado el 31/12/2026). EmulatorJS incorpora el núcleo `azahar` en la 4.3.0, que es una versión preliminar. No hay datos de rendimiento en navegador.

## Qué lo frena

- **Varios hilos y WebGL 2 obligatorios.** Los hilos exigen unas cabeceras que GitHub Pages no envía: hace falta un service worker o cambiar de alojamiento.
- **Tamaño**: las ROM ocupan de 1 a 4 GB y tienen que estar descifradas. Se acercan al límite de memoria de una página. En móvil se descarta.
- **Leer la memoria**: la de la consola es de 128 o 256 MB. No se puede recorrer entera cada poco como en DS: hay que saber la dirección de cada dato en cada juego y versión.
- **Versión del emulador**: la 4.3 no comparte núcleos con la 4.2 que usa la web, y el de DeSmuME está compilado a medida. Habría que probar de nuevo todos los juegos.
- **Dos pantallas de distinto tamaño**, una táctil.

## La prueba que decide

Sin tocar la web, una página suelta con la versión preliminar, la ROM descifrada y un ordenador como el de los jugadores. Seguir solo si se cumplen las cuatro:

1. Un combate va a velocidad normal con sonido, sin cortes, durante 30 minutos.
2. Guarda, se cierra y continúa.
3. Se puede leer la memoria de la consola desde la página.
4. No pasa de lo que aguanta el equipo menos potente del grupo.

Si falla, la alternativa es un programa de escritorio a partir de un emulador de código abierto: instaladores, actualizaciones y mucho más trabajo.

## Si pasa la prueba

- Pokémon de 232 bytes en la caja y 260 en el equipo, con el mismo tipo de cifrado que en DS a partir de una constante propia. El variocolor es el doble de frecuente que en DS, así que cambia la cuenta.
- PKHeX: `SAV6XY`, `SAV6AO`, `SAV7SM`, `SAV7USUM`, `PK6` y `PK7`. Las partidas de 7.ª llevan además una firma, que hay que rehacer al escribir.
- No hay decompilaciones: entrenadores, mapas y tablas se sacan de la ROM.
- En 7.ª no hay gimnasios: el level cap y los premios por medalla necesitan otra regla, y la decide Jose.
