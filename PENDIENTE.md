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

- **Tramos en los que las muertes no cuentan** (Jose, 24/12/2026; sin hacer). Ahora cuentan todas, desde el principio hasta el final.
  - Zona inicial: hasta cierto punto las muertes no quitan vida. Lo normal es hasta el primer gimnasio, incluido, pero se configura en los ajustes del locke, también para que no haya zona inicial.
  - Después de pasarse la liga tampoco cuentan.
  - Por definir: si las muertes que no cuentan salen igualmente en el registro, marcadas como tales, y si el Pokémon caído se puede seguir usando.
  - Al hacerlo: el combate contra el líder entra en la zona inicial, así que el tramo acaba al recibir la medalla, no al empezar el combate. Lo mismo con el Campeón. Dependen de detectar bien la medalla y la victoria en la liga, que en Sacred Gold aún no se han visto en el juego.
- **Ruleta de premios y wondertrade** (Jose, 23/12/2026; más adelante, detalle por definir). Se podrán usar tras ciertos puntos de la partida, se verán en la web, y la propia web meterá el premio o el Pokémon en el save, como con PKHeX. A tener en cuenta:
  - lo hace el servidor sobre la última partida guardada, nunca el navegador, y queda en el registro
  - solo con el juego cerrado: si está abierto, su siguiente guardado pisaría el premio. El jugador lo recibe al volver a entrar
  - falta escribir en el save (hoy solo se lee): Pokémon a una caja, objetos a la mochila, y recalcular las sumas de control. Se guarda copia antes, como en cualquier partida
  - el wondertrade cambia dos partidas a la vez: o se aplican las dos o ninguna
  - los puntos de control salen de los eventos (ver «Comprobar con la ROM los eventos nuevos»), y la detección de partidas manipuladas tiene que reconocer estos cambios como propios
  - por definir: qué premios hay, qué puntos los dan, y cómo cuentan en vidas y capturas los Pokémon recibidos

## Otras plataformas (valorado el 23/12/2026, sin probar)

- **GBA**: viable, la primera después de DS. EmulatorJS ya trae núcleo de GBA; falta el lector de saves y de memoria de 3.ª generación.
- **Fangames de RPG Maker XP**: viable como proyecto aparte. Mejor un complemento para Pokémon Essentials que envíe los eventos y el save al servidor que emularlos en el navegador, que exige ajustes por juego. Se jugaría en Windows y hacen falta los scripts del fangame.
- **3DS**: viable solo como programa de escritorio, a partir de un emulador de código abierto modificado para leer la memoria y hablar con el servidor. Es la más cara: instaladores, actualizaciones y lector de 6.ª y 7.ª generación. En navegador se descarta: no hay un emulador web que sirva para jugar y portarlo no daría rendimiento.
