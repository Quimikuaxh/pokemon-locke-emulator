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
- **Cartas y cofres** (Jose, 25/12/2026; sin hacer). Los administradores dan cofres a los jugadores desde el panel; de ellos salen cartas, que cada uno guarda y usa cuando quiere. Una carta es un premio configurable por la administración: objetos, un Pokémon o algo del estilo. Al usarla, el efecto se aplica solo en la partida del jugador.
  - Punto de partida: «Cartas Stream», un programa aparte de Ignacio Pérez López para OBS (Windows, sin conexión con esta web). Sirven su aspecto de carta y dorso, la animación de reparto, las rarezas con su peso (común 10, rara 5, épica 2, legendaria 1) y el editor con vista previa. No tiene jugadores, cofres ni efectos: sus cartas son solo nombre, texto, color, rareza e imagen.
  - Decidido: al abrir un cofre salen varias cartas al azar según su rareza y el jugador se las queda todas; cuántas, se configura. Se usan en la página de jugar con el juego cerrado y el efecto se aplica en la última partida guardada.
  - Efectos de la primera versión: objetos y dinero, un Pokémon (a una caja), recuperar una vida, poder repetir la captura de una ruta y convertir un Pokémon en variocolor.
  - Convertir en variocolor cambia el número de personalidad, que es con lo que la web reconoce a cada Pokémon (`clave`) y de donde salen naturaleza, sexo y habilidad: hay que buscar uno que los conserve y pasar la clave nueva a capturas y muertes, o parecería un Pokémon distinto.
  - Para el directo, la web tendrá también una página para OBS que muestre los cofres al abrirse.
  - Comparte con la ruleta y el wondertrade lo que falta por construir: escribir en el save desde el servidor y saber qué es válido en la ROM. Sus condiciones, en el punto siguiente, valen también aquí.
- **Ruleta de premios y wondertrade** (Jose, 23/12/2026; más adelante, detalle por definir). Se podrán usar tras ciertos puntos de la partida, se verán en la web, y la propia web meterá el premio o el Pokémon en el save, como con PKHeX. A tener en cuenta:
  - lo hace el servidor sobre la última partida guardada, nunca el navegador, y queda en el registro
  - solo con el juego cerrado: si está abierto, su siguiente guardado pisaría el premio. El jugador lo recibe al volver a entrar
  - falta escribir en el save (hoy solo se lee): Pokémon a una caja, objetos a la mochila, y recalcular las sumas de control. Se guarda copia antes, como en cualquier partida
  - el wondertrade cambia dos partidas a la vez: o se aplican las dos o ninguna
  - hace falta leer de la ROM las habilidades y los ataques de cada Pokémon (Jose, 25/12/2026): qué habilidades puede tener y qué aprende por nivel, MT, huevo y tutor. Es para que los premios y los Pokémon del wondertrade sean válidos en ese juego. Tiene que salir de la ROM que usa el jugador, no de una tabla fija: Sacred Gold cambia datos de HeartGold y un randomizado puede cambiarlos para cada uno
  - los puntos de control salen de los eventos (ver «Comprobar con la ROM los eventos nuevos»), y la detección de partidas manipuladas tiene que reconocer estos cambios como propios
  - por definir: qué premios hay, qué puntos los dan, y cómo cuentan en vidas y capturas los Pokémon recibidos

## Otras plataformas (valorado el 23/12/2026, sin probar)

- **GBA**: viable, la primera después de DS. EmulatorJS ya trae núcleo de GBA; falta el lector de saves y de memoria de 3.ª generación.
- **Fangames de RPG Maker XP**: viable como proyecto aparte. Mejor un complemento para Pokémon Essentials que envíe los eventos y el save al servidor que emularlos en el navegador, que exige ajustes por juego. Se jugaría en Windows y hacen falta los scripts del fangame.
- **3DS**: viable solo como programa de escritorio, a partir de un emulador de código abierto modificado para leer la memoria y hablar con el servidor. Es la más cara: instaladores, actualizaciones y lector de 6.ª y 7.ª generación. En navegador se descarta: no hay un emulador web que sirva para jugar y portarlo no daría rendimiento.
