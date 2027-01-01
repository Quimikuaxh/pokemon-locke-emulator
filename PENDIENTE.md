# XDESEROS Locke · Ideas y pendientes

Lo que falta por hacer. El orden dentro de «Ideas» no indica prioridad: se hacen cuando toque. Al terminar algo, se quita de aquí y, si cambia el uso, se documenta en el `README.md`.

El repositorio es público: aquí no se detallan fallos de seguridad ni formas de hacer trampas.

## Antes del torneo

1. Probar la entrada con cuentas de Google reales, que hasta ahora solo está probada con un Google simulado:
   - un jugador y un administrador dados de alta entran con su cuenta, y uno que es las dos cosas entra en los dos sitios
   - una cuenta sin dar de alta no entra y no aparece en **Authentication > Users**
   - tras cambiarle el correo a un jugador, el nuevo entra y el anterior no
2. Activar la copia de seguridad diaria: falta crear en GitHub el repositorio privado `pokemon-locke-copias` y subirlo. Hasta entonces no se hace ninguna copia.
3. Probar con la ROM de Sacred Gold del torneo y 2 o 3 personas: guardar, cerrar, retomar, restaurar, capturas y muertes. La lectura ya está probada con la ROM real (ver «Comprobar con la ROM los eventos nuevos»); falta una partida seguida de verdad.
4. Medir el rendimiento en 2 o 3 móviles reales con la ROM del torneo, y de paso que los botones en pantalla resulten cómodos, antes de decir que se puede jugar en móvil: velocidad, sonido y memoria (en iPhone el navegador cierra la página si se pasa). Si va justo: probar con varios hilos, que en GitHub Pages necesitan un service worker para las cabeceras, y espaciar la lectura de memoria.

## Ideas

**Nivel de protección del save y la ROM** (Jose, 23/12/2026): basta con que no estén al alcance de cualquiera que busque un poco. No se persigue impedírselo a quien sepa programar: se descartan ejecutar el juego en un servidor (coste y retardo), modificar el emulador para descifrar por trozos y ofuscar el código.

- **Comprobar con la ROM los eventos nuevos.** Ya se registran (`docs/js/nucleo/rastreador.js`): inicial, primeras Poké Balls, objetos (encontrados o comprados) y combates contra entrenadores, con su equipo y su resultado. En Sacred Gold, vistos en el juego con una partida preparada: continuar, guardar, volver a entrar, mochila, el inicial (antes de guardar por primera vez), primeras Poké Balls, llegada a una ruta, salvaje, captura, muerte, victoria y derrota en un combate doble y contra Pegaso, su medalla y la MT que da, victoria contra Mento y el combate siguiente contra Koga, Karen y Lance, los créditos de la liga (el juego se reinicia solo y no se apunta), entrenadores normales, una compra y un objeto del suelo. Los objetos no llenan el registro: 18 en casi dos horas de juego de tres personas. Comparados con la ROM: mapas, mapas con salvajes, objetos y números de líderes, Alto Mando, rival y ejecutivos. Falta mirar:
  - una revancha por teléfono: en la ROM es un combate como los demás, con un número propio que la web ya reconoce
  - la marca de entrenador vencido (`vencidos` en la ficha del juego) solo la llevan los entrenadores normales: en los guiones de la ROM no la pone ningún líder, rival, miembro del Alto Mando ni ejecutivo de los que tienen guion propio. A los líderes se les reconoce por la medalla; los demás cuentan por el combate visto, y solo se perderían si se gana sin que la web lo vea

  Diamante/Perla se queda como está (Jose, 01/01/2027): capturas, muertes, rutas, objetos y dinero, sin entrenadores, medallas ni level cap. No se completa salvo que lo pida.
- **Más avisos al jugador en una esquina.** Ya hay uno: al llegar a una ruta donde aún puede capturar (una vez por sesión y ruta, y solo si tiene o ha tenido Poké Balls). Se ve completo 10 segundos y se recoge hasta su icono, que lo vuelve a desplegar al pulsarlo; se puede cerrar en los dos estados, y se quita al resolverse el encuentro que cuenta o al avisar de otra ruta (`recordatorio` en `docs/js/avisos.js`). Las reglas de captura están en `README.md`. El rastreador marca ese primer encuentro (`primero` en el evento `salvaje`) y el servidor devuelve las rutas gastadas al entrar.
  - Solo avisa en los juegos completos (`README.md`, «Juegos compatibles»), y donde salen salvajes andando (`salvajes` en la ficha del juego), para no hacerlo en cada pueblo. Pescar o surfear en otro sitio también gasta su captura, sin aviso previo.
  - Un encuentro gasta la ruta aunque se reinicie sin guardar o se restaure una partida anterior: si no, bastaría con reiniciar para repetirlo.
  - Los otros avisos son de algo que ya ha pasado: level cap y captura en una ruta gastada (Jose, 27/12/2026).
- **Que el jugador no pueda sacar su save.** El cifrado de la partida en los envíos, en los dos sentidos, ya está (`docs/js/nucleo/cifrado.js`). La detección de partidas manipuladas en el servidor, también (`docs/js/nucleo/comparar.js`): falta comprobar con la ROM que el juego normal no da falsos avisos. El cifrado disuade, pero no lo impide del todo: el emulador corre en el navegador del jugador y necesita la partida descifrada (`README.md`, «Límites»). Detalle en `privado/save.md`, que no se sube.
- **Registro de Negro/Blanco.** Visto en el juego con Negro, desde la web en modo prueba: inicial, rutas y su aviso, Poké Balls, dinero, objetos de la historia y del suelo, salvajes (capturado, debilitado y huida), muerte, combates con Bel, Cheren, un entrenador normal y el Líder Maíz, su medalla, la MT, el level cap y la entrega de los premios al guardar. El resultado de un salvaje se apunta al dar el primer paso, porque el juego lo deja en memoria. También los reinicios de la consola: el tiempo de juego no avanza en memoria hasta guardar, así que se notan porque la partida desaparece un momento o porque baja algo que nunca baja; solo se apuntan si se pierde algo. El contador de pasos no sirve para eso: vuelve a 0 cada 128. Falta una partida seguida de verdad.
- **Platino: falta la ROM española.** Visto en el juego con la inglesa (Europa, código `CPUE`), con partidas preparadas y en el núcleo de la web: inicial, rutas, Poké Balls, salvaje y captura, muerte, combates con Israel, un entrenador normal y Roco (ganado y perdido), su medalla y su MT, mote y nivel editados, y los premios en la mochila y en las cajas. Después de un premio guarda, continúa y se vuelve a leer, también cuando los datos generales y las cajas quedan en copias distintas. Los niveles del level cap se leen de la ROM (de Roco, 14, a Cintia, 62). Falta:
  - pasar `comprobar-juego.mjs` a la ROM que se vaya a usar: si es la española, hay que pasarlo de nuevo, porque lo anterior es de la inglesa y su huella es otra
  - una partida seguida de verdad, desde la web
- **ROM randomizada por jugador.** Hecha (`README.md`, «ROM randomizada»), y probada con Pokémon Negro y una randomizada con Universal Pokemon Randomizer: parche de 0,5 MB, juega, guarda y continúa. Con Sacred Gold, comprobar:
  - que Sacred Gold randomizado se lea bien: capturas, rutas, entrenadores y objetos
  - cuánto pesa el parche: es un hack y puede salir otra cosa. Con 30 jugadores tienen que caber junto a las partidas en 1 GB, y por eso el máximo está en 17 MB (`MAX_PARCHE`)
  - el tiempo de arranque y la memoria, sobre todo en móvil: durante un momento están en memoria la ROM base y la randomizada

- **Muertes que no cuentan y muertos que pelean.** Hechas (`README.md`, «Muertes»). En Sacred Gold, vistas en el juego la medalla y la alerta al pelear con un muerto revivido. La marca de liga pasada también: se pone al entrar en el Salón de la Fama tras ganar a Lance, y sigue al continuar. Vistas también en Negro: una muerte antes de la primera medalla, la alerta (sale al acabar el combate) y la liga, que se marca tras ganar a Ghechis, al acabar los créditos y antes de que el juego guarde y se reinicie solo. La marca de la liga sale de pret (4.ª generación) y PKHeX (5.ª).
- **Level cap.** Hecho (`README.md`, «Level cap»). Desplegado. Los niveles que se leen de Sacred Gold cuadran con los vistos en combate contra Pegaso (15), Mento (55), Koga (55), Karen (55) y Lance (60). Visto en el juego en el gimnasio de Pegaso: avisa una vez por combate y con el nivel del principio, no avisa al que sube de nivel durante el combate, ni al que va en el equipo sin pelear, ni por el veneno al andar. Los niveles de Negro también se leen bien de la ROM (de Zeo, 14, a Ghechis, 54). Visto también en el juego en Negro, contra un salvaje, un entrenador y el Líder Maíz. Falta una partida seguida de verdad. Se ve siempre en la esquina superior izquierda (`crearTope` en `docs/js/avisos.js`), y a diferencia del aviso de la ruta no se puede cerrar: el número tiene que estar a la vista (Jose, 27/12/2026). Visto con el juego en marcha en Sacred Gold y en Negro.
- **Cartas, ruleta y ajustes de un locke a otro.** Hechos (`README.md`, «Cartas y ruleta de un locke a otro»). Decidido por Jose (27/12/2026): lo que no vale en el juego nuevo se marca y no sale, en vez de quitarlo o sustituirlo solo, y las MT concretas se revisan siempre. Falta probarlo con un cambio de juego de verdad.
- **Editor de partidas para administradores.** Hecho (`README.md`, «Cambiar la partida de un jugador»). Decidido por Jose (28/12/2026): editor en la web para Pokémon, mochila y dinero, y subir el `.sav` de PKHeX para lo demás; si el jugador está jugando se pregunta cada vez; y a él le sale al volver a entrar. La pantalla sigue a sus otras webs: cajas como un PC, buscadores con dibujos y bolsillos con pestañas; los cambios se aplican sin botón y se pueden deshacer. Visto en el juego en Sacred Gold y en Negro: un Pokémon editado en el equipo (nivel, ataques, naturaleza, objeto, IV, EV y mote con tildes), la mochila con una MO, una MT y un objeto clave, y seguir guardando después. En Sacred Gold, también sacar del PC uno añadido. Falta subir un `.sav` cambiado con PKHeX.
- **«Mis Pokémon» para los jugadores.** Hecho (`README.md`, «Mis Pokémon»). Decidido por Jose (28/12/2026): se ve mientras se juega, el equipo al momento y las cajas del último guardado, y se puede quitar en los ajustes. Visto en Sacred Gold y en Negro: las características cuadran con las del juego y el equipo se actualiza sin guardar. Uno sacado del PC sale en el equipo y en la caja hasta que se guarda.
- **Cartas y cofres.** Hechos (`README.md`, «Cofres, ruleta y wondertrade»). Vistos en el juego, en Sacred Gold y en Negro: los objetos, el variocolor, las cartas de naturaleza, habilidad, revivir y repetir ruta, sacar del PC un Pokémon de premio y seguir guardando después. Solo en Sacred Gold, 999 de un objeto, el dinero y un premio variocolor con objeto.
- **Música y sonido en la ruleta.** Hechos (`README.md`, «Música de la ruleta»). Falta oírla en un móvil de verdad, sobre todo en iPhone.
- **Premios por ganar a un entrenador.** Hechos (`README.md`, «Cofres, ruleta y wondertrade»). Vista en Sacred Gold, con la web en modo prueba, la entrega al guardar tras ganar a Pegaso, junto con la tirada y el wondertrade de su medalla. Vista también con el rival, en Pueblo Azalea. Si la historia da por vencidas a la vez las variantes de un rival, cuentan como un solo combate por guardado.
- **Overlay para OBS.** Hecho (`README.md`, «Overlay para OBS»). Decidido por Jose (25/12/2026): la imagen de detrás la carga solo la administración, la misma para todos. Visto en OBS 32 con datos fabricados: huecos transparentes, equipo, capturas, muertes e imagen de detrás, con y sin cámara. Imagen elegida por Jose (25/12/2026): marcos dorados de píxel y una ficha por Pokémon. Visto también con Sacred Gold en marcha: el equipo y la captura salen en un par de segundos.
- **Ruleta y wondertrade.** Hechos (`README.md`, «Cofres, ruleta y wondertrade») y visto en Sacred Gold un Pokémon recibido en el equipo: ficha, ataques, PS, características, subida de nivel y guardado. Hechos también desde la web en modo prueba con Sacred Gold: el wondertrade y lo que da la ruleta están en la partida al volver a entrar.

## Más juegos y plataformas

Cómo se añade cada uno, qué lo frena y la prueba que decide: `.claude/skills/nuevo-juego/`. Aquí, solo la valoración (31/12/2026, sin probar ninguna):

- **Una ficha por juego**: hecho. Todo lo que cambia de un juego a otro está en `docs/js/nucleo/juegos/`, y lo que un juego no tiene va a `null`. `pruebas/juegos.test.js` falla si a una ficha le falta algo.
- **Comprobador de juegos** (`herramientas/comprobar-juego.mjs`): hecho. Pasado con las ROM reales de Sacred Gold, HeartGold, SoulSilver, Negro, Blanco, Negro 2 y Blanco 2, sin fallos: nombres de entrenadores, objetos y niveles se leen bien. También con una partida de Negro/Blanco de 5 medallas, que se lee, se escribe y queda igual. Falta:
  - pasarlo con una partida de Sacred Gold
  - confirmar en Sacred Gold los entrenadores 735, 736 y 737, que se llaman como el rival y no están en su ficha. Por sus equipos parecen el rival como compañero en el combate doble contra Lance y Débora (733 y 734); si es así, están bien fuera
- **Negro 2/Blanco 2**: hecho, con las mismas funciones que Negro/Blanco. Las dos versiones comparten rutas, entrenadores y equipos. Comprobado en el emulador con la ROM de Negro 2, desde el principio y con una partida preparada: inicial, dinero, Poké Balls, mapa y pasos, combate contra el rival y contra una entrenadora normal con su marca de vencido, guardar, medallas en su orden, y cargar una partida editada por la web con nivel, dinero y objetos en cada bolsillo. Falta ver en el juego:
  - un líder de verdad, con su medalla y el level cap antes y después
  - la marca de la liga: es la misma que en Negro, y las que tiene al lado coinciden en los dos juegos
  - la liga y sus créditos, y seguir jugando y guardando tras un premio
  - Blanco 2 en marcha: solo se ha comprobado su ROM
  - el modo Desafío no tiene level cap propio (Jose, 31/12/2026): el juego sube los niveles en marcha y no salen en la ROM
- **Boundless Black 2** (v1.1.0 en español, código `IMWE`): hecho, con las mismas funciones que los demás. Decidido por Jose (01/01/2027): el level cap sigue por Johto hasta Lance, y en la clasificación cuentan las 16 medallas. Con eso, las muertes dejan de contar al ganar a Lance y no a Iris. Cómo guarda lo suyo: `.claude/skills/nuevo-juego/referencias/ds.md`. Visto en el juego, con partidas preparadas: salvaje y captura, muerte, combate ganado y perdido, Aníbal y su medalla, habilidades nuevas, guardar y continuar; y con partidas escritas por la web: Pokémon nuevos recibidos en el equipo, objetos y MT nuevos en la bolsa, y volver a guardar sin que se pierda nada, tampoco en las cajas 25 y 40. Falta ver:
  - una partida seguida de verdad, y una captura que vaya a las cajas 25 a 40
  - ganar a Lance: la marca sale del guion de la sala a la que se pasa después
  - los entrenadores 814 a 870, si llevan la marca de vencido donde los de Negro 2
  - recoger una MT nueva (96 a 194) y usar en combate un objeto nuevo recibido como premio
  - abrir en el PC del juego las cajas 25 a 40 con un Pokémon puesto por la web
  - una ROM randomizada
  - la dificultad que no es la normal: el level cap sale de los niveles de la ROM
  - cada versión nueva del hack hay que repasarla con el comprobador
- **Esmeralda (GBA)**: hecha, con las mismas funciones que los de DS (Jose, 31/12/2026). Visto en el juego con la ROM española y partidas preparadas, en Chromium: arrancar, guardar, continuar, level cap, combate con Petra ganado y perdido, su medalla y la MT, aviso de ruta, salvaje, captura y muerte. En WebKit y con el tamaño de un móvil: guardar, el editor (nivel, ataques, mote, objetos clave y dinero) y un wondertrade, que sale en el equipo. Falta ver:
  - una partida seguida de verdad, desde el inicial
  - un combate doble (Vito y Leti) y el de compañero con Máximo
  - la liga y sus créditos
  - una ROM randomizada, un premio sacado del PC y un móvil de verdad
- **Rojo Fuego y Verde Hoja (GBA)**: hechas, con las mismas funciones y level cap hasta el Campeón (Jose, 01/01/2027). Visto con las ROM españolas y partidas preparadas: partida nueva, guardar y continuar con el resumen de la aventura, el inicial y el primer rival, ruta, salvaje, captura, Brock ganado y perdido, el fantasma de la Torre Pokémon, el anciano que enseña a capturar, y el editor y los wondertrades cargados en el juego. En la web, en Chromium y WebKit. Falta ver:
  - una partida seguida de verdad, también en las Islas Sete
  - la Zona Safari, la liga y sus créditos
  - una ROM randomizada y un móvil de verdad
- **Hacks de GBA**: los que amplían el juego se valoran uno a uno (`.claude/skills/nuevo-juego/referencias/gba.md`).
- **Fangames de RPG Maker XP**: viable como proyecto aparte y según el fangame, con un complemento dentro del juego. Se jugaría en Windows.
- **3DS**: no apto para un torneo. Ya hay un núcleo de navegador, en una versión preliminar de EmulatorJS, pero pide varios hilos y ROM de 1 a 4 GB, y no se sabe a qué velocidad va. Volver a mirarlo cuando esa versión sea estable. La alternativa, un programa de escritorio, es la opción más cara.
