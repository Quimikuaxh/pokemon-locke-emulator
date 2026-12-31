# Fangames de RPG Maker XP (Pokémon Essentials)

**Viable como proyecto aparte, y según el fangame** (valorado el 31/12/2026). No son ROM: son un programa de Windows con scripts en Ruby. No sirve nada de la lectura de memoria ni de partidas; sí el servidor, el panel, los premios y las cartas.

## Vía recomendada: un complemento dentro del juego

Un script añadido al fangame avisa al servidor de cada suceso (captura, muerte, combate, medalla y guardado). Es más sencillo que leer memoria, porque el propio juego dice qué pasa.

Condiciones:
- **Acceso a los scripts.** Si el juego los trae cifrados, hace falta la versión sin cifrar y el permiso de su autor.
- **Versión de Essentials.** Desde la 19 hay carpeta de complementos y avisos de sucesos. En las anteriores se modifican los scripts a mano, y cada fangame lleva los suyos.
- **Se juega en Windows**, no en la web, y cada jugador instala la versión preparada.

Trabajo: el complemento, la entrada del jugador desde el juego, una vía en el servidor que acepte sucesos sin partida de DS, y los datos de cada fangame (especies, objetos, entrenadores y mapas), que se exportan de sus ficheros `PBS`.

**Partidas**: son objetos de Ruby serializados. No abrirlas nunca con `Marshal.load` en el servidor, porque pueden ejecutar código: leer solo datos simples con un lector propio, o que el complemento mande un resumen en JSON.

## Vía descartada como principal: jugarlo en el navegador

Existe un intérprete para navegador (`mkxp-z` para RetroArch, compilado con Emscripten), experimental. Los fangames usan funciones de Windows que ahí no están, y cada uno pediría sus arreglos. Vale la pena una prueba rápida si el fangame ya funciona con `mkxp-z` fuera de Windows.

## Qué preguntar antes de aceptar uno

1. ¿Qué versión de Essentials usa y si trae los scripts sin cifrar?
2. ¿Deja su autor modificarlo?
3. ¿Aceptan los jugadores instalar un programa en Windows?
4. ¿Qué cuenta como medalla, ruta y level cap en ese juego?
