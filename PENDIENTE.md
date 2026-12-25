# XDESEROS Locke · Ideas y pendientes

Lo que falta por hacer. El orden dentro de «Ideas» no indica prioridad: se hacen cuando toque. Al terminar algo, se quita de aquí y, si cambia el uso, se documenta en el `README.md`.

El repositorio es público: aquí no se detallan fallos de seguridad ni formas de hacer trampas.

## Antes del torneo

1. Desplegar en la cuenta de Supabase del locke, con un cliente de Google propio, no el de `daily-pwt` (`README.md`).
2. Probar la entrada con cuentas de Google reales, que hasta ahora solo está probada con un Google simulado:
   - un jugador y un administrador dados de alta entran con su cuenta, y uno que es las dos cosas entra en los dos sitios
   - una cuenta sin dar de alta no entra y no aparece en **Authentication > Users**
   - tras cambiarle el correo a un jugador, el nuevo entra y el anterior no
3. Activar la copia de seguridad diaria (repositorio `pokemon-locke-copias`). Necesita el paso 2.
4. Probar con la ROM de Sacred Gold del torneo y 2 o 3 personas: guardar, cerrar, retomar, restaurar, capturas y muertes. La lectura ya está probada con la ROM real (ver «Comprobar con la ROM los eventos nuevos»); falta una partida seguida de verdad.
5. Medir el rendimiento en 2 o 3 móviles reales con la ROM del torneo, y de paso que los botones en pantalla resulten cómodos, antes de decir que se puede jugar en móvil: velocidad, sonido y memoria (en iPhone el navegador cierra la página si se pasa). Si va justo: probar con varios hilos, que en GitHub Pages necesitan un service worker para las cabeceras, y espaciar la lectura de memoria.

## Ideas

**Nivel de protección del save y la ROM** (Jose, 23/12/2026): basta con que no estén al alcance de cualquiera que busque un poco. No se persigue impedírselo a quien sepa programar: se descartan ejecutar el juego en un servidor (coste y retardo), modificar el emulador para descifrar por trozos y ofuscar el código.

- **Comprobar con la ROM los eventos nuevos.** Ya se registran (`docs/js/nucleo/rastreador.js`): inicial, primeras Poké Balls, objetos (encontrados o comprados) y combates contra entrenadores, con su equipo y su resultado. En Sacred Gold, vistos en el juego con una partida preparada: continuar, guardar, volver a entrar, mochila, primeras Poké Balls, llegada a una ruta, salvaje, captura, muerte, y victoria y derrota en un combate doble. Comparados con la ROM: mapas, mapas con salvajes, objetos y números de líderes, Alto Mando, rival y ejecutivos. Falta mirar:
  - el inicial, un combate contra un líder con su medalla y una revancha por teléfono
  - objetos encontrados y comprados
  - la marca de entrenador vencido (`vencidos` en `partida.js`): de ella solo depende saber a quién se ha ganado cuando no se ve el combate
  - si hay demasiados sucesos de objetos en el registro

  En Platino y Diamante/Perla no se sabe a qué entrenador se ha ganado, y en Negro 2/Blanco 2 tampoco se registran rutas, objetos ni Poké Balls: falta buscar dónde los guarda cada juego. No hacen falta para el primer torneo.
- **Más avisos al jugador en una esquina.** Ya hay uno: al llegar a una ruta donde aún puede capturar (una vez por sesión y ruta, y solo si tiene o ha tenido Poké Balls). Se ve completo 10 segundos y se recoge hasta su icono, que lo vuelve a desplegar al pulsarlo; se puede cerrar en los dos estados, y se quita al resolverse el encuentro que cuenta o al avisar de otra ruta (`recordatorio` en `docs/js/avisos.js`). Las reglas de captura están en `README.md`. El rastreador marca ese primer encuentro (`primero` en el evento `salvaje`) y el servidor devuelve las rutas gastadas al entrar.
  - Solo avisa en HeartGold/SoulSilver y Negro/Blanco, y donde salen salvajes andando (`SALVAJES_HGSS`, `SALVAJES_BW`), para no hacerlo en cada pueblo. Pescar o surfear en otro sitio también gasta su captura, sin aviso previo.
  - Un encuentro gasta la ruta aunque se reinicie sin guardar o se restaure una partida anterior: si no, bastaría con reiniciar para repetirlo.
  - De momento no hay más avisos (Jose, 24/12/2026).
- **Que el jugador no pueda sacar su save.** El cifrado de la partida en los envíos, en los dos sentidos, ya está (`docs/js/nucleo/cifrado.js`). La detección de partidas manipuladas en el servidor, también (`docs/js/nucleo/comparar.js`): falta comprobar con la ROM que el juego normal no da falsos avisos. El cifrado disuade, pero no lo impide del todo: el emulador corre en el navegador del jugador y necesita la partida descifrada (`README.md`, «Límites»). Detalle en `privado/save.md`, que no se sube.
- **Comprobar el registro de Negro/Blanco en la primera partida real.** Vistos con la ROM: inicial, rutas del pueblo, dinero, objetos de la historia y combates con Bel y Cheren (nombre y victoria). Sin ver, solo con memoria fabricada: salvajes, capturas, Poké Balls, aviso de ruta, medallas y victoria contra un entrenador normal (marca 1420 + su número).
- **Dibujos de Negro/Blanco en el registro.** Las medallas y los líderes y rivales de Teselia, y los objetos del 537 al 626, salen con su nombre pero sin icono.
- **ROM randomizada por jugador.** Hecha (`README.md`, «ROM randomizada»), y probada con Pokémon Negro y una randomizada con Universal Pokemon Randomizer: parche de 0,5 MB, juega, guarda y continúa. Con Sacred Gold, comprobar:
  - que Sacred Gold randomizado se lea bien: capturas, rutas, entrenadores y objetos
  - cuánto pesa el parche: es un hack y puede salir otra cosa. Con 30 jugadores tienen que caber junto a las partidas en 1 GB, y por eso el máximo está en 17 MB (`MAX_PARCHE`)
  - el tiempo de arranque y la memoria, sobre todo en móvil: durante un momento están en memoria la ROM base y la randomizada

- **Muertes que no cuentan y muertos que pelean.** Hechas (`README.md`, «Muertes»). Falta verlas en el juego: la medalla, la marca de liga pasada y la alerta al pelear con un muerto revivido solo están probadas con memoria fabricada. La marca de la liga sale de pret (4.ª generación) y PKHeX (5.ª).
- **Cartas y cofres.** Hechos (`README.md`, «Cofres, ruleta y wondertrade»). Falta:
  - sacar de una caja del PC un Pokémon de premio, y uno de nivel 1. En Sacred Gold ya se han visto en el juego los objetos (también 999 de uno), el dinero y un variocolor; en Negro, los objetos y un variocolor; y en los dos, seguir guardando después de un premio en una caja
  - poder poner una imagen propia a cada carta, como en «Cartas Stream». Hoy el dibujo sale solo de lo que da
- **Música y sonido en la ruleta** (Jose, 25/12/2026). Los premios (nombre, color, peso y qué dan), la rueda que gira y la entrega del premio ya están (`docs/js/ruleta.js`, pestaña «Premios»). Falta:
  - música de fondo mientras está abierta, por ejemplo la del casino de Rojo Fuego y Verde Hoja, con botón para silenciarla que se recuerde, y sonido al girar y al salir el premio
  - repasar la ventana de la ruleta para que tenga aspecto de casino propio

  El archivo de audio no va en el repositorio, que es público: decidir antes de dónde sale y dónde se guarda. No debe sonar a la vez que el juego.
- **Premios por ganar a un entrenador.** Hechos (`README.md`, «Cofres, ruleta y wondertrade»). Falta verlos en el juego con un líder, un rival y el Alto Mando: solo se han probado con partidas y combates fabricados. Si la historia da por vencidas a la vez las variantes de un rival, cuentan como un solo combate por guardado.
- **Overlay de cada jugador para OBS** (Jose, 25/12/2026). Una dirección propia de cada jugador, para ponerla en OBS como fuente de navegador, con los 6 Pokémon de su equipo al día. Lleva:
  - una plantilla con el sitio del juego, el de la cámara (opcional) y los de los 6 Pokémon, que se pueda exportar para dibujar encima
  - poder cargar una imagen hecha sobre esa plantilla, que quede como overlay por defecto para que lo use cualquiera
  - una opción para mostrar cada Pokémon al capturarlo y otra para los muertos cuando mueren

  No es la página para OBS de los cofres, que se quitó porque no tenía sentido tal como estaba. Por decidir antes de empezar: dónde se guardan las imágenes y su tamaño máximo (comparten el límite de 1 GB con las partidas), quién puede cargarlas, y que la dirección enseña el equipo a quien la tenga, así que debe ser difícil de adivinar y poder cambiarse.
- **Ruleta y wondertrade.** Hechos (`README.md`, «Cofres, ruleta y wondertrade») y visto en Sacred Gold un Pokémon recibido en el equipo: ficha, ataques, PS, características, subida de nivel y guardado. Falta hacerlo desde la web en una partida de verdad.

## Otras plataformas (valorado el 23/12/2026, sin probar)

- **GBA**: viable, la primera después de DS. EmulatorJS ya trae núcleo de GBA; falta el lector de saves y de memoria de 3.ª generación.
- **Fangames de RPG Maker XP**: viable como proyecto aparte. Mejor un complemento para Pokémon Essentials que envíe los eventos y el save al servidor que emularlos en el navegador, que exige ajustes por juego. Se jugaría en Windows y hacen falta los scripts del fangame.
- **3DS**: viable solo como programa de escritorio, a partir de un emulador de código abierto modificado para leer la memoria y hablar con el servidor. Es la más cara: instaladores, actualizaciones y lector de 6.ª y 7.ª generación. En navegador se descarta: no hay un emulador web que sirva para jugar y portarlo no daría rendimiento.
