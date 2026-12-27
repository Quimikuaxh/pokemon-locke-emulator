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

- **Comprobar con la ROM los eventos nuevos.** Ya se registran (`docs/js/nucleo/rastreador.js`): inicial, primeras Poké Balls, objetos (encontrados o comprados) y combates contra entrenadores, con su equipo y su resultado. En Sacred Gold, vistos en el juego con una partida preparada: continuar, guardar, volver a entrar, mochila, el inicial (antes de guardar por primera vez), primeras Poké Balls, llegada a una ruta, salvaje, captura, muerte, victoria y derrota en un combate doble y contra Pegaso, su medalla y la MT que da, victoria contra Mento y el combate siguiente contra Koga, Karen y Lance, los créditos de la liga (el juego se reinicia solo y no se apunta), entrenadores normales, una compra y un objeto del suelo. Los objetos no llenan el registro: 18 en casi dos horas de juego de tres personas. Comparados con la ROM: mapas, mapas con salvajes, objetos y números de líderes, Alto Mando, rival y ejecutivos. Falta mirar:
  - una revancha por teléfono: en la ROM es un combate como los demás, con un número propio que la web ya reconoce
  - la marca de entrenador vencido (`vencidos` en `partida.js`) solo la llevan los entrenadores normales: en los guiones de la ROM no la pone ningún líder, rival, miembro del Alto Mando ni ejecutivo de los que tienen guion propio. A los líderes se les reconoce por la medalla; los demás cuentan por el combate visto, y solo se perderían si se gana sin que la web lo vea

  En Platino y Diamante/Perla no se sabe a qué entrenador se ha ganado, y en Negro 2/Blanco 2 tampoco se registran rutas, objetos ni Poké Balls: falta buscar dónde los guarda cada juego. No hacen falta para el primer torneo.
- **Más avisos al jugador en una esquina.** Ya hay uno: al llegar a una ruta donde aún puede capturar (una vez por sesión y ruta, y solo si tiene o ha tenido Poké Balls). Se ve completo 10 segundos y se recoge hasta su icono, que lo vuelve a desplegar al pulsarlo; se puede cerrar en los dos estados, y se quita al resolverse el encuentro que cuenta o al avisar de otra ruta (`recordatorio` en `docs/js/avisos.js`). Las reglas de captura están en `README.md`. El rastreador marca ese primer encuentro (`primero` en el evento `salvaje`) y el servidor devuelve las rutas gastadas al entrar.
  - Solo avisa en HeartGold/SoulSilver y Negro/Blanco, y donde salen salvajes andando (`SALVAJES_HGSS`, `SALVAJES_BW`), para no hacerlo en cada pueblo. Pescar o surfear en otro sitio también gasta su captura, sin aviso previo.
  - Un encuentro gasta la ruta aunque se reinicie sin guardar o se restaure una partida anterior: si no, bastaría con reiniciar para repetirlo.
  - De momento no hay más avisos (Jose, 24/12/2026).
- **Que el jugador no pueda sacar su save.** El cifrado de la partida en los envíos, en los dos sentidos, ya está (`docs/js/nucleo/cifrado.js`). La detección de partidas manipuladas en el servidor, también (`docs/js/nucleo/comparar.js`): falta comprobar con la ROM que el juego normal no da falsos avisos. El cifrado disuade, pero no lo impide del todo: el emulador corre en el navegador del jugador y necesita la partida descifrada (`README.md`, «Límites»). Detalle en `privado/save.md`, que no se sube.
- **Registro de Negro/Blanco.** Visto en el juego con Negro, desde la web en modo prueba: inicial, rutas y su aviso, Poké Balls, dinero, objetos de la historia y del suelo, salvajes (capturado, debilitado y huida), muerte, combates con Bel, Cheren, un entrenador normal y el Líder Maíz, su medalla, la MT, el level cap y la entrega de los premios al guardar. El resultado de un salvaje se apunta al dar el primer paso, porque el juego lo deja en memoria. Falta una partida seguida de verdad.
- **ROM randomizada por jugador.** Hecha (`README.md`, «ROM randomizada»), y probada con Pokémon Negro y una randomizada con Universal Pokemon Randomizer: parche de 0,5 MB, juega, guarda y continúa. Con Sacred Gold, comprobar:
  - que Sacred Gold randomizado se lea bien: capturas, rutas, entrenadores y objetos
  - cuánto pesa el parche: es un hack y puede salir otra cosa. Con 30 jugadores tienen que caber junto a las partidas en 1 GB, y por eso el máximo está en 17 MB (`MAX_PARCHE`)
  - el tiempo de arranque y la memoria, sobre todo en móvil: durante un momento están en memoria la ROM base y la randomizada

- **Muertes que no cuentan y muertos que pelean.** Hechas (`README.md`, «Muertes»). En Sacred Gold, vistas en el juego la medalla y la alerta al pelear con un muerto revivido. La marca de liga pasada también: se pone al entrar en el Salón de la Fama tras ganar a Lance, y sigue al continuar. En Negro, vista una muerte antes de la primera medalla; la alerta y la liga, solo con memoria fabricada. La marca de la liga sale de pret (4.ª generación) y PKHeX (5.ª).
- **Level cap.** Hecho (`README.md`, «Level cap»). Desplegado. Los niveles que se leen de Sacred Gold cuadran con los vistos en combate contra Pegaso (15), Mento (55), Koga (55), Karen (55) y Lance (60). Visto en el juego en el gimnasio de Pegaso: avisa una vez por combate y con el nivel del principio, no avisa al que sube de nivel durante el combate, ni al que va en el equipo sin pelear, ni por el veneno al andar. Los niveles de Negro también se leen bien de la ROM (de Zeo, 14, a Ghechis, 54). Visto también en el juego en Negro, contra un salvaje, un entrenador y el Líder Maíz. Falta una partida seguida de verdad.
- **Cartas y cofres.** Hechos (`README.md`, «Cofres, ruleta y wondertrade»). Falta:
  - en Negro, sacar del PC un Pokémon de premio. En Sacred Gold ya se han visto en el juego los objetos (también 999 de uno), el dinero, un variocolor y sacar del PC dos de premio, uno de nivel 1 y otro variocolor con objeto, y guardar con ellos en el equipo; en Negro, los objetos y un variocolor; y en los dos, seguir guardando después de un premio en una caja
  - en Negro, ver en el juego las cartas de naturaleza, habilidad, revivir y repetir ruta. En Sacred Gold ya se han visto las cuatro
- **Música y sonido en la ruleta.** Hechos (`README.md`, «Música de la ruleta»). Falta oírla en un móvil de verdad, sobre todo en iPhone.
- **Premios por ganar a un entrenador.** Hechos (`README.md`, «Cofres, ruleta y wondertrade»). Vista en Sacred Gold, con la web en modo prueba, la entrega al guardar tras ganar a Pegaso, junto con la tirada y el wondertrade de su medalla. Vista también con el rival, en Pueblo Azalea. Si la historia da por vencidas a la vez las variantes de un rival, cuentan como un solo combate por guardado.
- **Overlay para OBS.** Hecho (`README.md`, «Overlay para OBS»). Decidido por Jose (25/12/2026): la imagen de detrás la carga solo la administración, la misma para todos. Visto en OBS 32 con datos fabricados: huecos transparentes, equipo, capturas, muertes e imagen de detrás, con y sin cámara. Imagen elegida por Jose (25/12/2026): marcos dorados de píxel y una ficha por Pokémon. Visto también con Sacred Gold en marcha: el equipo y la captura salen en un par de segundos.
- **Ruleta y wondertrade.** Hechos (`README.md`, «Cofres, ruleta y wondertrade») y visto en Sacred Gold un Pokémon recibido en el equipo: ficha, ataques, PS, características, subida de nivel y guardado. Hechos también desde la web en modo prueba con Sacred Gold: el wondertrade y lo que da la ruleta están en la partida al volver a entrar.

## Otras plataformas (valorado el 23/12/2026, sin probar)

- **GBA**: viable, la primera después de DS. EmulatorJS ya trae núcleo de GBA; falta el lector de saves y de memoria de 3.ª generación.
- **Fangames de RPG Maker XP**: viable como proyecto aparte. Mejor un complemento para Pokémon Essentials que envíe los eventos y el save al servidor que emularlos en el navegador, que exige ajustes por juego. Se jugaría en Windows y hacen falta los scripts del fangame.
- **3DS**: viable solo como programa de escritorio, a partir de un emulador de código abierto modificado para leer la memoria y hablar con el servidor. Es la más cara: instaladores, actualizaciones y lector de 6.ª y 7.ª generación. En navegador se descarta: no hay un emulador web que sirva para jugar y portarlo no daría rendimiento.
