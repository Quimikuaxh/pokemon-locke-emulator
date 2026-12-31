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

## Randomizado por jugador

Valorado el 31/12/2026, sin probar. Es más barato que en 3DS, porque se randomizan unos pocos ficheros de datos (encuentros, entrenadores, objetos) y no el juego entero:

- **Preferido: por rutas.** El complemento pide al servidor los encuentros y entrenadores de la zona a la que llega el jugador, y no los escribe en el disco. Obliga a jugar con conexión: decidir qué pasa si se corta.
- Si no se puede, el complemento baja todos los datos al arrancar y los carga en memoria.
- Si el randomizado lo hacen los scripts del propio juego, el servidor manda los resultados, no la semilla: con ella se podría calcular todo de antemano.
- Los scripts se pueden leer y cambiar. Repartir el juego con un `mkxp-z` propio lo dificulta; es GPL, así que hay que ofrecer su código.

**En móvil** (valorado el 31/12/2026, sin probar):
- Android: hay que preparar una aplicación propia con `mkxp-z`, que ejecuta los mismos scripts; el complemento y la entrega por rutas servirían igual. Comprobar antes que ese fangame funciona con `mkxp-z` fuera de Windows. Con un lanzador de terceros, como JoiPlay, se jugaría, pero los ficheros quedan a la vista.
- iPhone: solo por el navegador, con la vía experimental del apartado siguiente.
- Los fangames están pensados para teclado: hacen falta botones en pantalla.

## Vía descartada como principal: jugarlo en el navegador

Existe un intérprete para navegador (`mkxp-z` para RetroArch, compilado con Emscripten), experimental. Los fangames usan funciones de Windows que ahí no están, y cada uno pediría sus arreglos. Vale la pena una prueba rápida si el fangame ya funciona con `mkxp-z` fuera de Windows.

## Qué preguntar antes de aceptar uno

1. ¿Qué versión de Essentials usa y si trae los scripts sin cifrar?
2. ¿Deja su autor modificarlo?
3. ¿Aceptan los jugadores instalar un programa en Windows?
4. ¿Qué cuenta como medalla, ruta y level cap en ese juego?
